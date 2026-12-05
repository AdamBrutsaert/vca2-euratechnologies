import { Effect } from "effect";
import type { Course } from "./Course.ts";
import type { LessonCompletedStore } from "./LessonCompletedStore.ts";
import type { MasteryRow } from "./ProgressStore.ts";
import { Tuning } from "./Tuning.ts";

/** A Learner in a Course, with `rows`, their Mastery now. */
export interface LearnerInCourse {
  readonly course: Course;
  readonly learnerId: string;
  readonly rows: ReadonlyArray<MasteryRow>;
}

/**
 * Records as Completed every Lesson of the Course whose Concepts are all
 * Mastered and that isn't Completed yet. Returns those Lessons' IDs, in Course
 * order. Recording again changes nothing.
 */
export const recordCompleted = Effect.fn("recordCompleted")(function* (
  store: LessonCompletedStore["Service"],
  { course, learnerId, rows }: LearnerInCourse,
) {
  const { masteryThreshold } = yield* Tuning;
  const mastered = new Set(
    rows.filter((row) => row.mastery >= masteryThreshold).map((row) => row.conceptId),
  );
  const fullyMastered = course.lessons
    .filter(({ conceptIds }) => conceptIds.length > 0 && conceptIds.every((id) => mastered.has(id)))
    .map(({ id }) => id);
  return yield* store.complete(learnerId, course.id, fullyMastered);
});

/**
 * Records what the Learner's Mastery completes, then returns the Lessons of
 * the Course they have Completed, and those Locked, with a Prerequisite not
 * Completed. Session start, Session building and Course progress all ask this.
 *
 * Recording first is the backfill: a Lesson fully Mastered before Lessons had
 * Prerequisites has no Completed record yet. It runs on read, where the
 * Learner's Mastery is at hand, rather than as a one-off migration that would
 * have to recompute every Course's Mastery in SQL. Recording is idempotent, so
 * once a Learner's records are in, reads write nothing new.
 */
export const recordCompletedThenLessonStates = Effect.fn("recordCompletedThenLessonStates")(
  function* (store: LessonCompletedStore["Service"], learner: LearnerInCourse) {
    yield* recordCompleted(store, learner);
    const completed = yield* store.completed(learner.learnerId, learner.course.id);
    const locked: ReadonlySet<string> = new Set(
      learner.course.lessons
        .filter((lesson) => lesson.prerequisites.some((id) => !completed.has(id)))
        .map(({ id }) => id),
    );
    return { completed, locked };
  },
);
