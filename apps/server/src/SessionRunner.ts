import {
  type Answer,
  type AnsweredExercise,
  type ConceptStatus,
  ExerciseNotCurrent,
  type Feedback,
  type MasteryChange,
  NothingInProgress,
  type Progress,
  SessionNotFound,
  type SessionKind,
  type SessionSummary,
  type StartedSession,
  type Verdict,
} from "@vca2/contracts";
import { Clock, Context, type DateTime, Effect, Layer, Ref } from "effect";
import { Course } from "./Course.ts";
import { progressOn } from "./CourseProgress.ts";
import { today } from "./DailyGoal.ts";
import { type Graded, grade } from "./Grader.ts";
import { ProgressStore } from "./ProgressStore.ts";
import { buildSession, buildWeakSpotsSession, type PlannedExercise } from "./SessionBuilder.ts";
import { Tuning } from "./Tuning.ts";

interface LiveSession {
  readonly learnerId: string;
  /** The Learner's time zone, as last sent: it decides their local day. */
  readonly timeZone: DateTime.TimeZone;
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
  /** The Concepts already Mastered when the Session started. */
  readonly masteredAtStart: ReadonlySet<string>;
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
 * What comes back at the end of the queue after an answer: the Exercise
 * itself when it was wrong, or, in match pairs, an Exercise for each
 * mismatched Concept.
 */
const comebacksOf = (planned: PlannedExercise, graded: Graded): ReadonlyArray<PlannedExercise> => {
  const wrong = graded.scores.filter((score) => score.verdict === "wrong");
  if (planned.matchPairs === undefined) return wrong.length > 0 ? [planned] : [];
  return planned.matchPairs
    .filter((matched) => wrong.some((score) => score.conceptId === matched.conceptId))
    .map((matched) => matched.retry);
};

/**
 * Keeps live Sessions in memory, hands out their Exercises and grades the
 * answers. Losing them on restart is fine: progress lives in the Progress
 * store.
 */
export class SessionRunner extends Context.Service<
  SessionRunner,
  {
    readonly start: (
      learnerId: string,
      kind: SessionKind,
      timeZone: DateTime.TimeZone,
    ) => Effect.Effect<StartedSession, NothingInProgress>;
    readonly answer: (
      sessionId: string,
      exerciseId: string,
      answer: Answer,
      timeZone: DateTime.TimeZone,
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

      /** Saves the answer's effect on the Concept's Mastery: +1 if correct, −1 if wrong, between 0 and the mastery threshold. */
      const applyToMastery = Effect.fn("SessionRunner.applyToMastery")(function* (
        learnerId: string,
        conceptId: string,
        verdict: Verdict,
      ) {
        const { masteryThreshold } = yield* Tuning;
        const rows = yield* store.read(learnerId);
        const previous = rows.find((row) => row.conceptId === conceptId)?.mastery ?? 0;
        // Capped at the threshold, so one wrong answer always drops a Mastered Concept back.
        const mastery = Math.min(
          masteryThreshold,
          Math.max(0, previous + (verdict === "wrong" ? -1 : 1)),
        );
        yield* store.upsert(learnerId, [{ conceptId, mastery, wrong: verdict === "wrong" }]);
        const statusOf = (value: number): ConceptStatus =>
          value >= masteryThreshold ? "Mastered" : "InProgress";
        return {
          conceptId,
          name: course.name(conceptId),
          previous,
          mastery,
          became: statusOf(mastery) === statusOf(previous) ? null : statusOf(mastery),
        } satisfies MasteryChange;
      });

      /** Ends the Session: it counts toward the Daily goal of the Learner's local day. */
      const summarize = Effect.fn("SessionRunner.summarize")(function* (session: LiveSession) {
        const { masteryThreshold, dailyGoal: goal } = yield* Tuning;
        const date = yield* today(session.timeZone);
        const finishedToday = yield* store.finishSession(session.learnerId, date);
        const rows = yield* store.read(session.learnerId);
        const total = session.planned.length;
        const masteryOf = new Map(rows.map((row) => [row.conceptId, row.mastery]));
        const named = (conceptId: string) => ({ conceptId, name: course.name(conceptId) });
        // A match pairs Exercise practices every Concept it pairs.
        const practiced = new Set(
          session.planned.flatMap(
            (planned) =>
              planned.matchPairs?.map(({ conceptId }) => conceptId) ?? [planned.conceptId],
          ),
        );
        return {
          firstTry: {
            correct: session.firstTriesCorrect,
            total,
            accuracy: total === 0 ? 0 : Math.round((100 * session.firstTriesCorrect) / total),
          },
          introduced: session.planned.flatMap(({ exercise }) =>
            exercise.introductions.map(({ conceptId }) => named(conceptId)),
          ),
          newlyMastered: Array.from(practiced)
            .filter(
              (id) =>
                !session.masteredAtStart.has(id) && (masteryOf.get(id) ?? 0) >= masteryThreshold,
            )
            .map(named),
          courseProgress: yield* progressOn(course, store, session.learnerId, date),
          dailyGoalJustMet: finishedToday === goal,
        } satisfies SessionSummary;
      });

      const start = Effect.fn("SessionRunner.start")(function* (
        learnerId: string,
        kind: SessionKind,
        timeZone: DateTime.TimeZone,
      ) {
        const tuning = yield* Tuning;
        const rows = yield* store.read(learnerId);
        const now = yield* Clock.currentTimeMillis;
        const planned = yield* kind === "WeakSpots"
          ? // A Weak spots Session needs something In progress.
            buildWeakSpotsSession(course, rows, tuning, now).pipe(
              Effect.filterOrFail(
                (planned) => planned.length > 0,
                () => new NothingInProgress({ learnerId }),
              ),
            )
          : buildSession(course, rows, tuning);
        const first = planned[0];
        if (first === undefined) return yield* Effect.die("The Course has no Concepts");
        const sessionId = crypto.randomUUID();
        const session: LiveSession = {
          learnerId,
          timeZone,
          queue: planned,
          answered: 0,
          retries: 0,
          planned,
          firstTriesCorrect: 0,
          masteredAtStart: new Set(
            rows
              .filter((row) => row.mastery >= tuning.masteryThreshold)
              .map((row) => row.conceptId),
          ),
        };
        yield* Ref.update(sessions, (all) => new Map(all).set(sessionId, session));
        const exercise = yield* deliver(learnerId, first);
        return { sessionId, exercise, progress: progressOf(session) };
      });

      const answer = Effect.fn("SessionRunner.answer")(function* (
        sessionId: string,
        exerciseId: string,
        answer: Answer,
        timeZone: DateTime.TimeZone,
      ) {
        const tuning = yield* Tuning;
        // Grade and advance in one step, so an answer is never counted twice.
        const step = yield* Ref.modify(
          sessions,
          (
            all,
          ): readonly [
            Effect.Effect<
              {
                readonly current: PlannedExercise;
                readonly graded: Graded;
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
            const graded = grade(current, answer, tuning);
            const wrong = graded.feedback.verdict === "wrong";
            const firstTry = session.answered < session.planned.length;
            const comebacks = comebacksOf(current, graded).map((planned, index) =>
              retryOf(planned, session.retries + index + 1),
            );
            const next: LiveSession = {
              ...session,
              timeZone,
              firstTriesCorrect: session.firstTriesCorrect + (firstTry && !wrong ? 1 : 0),
              queue: [...rest, ...comebacks],
              answered: session.answered + 1,
              retries: session.retries + comebacks.length,
            };
            const updated = new Map(all);
            if (next.queue.length > 0) updated.set(sessionId, next);
            else updated.delete(sessionId);
            return [Effect.succeed({ current, graded, session: next }), updated];
          },
        );
        const { graded, session } = yield* step;
        const masteryChanges = [];
        for (const { conceptId, verdict } of graded.scores) {
          masteryChanges.push(yield* applyToMastery(session.learnerId, conceptId, verdict));
        }
        const feedback: Feedback = { ...graded.feedback, masteryChanges };
        const progress = progressOf(session);
        const upcoming = session.queue[0];
        if (upcoming === undefined) {
          const summary = yield* summarize(session);
          return {
            feedback,
            next: { _tag: "Finished", progress, summary },
          } satisfies AnsweredExercise;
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
