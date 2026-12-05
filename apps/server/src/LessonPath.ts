import { Effect } from "effect";
import type { CompletedStore } from "./CompletedStore.ts";
import type { Course } from "./Course.ts";
import type { MasteryRow } from "./ProgressStore.ts";

/** The IDs of the Lessons whose Concepts are all Mastered in `rows`, in Course order. */
const fullyMastered = (
  course: Course,
  rows: ReadonlyArray<MasteryRow>,
  masteryThreshold: number,
): ReadonlyArray<string> => {
  const mastered = new Set(
    rows.filter((row) => row.mastery >= masteryThreshold).map((row) => row.conceptId),
  );
  return course.lessons
    .filter(({ conceptIds }) => conceptIds.length > 0 && conceptIds.every((id) => mastered.has(id)))
    .map(({ id }) => id);
};

/**
 * Where a Learner stands on a Course's path, from `rows`, their Mastery now:
 * the Lessons they have Completed, and those they can't play yet, with a
 * Prerequisite not Completed. Session start, Session building and Course
 * progress all ask this.
 *
 * A Lesson whose Concepts are all Mastered but that has no Completed record
 * (played before Lessons had Prerequisites) is recorded first. That is the
 * backfill: it writes once per Learner and Lesson, on their first read.
 */
export const lessonPath = Effect.fn("lessonPath")(function* (
  store: CompletedStore["Service"],
  course: Course,
  learnerId: string,
  rows: ReadonlyArray<MasteryRow>,
  masteryThreshold: number,
) {
  const recorded = yield* store.completed(learnerId, course.id);
  const missing = fullyMastered(course, rows, masteryThreshold).filter((id) => !recorded.has(id));
  if (missing.length > 0) yield* store.complete(learnerId, course.id, missing);
  const completed: ReadonlySet<string> = new Set([...recorded, ...missing]);
  const locked: ReadonlySet<string> = new Set(
    course.lessons
      .filter((lesson) => lesson.prerequisites.some((id) => !completed.has(id)))
      .map(({ id }) => id),
  );
  return { completed, locked };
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
  return yield* store.complete(learnerId, course.id, fullyMastered(course, rows, masteryThreshold));
});
