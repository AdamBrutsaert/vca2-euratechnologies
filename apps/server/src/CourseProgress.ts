import type { ConceptCounts, CourseProgress } from "@vca2/contracts";
import { Effect } from "effect";
import type { LessonCompletedStore } from "./LessonCompletedStore.ts";
import type { Course, CourseShape } from "./Course.ts";
import { dailyGoalOn } from "./DailyGoal.ts";
import { recordCompletedThenLessonStates } from "./LessonStates.ts";
import type { MasteryRow, ProgressStore } from "./ProgressStore.ts";
import { Tuning } from "./Tuning.ts";
import type { XpStore } from "./XpStore.ts";

/**
 * Where a Learner stands in the Course: each Concept of each Lesson is
 * Mastered, In progress or Unseen, and each Lesson is Completed or not, Locked
 * or not. Works on whatever Concepts the Course's Lessons hold, whatever their
 * kind; rows for Concepts outside the Course are ignored.
 */
const lessonsProgress = (
  course: CourseShape,
  rows: ReadonlyArray<MasteryRow>,
  masteryThreshold: number,
  completed: ReadonlySet<string>,
  locked: ReadonlySet<string>,
): Omit<CourseProgress, "dailyGoal" | "xp"> => {
  const masteryOf = new Map(rows.map((row) => [row.conceptId, row.mastery]));
  const count = (conceptIds: ReadonlyArray<string>): ConceptCounts => {
    const counts = { mastered: 0, inProgress: 0, unseen: 0 };
    for (const id of conceptIds) {
      const mastery = masteryOf.get(id);
      if (mastery === undefined) counts.unseen++;
      else if (mastery >= masteryThreshold) counts.mastered++;
      else counts.inProgress++;
    }
    return counts;
  };
  const lessons = course.lessons.map((lesson) => ({
    lessonId: lesson.id,
    title: lesson.title,
    ...count(lesson.conceptIds),
    prerequisites: lesson.prerequisites,
    locked: locked.has(lesson.id),
    completed: completed.has(lesson.id),
  }));
  return {
    mastered: lessons.reduce((sum, lesson) => sum + lesson.mastered, 0),
    inProgress: lessons.reduce((sum, lesson) => sum + lesson.inProgress, 0),
    unseen: lessons.reduce((sum, lesson) => sum + lesson.unseen, 0),
    lessons,
  };
};

/** The Learner's Course progress, with their Daily goal on the local date `date` and their XP total. */
export const progressOn = Effect.fn("progressOn")(function* (
  course: Course,
  store: ProgressStore["Service"],
  xpStore: XpStore["Service"],
  completedStore: LessonCompletedStore["Service"],
  learnerId: string,
  date: string,
) {
  const { masteryThreshold } = yield* Tuning;
  const rows = yield* store.read(learnerId);
  const dailyGoal = yield* dailyGoalOn(store, learnerId, date);
  const { completed, locked } = yield* recordCompletedThenLessonStates(completedStore, {
    course,
    learnerId,
    rows,
  });
  return {
    ...lessonsProgress(course, rows, masteryThreshold, completed, locked),
    dailyGoal,
    xp: yield* xpStore.total(learnerId),
  } satisfies CourseProgress;
});
