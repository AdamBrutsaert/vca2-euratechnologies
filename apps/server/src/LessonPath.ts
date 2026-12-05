import { Effect } from "effect";
import type { CompletedStore } from "./CompletedStore.ts";
import type { Course } from "./Course.ts";
import type { MasteryRow } from "./ProgressStore.ts";

/**
 * The Lessons of a Course a Learner can't play yet, by Lesson ID: those with
 * a Prerequisite they haven't Completed. Session start, Session building and
 * Course progress all ask this.
 */
export const lockedLessons = Effect.fn("lockedLessons")(function* (
  store: CompletedStore["Service"],
  course: Course,
  learnerId: string,
) {
  const completed = yield* store.completed(learnerId, course.id);
  return new Set(
    course.lessons
      .filter((lesson) => lesson.prerequisites.some((id) => !completed.has(id)))
      .map(({ id }) => id),
  ) as ReadonlySet<string>;
});

/**
 * Records as Completed every Lesson of a Course whose Concepts are all
 * Mastered in `rows`, the Learner's Mastery now, and that isn't Completed
 * yet. Returns those Lessons' IDs, in Course order.
 */
export const recordCompleted = Effect.fn("recordCompleted")(function* (
  store: CompletedStore["Service"],
  course: Course,
  learnerId: string,
  rows: ReadonlyArray<MasteryRow>,
  masteryThreshold: number,
) {
  const mastered = new Set(
    rows.filter((row) => row.mastery >= masteryThreshold).map((row) => row.conceptId),
  );
  const all = course.lessons
    .filter(({ conceptIds }) => conceptIds.length > 0 && conceptIds.every((id) => mastered.has(id)))
    .map(({ id }) => id);
  return yield* store.complete(learnerId, course.id, all);
});
