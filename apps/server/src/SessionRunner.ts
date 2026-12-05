import {
  type Answer,
  type AnsweredExercise,
  ExerciseNotCurrent,
  type Feedback,
  type Progress,
  SessionNotFound,
  type StartedSession,
  type Verdict,
} from "@vca2/contracts";
import { Context, Effect, Layer, Ref } from "effect";
import { Course } from "./Course.ts";
import { grade } from "./Grader.ts";
import { ProgressStore } from "./ProgressStore.ts";
import { buildSession, type PlannedExercise } from "./SessionBuilder.ts";
import { Tuning } from "./Tuning.ts";

interface LiveSession {
  readonly learnerId: string;
  /** The Exercises still to answer, the current one first, Retries at the end. */
  readonly queue: ReadonlyArray<PlannedExercise>;
  /** Answers given so far, Retries included. */
  readonly answered: number;
  /** Retries queued so far, to give each one its own Exercise ID. */
  readonly retries: number;
}

const progressOf = (session: LiveSession): Progress => ({
  answered: session.answered,
  remaining: session.queue.length,
});

/** The same Exercise, asked again: its Introductions have been shown already. */
const retryOf = (planned: PlannedExercise, retry: number): PlannedExercise => ({
  ...planned,
  exercise: { ...planned.exercise, id: `retry-${retry}`, introductions: [] },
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

      /** Saves the answer's effect on the Concept's Mastery: +1 if correct, −1 if wrong, never below 0. */
      const applyToMastery = Effect.fn("SessionRunner.applyToMastery")(function* (
        learnerId: string,
        conceptId: string,
        verdict: Verdict,
      ) {
        const rows = yield* store.read(learnerId);
        const mastery = rows.find((row) => row.conceptId === conceptId)?.mastery ?? 0;
        const change = verdict === "wrong" ? -1 : 1;
        yield* store.upsert(learnerId, [{ conceptId, mastery: Math.max(0, mastery + change) }]);
      });

      const start = Effect.fn("SessionRunner.start")(function* (learnerId: string) {
        const tuning = yield* Tuning;
        const rows = yield* store.read(learnerId);
        const planned = yield* buildSession(course, rows, tuning);
        const first = planned[0];
        if (first === undefined) return yield* Effect.die("The Course has no Concepts");
        const sessionId = crypto.randomUUID();
        const session: LiveSession = { learnerId, queue: planned, answered: 0, retries: 0 };
        yield* Ref.update(sessions, (all) => new Map(all).set(sessionId, session));
        const exercise = yield* deliver(learnerId, first);
        return { sessionId, exercise, progress: progressOf(session) };
      });

      const answer = Effect.fn("SessionRunner.answer")(function* (
        sessionId: string,
        exerciseId: string,
        answer: Answer,
      ) {
        // Grade and advance in one step, so an answer is never counted twice.
        const graded = yield* Ref.modify(
          sessions,
          (
            all,
          ): readonly [
            Effect.Effect<
              {
                readonly current: PlannedExercise;
                readonly feedback: Feedback;
                readonly session: LiveSession;
              },
              SessionNotFound | ExerciseNotCurrent
            >,
            Map<string, LiveSession>,
          ] => {
            const session = all.get(sessionId);
            if (session === undefined)
              return [Effect.fail(new SessionNotFound({ sessionId })), all];
            const [current, ...rest] = session.queue;
            if (current === undefined || current.exercise.id !== exerciseId) {
              return [Effect.fail(new ExerciseNotCurrent({ exerciseId })), all];
            }
            const feedback = grade(current, answer);
            const wrong = feedback.verdict === "wrong";
            const next: LiveSession = {
              ...session,
              queue: wrong ? [...rest, retryOf(current, session.retries + 1)] : rest,
              answered: session.answered + 1,
              retries: wrong ? session.retries + 1 : session.retries,
            };
            const updated = new Map(all);
            if (next.queue.length > 0) updated.set(sessionId, next);
            else updated.delete(sessionId);
            return [Effect.succeed({ current, feedback, session: next }), updated];
          },
        );
        const { current, feedback, session } = yield* graded;
        yield* applyToMastery(session.learnerId, current.conceptId, feedback.verdict);
        const progress = progressOf(session);
        const upcoming = session.queue[0];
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
