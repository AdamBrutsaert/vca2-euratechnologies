import {
  type Answer,
  type AnsweredExercise,
  type CourseNotFound,
  ExerciseNotCurrent,
  type Feedback,
  LessonLocked,
  type LessonProgress,
  LessonNotFound,
  type MasteryChange,
  NoLessonCompleted,
  NothingInProgress,
  NotARumble,
  type Progress,
  type RumbleOutcome,
  SessionNotFound,
  type SessionKind,
  type SessionSummary,
  type StartedSession,
  type Verdict,
} from "@vca2/contracts";
import { Clock, Context, DateTime, Effect, Layer, Option } from "effect";
import { AchievementStore } from "./AchievementStore.ts";
import { BestRumbleStore, beats } from "./BestRumbleStore.ts";
import { LessonCompletedStore } from "./LessonCompletedStore.ts";
import { achievements, earnedBy, listingOf, statsOf } from "./Achievements.ts";
import { type Course, Courses } from "./Course.ts";
import { progressOn } from "./CourseProgress.ts";
import { CurrentLearner } from "./CurrentLearner.ts";
import { Leagues } from "./League.ts";
import { recordCompleted, recordCompletedThenLessonStates } from "./LessonStates.ts";
import { today } from "./DailyGoal.ts";
import { type Graded, grade } from "./Grader.ts";
import { ProgressStore } from "./ProgressStore.ts";
import {
  buildRumble,
  buildSession,
  buildWeakSpotsSession,
  type PlannedExercise,
  rumbleAvailable,
} from "./SessionBuilder.ts";
import { type LiveSession, noRun, runOf, SessionStore, type Step } from "./SessionStore.ts";
import { timeZoneOf } from "./timeZone.ts";
import { conceptStatusOf, runBonusAt, Tuning, xpOfAnswers, xpOfSession } from "./Tuning.ts";
import { XpStore } from "./XpStore.ts";

const progressOf = (session: LiveSession): Progress => ({
  answered: session.answered,
  remaining: session.queue.length,
  ...(session.rumble === undefined ? {} : { lives: session.rumble.lives }),
});

/**
 * How a Session ends: it reached its end, or, for a Rumble only, its last
 * Life was lost or the Learner quit it.
 */
type Ending = "ReachedEnd" | "OutOfLives" | "Quit";

/** How a Rumble ended: a Clear reached its end, perfect with every Life it started with left. */
const rumbleOutcomeOf = (
  { lives, livesAtStart }: NonNullable<LiveSession["rumble"]>,
  ending: Ending,
): RumbleOutcome =>
  ending !== "ReachedEnd" ? ending : lives === livesAtStart ? "PerfectClear" : "Clear";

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

/** What a Session is asked for with. */
export interface SessionRequest {
  readonly learnerId: string;
  readonly courseId: string;
  /** The Lesson a Regular Session is played in; Weak spots Sessions and Rumbles ignore it. */
  readonly lessonId: string | undefined;
  readonly kind: SessionKind;
  readonly timeZone: DateTime.TimeZone;
}

/**
 * Starts Sessions in a Course of the catalogue, hands out their Exercises and
 * grades the answers. Needs the Courses, a Progress store, a Session store,
 * an XP store, an Achievement store, a Lesson Completed store, a best Rumble
 * store, the Leagues and the current Learner.
 */
export class SessionRunner extends Context.Service<
  SessionRunner,
  {
    readonly start: (
      request: SessionRequest,
    ) => Effect.Effect<
      StartedSession,
      CourseNotFound | LessonNotFound | LessonLocked | NothingInProgress | NoLessonCompleted
    >;
    readonly answer: (
      sessionId: string,
      exerciseId: string,
      answer: Answer,
      timeZone: DateTime.TimeZone,
    ) => Effect.Effect<AnsweredExercise, SessionNotFound | ExerciseNotCurrent>;
    /** Quits a Rumble in play: it ends as if its last Life were lost. */
    readonly quit: (
      sessionId: string,
      timeZone: DateTime.TimeZone,
    ) => Effect.Effect<SessionSummary, SessionNotFound | NotARumble>;
  }
>()("server/SessionRunner") {
  static readonly layer = Layer.effect(
    SessionRunner,
    Effect.gen(function* () {
      const courses = yield* Courses;
      const store = yield* ProgressStore;
      const sessions = yield* SessionStore;
      const xpStore = yield* XpStore;
      const achievementStore = yield* AchievementStore;
      const completedStore = yield* LessonCompletedStore;
      const bestRumbleStore = yield* BestRumbleStore;
      const leagues = yield* Leagues;
      const currentLearner = yield* CurrentLearner;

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
        course: Course,
        learnerId: string,
        conceptId: string,
        verdict: Verdict,
      ) {
        const tuning = yield* Tuning;
        const { masteryThreshold } = tuning;
        const rows = yield* store.read(learnerId);
        const previous = rows.find((row) => row.conceptId === conceptId)?.mastery ?? 0;
        // Capped at the threshold, so one wrong answer always drops a Mastered Concept back.
        const mastery = Math.min(
          masteryThreshold,
          Math.max(0, previous + (verdict === "wrong" ? -1 : 1)),
        );
        yield* store.upsert(learnerId, [{ conceptId, mastery, wrong: verdict === "wrong" }]);
        const statusOf = (value: number) => conceptStatusOf(value, tuning);
        return {
          conceptId,
          name: course.name(conceptId),
          previous,
          mastery,
          became: statusOf(mastery) === statusOf(previous) ? null : statusOf(mastery),
        } satisfies MasteryChange;
      });

      /** The Session's Course: a Session whose Course left the catalogue is treated as gone. */
      const courseOf = (session: LiveSession, sessionId: string) =>
        courses
          .get(session.courseId)
          .pipe(Effect.mapError(() => new SessionNotFound({ sessionId })));

      /**
       * Ends the Session and sums it up. A finished Session (one that reached
       * its end: a Rumble's Clear) counts toward the Daily goal of the
       * Learner's local day and earns the finishing XP; any Session earns its
       * answers' XP, then unlocks the Achievements it earned. A Rumble,
       * Cleared or not, is recorded toward the Course's best. Saved under
       * `learnerId`, where the Session's progress is kept now.
       */
      const end = Effect.fn("SessionRunner.end")(function* (
        course: Course,
        session: LiveSession,
        learnerId: string,
        ending: Ending,
      ) {
        const finished = ending === "ReachedEnd";
        const tuning = yield* Tuning;
        const { masteryThreshold, dailyGoal: goal } = tuning;
        const date = yield* today(timeZoneOf(session.timeZone));
        const finishedToday = finished ? yield* store.finishSession(learnerId, date) : undefined;
        const rows = yield* store.read(learnerId);
        const total = session.planned.length;
        const perfectSession = finished && session.firstTriesCorrect === total;
        const run = runOf(session);
        const rumble =
          session.rumble === undefined
            ? undefined
            : {
                outcome: rumbleOutcomeOf(session.rumble, ending),
                record: { correct: session.firstTriesCorrect, cleared: finished, length: total },
              };
        const xpEarned = finished
          ? xpOfSession(session.firstTriesCorrect, total, run.bonuses, tuning)
          : xpOfAnswers(session.firstTriesCorrect, run.bonuses, tuning);
        const placeBefore = yield* leagues.placeOf(learnerId);
        yield* xpStore.credit(learnerId, xpEarned);
        const bestBefore = yield* bestRumbleStore.best(learnerId, course.id);
        if (rumble !== undefined) {
          yield* bestRumbleStore.record(learnerId, course.id, rumble.record);
        }
        const courseProgress = yield* progressOn(
          course,
          { store, xpStore, completedStore, bestRumbleStore },
          learnerId,
          date,
        );
        yield* leagues.earned(learnerId);
        const placeAfter = yield* leagues.placeOf(learnerId);
        const masteryOf = new Map(rows.map((row) => [row.conceptId, row.mastery]));
        const masteredAtStart = new Set(session.masteredAtStart);
        const named = (conceptId: string) => ({ conceptId, name: course.name(conceptId) });
        // Completed is permanent, so what changed is what differs from the start.
        // An older Session that didn't keep its start reports no change.
        const completedAtStart = session.completedAtStart && new Set(session.completedAtStart);
        const lockedAtStart = session.lockedAtStart && new Set(session.lockedAtStart);
        const lessonName = ({ lessonId, title }: LessonProgress) => ({ lessonId, title });
        // A match pairs Exercise practices every Concept it pairs.
        const practiced = new Set(
          session.planned.flatMap(
            (planned) =>
              planned.matchPairs?.map(({ conceptId }) => conceptId) ?? [planned.conceptId],
          ),
        );
        // Judged on every Course of the catalogue, this Session included.
        const stats = statsOf({
          lessons: courses.list.flatMap((each) => each.lessons),
          masteryOf,
          masteryThreshold,
          finishedSession: finished,
          perfectSession,
          bestRun: run.best,
          rumbleOutcome: rumble?.outcome,
          streak: courseProgress.dailyGoal.streak,
          xp: courseProgress.xp,
        });
        const unlockedNow = new Set(yield* achievementStore.unlock(learnerId, earnedBy(stats)));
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
              (id) => !masteredAtStart.has(id) && (masteryOf.get(id) ?? 0) >= masteryThreshold,
            )
            .map(named),
          lessonsCompleted: courseProgress.lessons
            .filter(
              ({ lessonId, completed }) => completed && completedAtStart?.has(lessonId) === false,
            )
            .map(lessonName),
          lessonsOpened: courseProgress.lessons
            .filter(({ lessonId, locked }) => !locked && lockedAtStart?.has(lessonId) === true)
            .map(lessonName),
          courseProgress,
          dailyGoalJustMet: finishedToday === goal,
          xpEarned,
          achievementsUnlocked: achievements
            .filter(({ achievementId }) => unlockedNow.has(achievementId))
            .map(listingOf),
          league: Option.match(placeAfter, {
            onNone: () => null,
            onSome: ({ division, place }) => ({
              division,
              before: Option.getOrNull(Option.map(placeBefore, ({ place }) => place)),
              after: place,
            }),
          }),
          ...(rumble === undefined || courseProgress.bestRumble === undefined
            ? {}
            : {
                rumble: {
                  outcome: rumble.outcome,
                  correct: rumble.record.correct,
                  length: rumble.record.length,
                  ...Option.match(bestBefore, {
                    onNone: () => ({}),
                    onSome: (best) => ({ bestBefore: best }),
                  }),
                  bestAfter: courseProgress.bestRumble,
                  newBest: beats(rumble.record, Option.getOrUndefined(bestBefore)),
                },
              }),
        } satisfies SessionSummary;
      });

      const start = Effect.fn("SessionRunner.start")(function* ({
        learnerId,
        courseId,
        lessonId,
        kind,
        timeZone,
      }: SessionRequest) {
        const course = yield* courses.get(courseId);
        const lesson = course.lessons.find(({ id }) => id === lessonId);
        // A Lesson ID, when given, must be the Course's; a Regular Session needs one.
        if (lesson === undefined && (lessonId !== undefined || kind === "Regular")) {
          return yield* new LessonNotFound(
            lessonId === undefined ? { courseId } : { courseId, lessonId },
          );
        }
        const tuning = yield* Tuning;
        const rows = yield* store.read(learnerId);
        const { completed, locked } = yield* recordCompletedThenLessonStates(completedStore, {
          course,
          learnerId,
          rows,
        });
        if (kind === "Rumble" && !rumbleAvailable(completed)) {
          return yield* new NoLessonCompleted({ courseId: course.id });
        }
        if (kind === "Regular" && lesson !== undefined && locked.has(lesson.id)) {
          return yield* new LessonLocked({ courseId: course.id, lessonId: lesson.id });
        }
        // Locked Lessons stay out of play: their Concepts are planned as if never seen.
        const outOfPlay = new Set(
          course.lessons.filter(({ id }) => locked.has(id)).flatMap(({ conceptIds }) => conceptIds),
        );
        const inPlay = rows.filter(({ conceptId }) => !outOfPlay.has(conceptId));
        const now = yield* Clock.currentTimeMillis;
        const planned = yield* kind === "Rumble"
          ? // Completed Lessons are never Locked: their Concepts are all in play.
            buildRumble(course, completed, rows, tuning)
          : kind === "WeakSpots" || lesson === undefined
            ? // A Weak spots Session needs something In progress.
              buildWeakSpotsSession(course, inPlay, tuning, now).pipe(
                Effect.filterOrFail(
                  (planned) => planned.length > 0,
                  () => new NothingInProgress({ learnerId }),
                ),
              )
            : buildSession(course, lesson, inPlay, tuning);
        const first = planned[0];
        if (first === undefined) return yield* Effect.die("The Course has no Concepts");
        const sessionId = crypto.randomUUID();
        const session: LiveSession = {
          learnerId,
          courseId: course.id,
          ...(kind === "Regular" && lesson !== undefined ? { lessonId: lesson.id } : {}),
          timeZone: DateTime.zoneToString(timeZone),
          queue: planned,
          answered: 0,
          retries: 0,
          planned,
          firstTriesCorrect: 0,
          run: noRun,
          ...(kind === "Rumble"
            ? { rumble: { lives: tuning.rumbleLives, livesAtStart: tuning.rumbleLives } }
            : {}),
          masteredAtStart: rows
            .filter((row) => row.mastery >= tuning.masteryThreshold)
            .map((row) => row.conceptId),
          completedAtStart: Array.from(completed),
          lockedAtStart: Array.from(locked),
        };
        yield* sessions.create(sessionId, session);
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
        const step: Step<
          {
            readonly course: Course;
            readonly graded: Graded;
            readonly session: LiveSession;
            readonly xpEarned: number;
            readonly runMilestone: Feedback["runMilestone"];
          },
          ExerciseNotCurrent | SessionNotFound
        > = (session) => {
          const [current, ...rest] = session.queue;
          if (current === undefined || current.exercise.id !== exerciseId) {
            return Effect.fail(new ExerciseNotCurrent({ exerciseId }));
          }
          const graded = grade(current, answer, tuning);
          const wrong = graded.feedback.verdict === "wrong";
          const firstTryRight = !wrong && session.answered < session.planned.length;
          const before = runOf(session);
          const run = wrong ? 0 : before.current + 1;
          const runBonus = wrong ? 0 : runBonusAt(run, tuning);
          // A Rumble queues no Retries: a wrong answer costs a Life instead.
          const comebacks =
            session.rumble !== undefined
              ? []
              : comebacksOf(current, graded).map((planned, index) =>
                  retryOf(planned, session.retries + index + 1),
                );
          const next: LiveSession = {
            ...session,
            timeZone: DateTime.zoneToString(timeZone),
            firstTriesCorrect: session.firstTriesCorrect + (firstTryRight ? 1 : 0),
            run: {
              current: run,
              best: Math.max(before.best, run),
              bonuses: before.bonuses + runBonus,
            },
            queue: [...rest, ...comebacks],
            answered: session.answered + 1,
            retries: session.retries + comebacks.length,
            ...(session.rumble === undefined
              ? {}
              : { rumble: { ...session.rumble, lives: session.rumble.lives - (wrong ? 1 : 0) } }),
          };
          // A Rumble also ends with its last Life lost.
          const over = next.queue.length === 0 || next.rumble?.lives === 0;
          return courseOf(session, sessionId).pipe(
            Effect.map(
              (course) =>
                [
                  {
                    course,
                    graded,
                    session: next,
                    xpEarned: xpOfAnswers(firstTryRight ? 1 : 0, runBonus, tuning),
                    runMilestone: runBonus > 0 ? { run, bonus: runBonus } : null,
                  },
                  over ? undefined : next,
                ] as const,
            ),
          );
        };
        const { course, graded, session, xpEarned, runMilestone } = yield* sessions.advance(
          sessionId,
          step,
        );
        // Signed in since the Session started, its progress now counts for the Account.
        const learnerId = yield* currentLearner.keptUnder(session.learnerId);
        const masteryChanges = [];
        for (const { conceptId, verdict } of graded.scores) {
          masteryChanges.push(yield* applyToMastery(course, learnerId, conceptId, verdict));
        }
        // Recorded for good: a later drop in Mastery keeps the Lesson Completed.
        yield* recordCompleted(completedStore, {
          course,
          learnerId,
          rows: yield* store.read(learnerId),
        });
        const feedback: Feedback = {
          ...graded.feedback,
          masteryChanges,
          run: runOf(session).current,
          xpEarned,
          runMilestone,
          descriptions: graded.scores
            .filter(({ verdict }) => verdict === "wrong")
            .map(({ conceptId }) => ({
              conceptId,
              description: course.introduction(conceptId).description,
            })),
        };
        const progress = progressOf(session);
        const upcoming = session.queue[0];
        const outOfLives = session.rumble?.lives === 0;
        if (upcoming === undefined || outOfLives) {
          const summary = yield* end(
            course,
            session,
            learnerId,
            outOfLives ? "OutOfLives" : "ReachedEnd",
          );
          return {
            feedback,
            next: { _tag: "Finished", progress, summary },
          } satisfies AnsweredExercise;
        }
        const exercise = yield* deliver(learnerId, upcoming);
        return {
          feedback,
          next: { _tag: "NextExercise", exercise, progress },
        } satisfies AnsweredExercise;
      });

      const quit = Effect.fn("SessionRunner.quit")(function* (
        sessionId: string,
        timeZone: DateTime.TimeZone,
      ) {
        // Ends it in the same step that reads it, so it can't be answered or quit twice.
        const step: Step<
          { readonly course: Course; readonly session: LiveSession },
          NotARumble | SessionNotFound
        > = (session) =>
          session.rumble === undefined
            ? Effect.fail(new NotARumble({ sessionId }))
            : courseOf(session, sessionId).pipe(
                Effect.map((course) => {
                  const ended = { ...session, timeZone: DateTime.zoneToString(timeZone) };
                  return [{ course, session: ended }, undefined] as const;
                }),
              );
        const { course, session } = yield* sessions.advance(sessionId, step);
        const learnerId = yield* currentLearner.keptUnder(session.learnerId);
        return yield* end(course, session, learnerId, "Quit");
      });

      return SessionRunner.of({ start, answer, quit });
    }),
  );
}
