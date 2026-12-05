import type { ConceptProgress, ConceptProgressStatus, CourseProgress } from "@vca2/contracts";
import { Effect } from "effect";
import type { LessonCompletedStore } from "./LessonCompletedStore.ts";
import type { Course, CourseShape } from "./Course.ts";
import { dailyGoalOn } from "./DailyGoal.ts";
import { recordCompletedThenLessonStates } from "./LessonStates.ts";
import type { MasteryRow, ProgressStore } from "./ProgressStore.ts";
import { conceptStatusOf, Tuning } from "./Tuning.ts";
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
  const statusOf = (conceptId: string): ConceptProgressStatus => {
    const mastery = masteryOf.get(conceptId);
    if (mastery === undefined) return "Unseen";
    return conceptStatusOf(mastery, { masteryThreshold });
  };
  const lessons = course.lessons.map((lesson) => {
    const concepts = lesson.conceptIds.map((conceptId): ConceptProgress => {
      const status = statusOf(conceptId);
      if (status === "Unseen") return { conceptId, status };
      return {
        conceptId,
        status,
        name: course.name(conceptId),
        fact: course.introduction(conceptId).fact,
        description: course.description(conceptId),
      };
    });
    const countOf = (status: ConceptProgressStatus) =>
      concepts.filter((concept) => concept.status === status).length;
    return {
      lessonId: lesson.id,
      title: lesson.title,
      mastered: countOf("Mastered"),
      inProgress: countOf("InProgress"),
      unseen: countOf("Unseen"),
      prerequisites: lesson.prerequisites,
      locked: locked.has(lesson.id),
      completed: completed.has(lesson.id),
      concepts,
    };
  });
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
