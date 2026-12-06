import { SessionNotFound } from "@vca2/contracts";
import { Context, Effect, Layer, SynchronizedRef } from "effect";
import { SqlClient } from "effect/sql";
import type { PlannedExercise } from "./SessionBuilder.ts";

/** Where the Run of a Session stands. */
export interface RunState {
  /** Exercises answered right in a row, Retries included. */
  readonly current: number;
  /** The longest Run so far in this Session. */
  readonly best: number;
  /** The XP earned so far by Run milestones. */
  readonly bonuses: number;
}

/** No Run yet: how a new Session starts, and how an older one without a Run reads. */
export const noRun: RunState = { current: 0, best: 0, bonuses: 0 };

/** The Run of a Session, older Sessions included. */
export const runOf = (session: LiveSession): RunState => session.run ?? noRun;

/** The Lives of a Rumble in play. */
export interface RumbleState {
  /** The Lives left. */
  readonly lives: number;
  /** The Lives it started with: a Clear with all of them left is a perfect one. */
  readonly livesAtStart: number;
}

/** A Session in play: everything needed to grade its next answer. Plain JSON, so it can be stored. */
export interface LiveSession {
  readonly learnerId: string;
  /**
   * The Course the Session is played in. Missing from Sessions started before
   * the Course catalogue: those can't be continued.
   */
  readonly courseId: string;
  /** The Lesson a Regular Session is played in (ADR 0004); missing for Weak spots, Rumbles and older Sessions. */
  readonly lessonId?: string;
  /**
   * The Learner's time zone, as last sent: it decides their local day. Its
   * IANA name, or an offset such as "+00:00" when they sent none or an unknown one.
   */
  readonly timeZone: string;
  /** The Exercises still to answer, the current one first, Retries at the end. */
  readonly queue: ReadonlyArray<PlannedExercise>;
  /** Answers given so far, Retries included. */
  readonly answered: number;
  /** Retries queued so far, to give each one its own Exercise ID. */
  readonly retries: number;
  /**
   * The Exercises planned when the Session started. Retries always queue
   * after them, so the first `planned.length` answers are the first tries.
   */
  readonly planned: ReadonlyArray<PlannedExercise>;
  /** First tries answered right so far. */
  readonly firstTriesCorrect: number;
  /** The Run so far; missing from older Sessions, read it with `runOf`. */
  readonly run?: RunState;
  /**
   * Only in a Rumble, and what makes a Session one: it never queues Retries,
   * and its Exercises answered right are its `firstTriesCorrect`.
   */
  readonly rumble?: RumbleState;
  /** The Concepts already Mastered when the Session started. */
  readonly masteredAtStart: ReadonlyArray<string>;
  /** The Lessons of the Course Completed when the Session started; missing from older Sessions. */
  readonly completedAtStart?: ReadonlyArray<string>;
  /** The Lessons of the Course Locked when the Session started; missing from older Sessions. */
  readonly lockedAtStart?: ReadonlyArray<string>;
}

/**
 * A stored Session in today's shape. Sessions saved before the Atlas Courses
 * have their maps as `{ countryCode }`, always on the world map: they read as
 * `{ map: "world", place }`, so they can be finished across the deploy.
 */
const upgradedSession = (stored: string): LiveSession =>
  JSON.parse(stored, (_key, value: unknown) => {
    if (typeof value !== "object" || value === null || !("_tag" in value)) return value;
    const { _tag } = value;
    if ((_tag === "Map" || _tag === "PickOnMap") && "countryCode" in value) {
      const { countryCode, ...rest } = value;
      return { ...rest, ...(_tag === "Map" && { map: "world" }), place: countryCode };
    }
    if (_tag === "PickOnMap" && "instruction" in value && !("map" in value)) {
      return { ...value, map: "world" };
    }
    return value;
  }) as LiveSession;

/**
 * One step of a Session: what it returns, and the Session's next state, or
 * `undefined` once the Session is over.
 */
export type Step<A, E> = (
  session: LiveSession,
) => Effect.Effect<readonly [A, LiveSession | undefined], E>;

/** Keeps the Sessions in play. Losing one only ends it early: progress lives in the Progress store. */
export class SessionStore extends Context.Service<
  SessionStore,
  {
    readonly create: (sessionId: string, session: LiveSession) => Effect.Effect<void>;
    /**
     * Runs `step` on the Session and saves its next state, or deletes the
     * Session once it is over. Steps on one Session run one at a time.
     */
    readonly advance: <A, E>(
      sessionId: string,
      step: Step<A, E>,
    ) => Effect.Effect<A, E | SessionNotFound>;
  }
>()("server/SessionStore") {
  /** Keeps Sessions in memory, so they last as long as the process. */
  static readonly layerMemory = Layer.effect(
    SessionStore,
    Effect.gen(function* () {
      const sessions = yield* SynchronizedRef.make(new Map<string, LiveSession>());
      return SessionStore.of({
        create: (sessionId, session) =>
          SynchronizedRef.update(sessions, (all) => new Map(all).set(sessionId, session)),
        advance: <A, E>(sessionId: string, step: Step<A, E>) =>
          SynchronizedRef.modifyEffect(
            sessions,
            (all): Effect.Effect<readonly [A, Map<string, LiveSession>], E | SessionNotFound> => {
              const session = all.get(sessionId);
              if (session === undefined) return Effect.fail(new SessionNotFound({ sessionId }));
              return Effect.map(step(session), ([result, next]) => {
                const updated = new Map(all);
                if (next === undefined) updated.delete(sessionId);
                else updated.set(sessionId, next);
                return [result, updated] as const;
              });
            },
          ),
      });
    }),
  );

  /**
   * Keeps Sessions in the `live_session` table of a migrated Postgres
   * database. A Session untouched for 24 hours has expired: starting any
   * Session deletes the expired ones. Database failures are defects.
   */
  static readonly layerPostgres = Layer.effect(
    SessionStore,
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      return SessionStore.of({
        create: (sessionId, session) =>
          Effect.gen(function* () {
            yield* sql`DELETE FROM live_session WHERE updated_at < now() - interval '24 hours'`;
            yield* sql`
              INSERT INTO live_session (session_id, state)
              VALUES (${sessionId}, ${JSON.stringify(session)}::jsonb)
            `;
          }).pipe(Effect.orDie),
        advance: (sessionId, step) =>
          sql
            .withTransaction(
              Effect.gen(function* () {
                // Locks the row, so a second answer to the same Session waits for this one.
                const rows = yield* sql<{ readonly state: string }>`
                  SELECT state::text AS state FROM live_session
                  WHERE session_id = ${sessionId}
                    AND updated_at >= now() - interval '24 hours'
                  FOR UPDATE
                `;
                const row = rows[0];
                if (row === undefined) return yield* new SessionNotFound({ sessionId });
                const [result, next] = yield* step(upgradedSession(row.state));
                yield* next === undefined
                  ? sql`DELETE FROM live_session WHERE session_id = ${sessionId}`
                  : sql`
                      UPDATE live_session
                      SET state = ${JSON.stringify(next)}::jsonb, updated_at = now()
                      WHERE session_id = ${sessionId}
                    `;
                return result;
              }),
            )
            .pipe(Effect.catchTag("SqlError", (error) => Effect.die(error))),
      });
    }),
  );
}
