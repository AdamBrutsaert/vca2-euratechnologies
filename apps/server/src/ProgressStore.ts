import { Array as Arr, Clock, Context, Effect, Layer, Ref } from "effect";
import { SqlClient } from "effect/sql";

/** A Learner's Mastery of one Concept, and when it was answered. A Concept with no row is Unseen. */
export interface MasteryRow {
  readonly conceptId: string;
  readonly mastery: number;
  /** When it was last answered (or introduced, if never answered), in epoch milliseconds. */
  readonly lastAnsweredAt: number;
  /** When it was last answered wrong, in epoch milliseconds; null if never. */
  readonly lastWrongAt: number | null;
}

/** A change to one Concept's Mastery, made now. */
export interface MasteryUpdate {
  readonly conceptId: string;
  readonly mastery: number;
  /** Whether it was just answered wrong; the last wrong time is kept otherwise. */
  readonly wrong?: boolean;
}

/** A row to start the in-memory store with; missing times are the epoch and never wrong. */
export interface SeededRow {
  readonly conceptId: string;
  readonly mastery: number;
  readonly lastAnsweredAt?: number;
  readonly lastWrongAt?: number | null;
}

/** How many Sessions a Learner finished on one local date. */
export interface FinishedSessions {
  /** The Learner's local date, ISO formatted, e.g. "2026-01-15". */
  readonly date: string;
  readonly count: number;
}

/**
 * Reads and writes each Learner's Mastery per Concept, with answer times from
 * `Clock`, and how many Sessions they finished on each local date.
 */
export class ProgressStore extends Context.Service<
  ProgressStore,
  {
    /** Every Mastery row of a Learner. */
    readonly read: (learnerId: string) => Effect.Effect<ReadonlyArray<MasteryRow>>;
    /**
     * Inserts rows, or replaces the Mastery of rows that exist. Each row's last
     * answered time becomes now, and so does its last wrong time when `wrong`.
     */
    readonly upsert: (learnerId: string, rows: ReadonlyArray<MasteryUpdate>) => Effect.Effect<void>;
    /** Counts one more finished Session on a local date; returns that date's new count. */
    readonly finishSession: (learnerId: string, date: string) => Effect.Effect<number>;
    /** A Learner's finished Sessions per local date, oldest first; dates with none are left out. */
    readonly finishedSessions: (
      learnerId: string,
    ) => Effect.Effect<ReadonlyArray<FinishedSessions>>;
    /**
     * Adds one Learner's progress to another's: per Concept the higher Mastery
     * and the later answer times, finished Sessions added up per local date.
     * The first Learner's progress is left as it was.
     */
    readonly merge: (fromLearnerId: string, intoLearnerId: string) => Effect.Effect<void>;
  }
>()("server/ProgressStore") {
  /** Keeps rows in memory, starting from `initial` (rows per Learner ID). */
  static readonly layerMemory = (initial: Record<string, ReadonlyArray<SeededRow>> = {}) =>
    Layer.effect(
      ProgressStore,
      Effect.gen(function* () {
        const learners = yield* Ref.make(
          new Map(
            Object.entries(initial).map(([learnerId, rows]) => [
              learnerId,
              new Map(
                rows.map((row): [string, MasteryRow] => [
                  row.conceptId,
                  {
                    conceptId: row.conceptId,
                    mastery: row.mastery,
                    lastAnsweredAt: row.lastAnsweredAt ?? 0,
                    lastWrongAt: row.lastWrongAt ?? null,
                  },
                ]),
              ),
            ]),
          ),
        );
        /** Counts per Learner ID, then per local date. */
        const finished = yield* Ref.make(new Map<string, ReadonlyMap<string, number>>());
        const latest = (a: number | null, b: number | null) =>
          a === null ? b : b === null ? a : Math.max(a, b);
        return ProgressStore.of({
          merge: (fromLearnerId, intoLearnerId) =>
            Effect.andThen(
              Ref.update(learners, (all) => {
                const into = new Map(all.get(intoLearnerId));
                for (const row of all.get(fromLearnerId)?.values() ?? []) {
                  const kept = into.get(row.conceptId);
                  into.set(
                    row.conceptId,
                    kept === undefined
                      ? row
                      : {
                          conceptId: row.conceptId,
                          mastery: Math.max(kept.mastery, row.mastery),
                          lastAnsweredAt: Math.max(kept.lastAnsweredAt, row.lastAnsweredAt),
                          lastWrongAt: latest(kept.lastWrongAt, row.lastWrongAt),
                        },
                  );
                }
                return new Map(all).set(intoLearnerId, into);
              }),
              Ref.update(finished, (all) => {
                const into = new Map(all.get(intoLearnerId));
                for (const [date, count] of all.get(fromLearnerId) ?? []) {
                  into.set(date, (into.get(date) ?? 0) + count);
                }
                return new Map(all).set(intoLearnerId, into);
              }),
            ),
          finishSession: (learnerId, date) =>
            Ref.modify(finished, (all) => {
              const dates = new Map(all.get(learnerId));
              const count = (dates.get(date) ?? 0) + 1;
              dates.set(date, count);
              return [count, new Map(all).set(learnerId, dates)];
            }),
          finishedSessions: (learnerId) =>
            Ref.get(finished).pipe(
              Effect.map((all) =>
                Array.from(all.get(learnerId) ?? [], ([date, count]) => ({ date, count })).sort(
                  (a, b) => a.date.localeCompare(b.date),
                ),
              ),
            ),
          read: (learnerId) =>
            Ref.get(learners).pipe(
              Effect.map((all) => Array.from(all.get(learnerId)?.values() ?? [])),
            ),
          upsert: (learnerId, rows) =>
            Effect.flatMap(Clock.currentTimeMillis, (now) =>
              Ref.update(learners, (all) => {
                const next = new Map(all);
                const learner = new Map(all.get(learnerId));
                for (const row of rows) {
                  learner.set(row.conceptId, {
                    conceptId: row.conceptId,
                    mastery: row.mastery,
                    lastAnsweredAt: now,
                    lastWrongAt: row.wrong
                      ? now
                      : (learner.get(row.conceptId)?.lastWrongAt ?? null),
                  });
                }
                next.set(learnerId, learner);
                return next;
              }),
            ),
        });
      }),
    );

  /**
   * Keeps rows in the `mastery` and `finished_sessions` tables of a migrated
   * Postgres database (see `migrations.ts`). Database failures are defects: a Session can't go on
   * without its Learner's progress.
   */
  static readonly layerPostgres = Layer.effect(
    ProgressStore,
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      return ProgressStore.of({
        merge: (fromLearnerId, intoLearnerId) =>
          sql
            .withTransaction(
              Effect.andThen(
                sql`
                INSERT INTO mastery (learner_id, concept_id, mastery, last_answered_at, last_wrong_at)
                SELECT ${intoLearnerId}, concept_id, mastery, last_answered_at, last_wrong_at
                FROM mastery
                WHERE learner_id = ${fromLearnerId}
                ON CONFLICT (learner_id, concept_id)
                DO UPDATE SET
                  mastery = GREATEST(mastery.mastery, EXCLUDED.mastery),
                  last_answered_at = GREATEST(mastery.last_answered_at, EXCLUDED.last_answered_at),
                  last_wrong_at = GREATEST(mastery.last_wrong_at, EXCLUDED.last_wrong_at),
                  updated_at = now()
              `,
                sql`
                INSERT INTO finished_sessions (learner_id, local_date, count)
                SELECT ${intoLearnerId}, local_date, count
                FROM finished_sessions
                WHERE learner_id = ${fromLearnerId}
                ON CONFLICT (learner_id, local_date)
                DO UPDATE SET count = finished_sessions.count + EXCLUDED.count
              `,
              ),
            )
            .pipe(Effect.asVoid, Effect.orDie),
        finishSession: (learnerId, date) =>
          sql<{ readonly count: number }>`
            INSERT INTO finished_sessions (learner_id, local_date, count)
            VALUES (${learnerId}, ${date}, 1)
            ON CONFLICT (learner_id, local_date)
            DO UPDATE SET count = finished_sessions.count + 1
            RETURNING count
          `.pipe(
            Effect.map((rows) => rows[0]!.count),
            Effect.orDie,
          ),
        finishedSessions: (learnerId) =>
          sql<FinishedSessions>`
            SELECT to_char(local_date, 'YYYY-MM-DD') AS date, count
            FROM finished_sessions
            WHERE learner_id = ${learnerId}
            ORDER BY local_date
          `.pipe(Effect.orDie),
        read: (learnerId) =>
          sql<{
            readonly conceptId: string;
            readonly mastery: number;
            readonly lastAnsweredAt: Date | string;
            readonly lastWrongAt: Date | string | null;
          }>`
            SELECT
              concept_id AS "conceptId",
              mastery,
              last_answered_at AS "lastAnsweredAt",
              last_wrong_at AS "lastWrongAt"
            FROM mastery
            WHERE learner_id = ${learnerId}
          `.pipe(
            Effect.map(
              Arr.map((row): MasteryRow => ({
                conceptId: row.conceptId,
                mastery: row.mastery,
                lastAnsweredAt: new Date(row.lastAnsweredAt).getTime(),
                lastWrongAt: row.lastWrongAt === null ? null : new Date(row.lastWrongAt).getTime(),
              })),
            ),
            Effect.orDie,
          ),
        upsert: (learnerId, rows) =>
          !Arr.isReadonlyArrayNonEmpty(rows)
            ? Effect.void
            : Effect.flatMap(Clock.currentTimeMillis, (millis) => {
                const now = new Date(millis);
                return sql`
                  INSERT INTO mastery ${sql.insert(
                    Arr.map(rows, (row) => ({
                      learner_id: learnerId,
                      concept_id: row.conceptId,
                      mastery: row.mastery,
                      last_answered_at: now,
                      last_wrong_at: row.wrong ? now : null,
                    })),
                  )}
                  ON CONFLICT (learner_id, concept_id)
                  DO UPDATE SET
                    mastery = EXCLUDED.mastery,
                    last_answered_at = EXCLUDED.last_answered_at,
                    last_wrong_at = COALESCE(EXCLUDED.last_wrong_at, mastery.last_wrong_at),
                    updated_at = now()
                `.pipe(Effect.asVoid, Effect.orDie);
              }),
      });
    }),
  );
}
