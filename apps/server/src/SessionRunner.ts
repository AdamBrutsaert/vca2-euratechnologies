import {
  type Answer,
  type AnsweredExercise,
  ExerciseNotCurrent,
  type Progress,
  SessionNotFound,
  type StartedSession,
} from "@vca2/contracts";
import { Context, Effect, Layer, Ref } from "effect";
import { Course } from "./Course.ts";
import { grade } from "./Grader.ts";
import { ProgressStore } from "./ProgressStore.ts";
import { buildSession, type PlannedExercise } from "./SessionBuilder.ts";
import { Tuning } from "./Tuning.ts";

interface LiveSession {
  readonly learnerId: string;
  readonly planned: ReadonlyArray<PlannedExercise>;
  /** Index of the Exercise the Learner is on. */
  readonly position: number;
}

const progressOf = (session: LiveSession): Progress => ({
  answered: session.position,
  remaining: session.planned.length - session.position,
});

/**
 * Keeps live Sessions in memory, hands out their Exercises and grades the
 * answers. Losing them on restart is fine: progress lives in the Progress
 * store.
 */
export class SessionRunner extends Context.Service<
  SessionRunner,
  {
    readonly start: (learnerId: string) => Effect.Effect<StartedSession>;
    readonly answer: (
      sessionId: string,
      exerciseId: string,
      answer: Answer,
    ) => Effect.Effect<AnsweredExercise, SessionNotFound | ExerciseNotCurrent>;
  }
>()("server/SessionRunner") {
  static readonly layer = Layer.effect(
    SessionRunner,
    Effect.gen(function* () {
      const course = yield* Course;
      const store = yield* ProgressStore;
      const sessions = yield* Ref.make(new Map<string, LiveSession>());

      /** Gives the Exercise's Introductions: their Concepts are no longer Unseen. */
      const deliver = (learnerId: string, planned: PlannedExercise) => {
        const rows = planned.exercise.introductions.map(({ conceptId }) => ({
          conceptId,
          mastery: 0,
        }));
        return (rows.length > 0 ? store.upsert(learnerId, rows) : Effect.void).pipe(
          Effect.as(planned.exercise),
        );
      };

      const start = Effect.fn("SessionRunner.start")(function* (learnerId: string) {
        const tuning = yield* Tuning;
        const rows = yield* store.read(learnerId);
        const planned = yield* buildSession(course, rows, tuning);
        const first = planned[0];
        if (first === undefined) return yield* Effect.die("The Course has no Concepts");
        const sessionId = crypto.randomUUID();
        const session: LiveSession = { learnerId, planned, position: 0 };
        yield* Ref.update(sessions, (all) => new Map(all).set(sessionId, session));
        const exercise = yield* deliver(learnerId, first);
        return { sessionId, exercise, progress: progressOf(session) };
      });

      const answer = Effect.fn("SessionRunner.answer")(function* (
        sessionId: string,
        exerciseId: string,
        answer: Answer,
      ) {
        // Check and advance in one step, so an answer is never counted twice.
        const advance = yield* Ref.modify(
          sessions,
          (
            all,
          ): readonly [
            Effect.Effect<
              { readonly current: PlannedExercise; readonly session: LiveSession },
              SessionNotFound | ExerciseNotCurrent
            >,
            Map<string, LiveSession>,
          ] => {
            const session = all.get(sessionId);
            if (session === undefined)
              return [Effect.fail(new SessionNotFound({ sessionId })), all];
            const current = session.planned[session.position]!;
            if (current.exercise.id !== exerciseId) {
              return [Effect.fail(new ExerciseNotCurrent({ exerciseId })), all];
            }
            const next = { ...session, position: session.position + 1 };
            const updated = new Map(all);
            if (next.position < next.planned.length) updated.set(sessionId, next);
            else updated.delete(sessionId);
            return [Effect.succeed({ current, session: next }), updated];
          },
        );
        const { current, session } = yield* advance;
        const feedback = grade(current, answer);
        const progress = progressOf(session);
        const upcoming = session.planned[session.position];
        if (upcoming === undefined) {
          return { feedback, next: { _tag: "Finished", progress } } satisfies AnsweredExercise;
        }
        const exercise = yield* deliver(session.learnerId, upcoming);
        return {
          feedback,
          next: { _tag: "NextExercise", exercise, progress },
        } satisfies AnsweredExercise;
      });

      return SessionRunner.of({ start, answer });
    }),
  );
}
