import type { ConceptCounts, CourseProgress, DailyGoal } from "@vca2/contracts";
import type { CourseShape } from "./Course.ts";
import type { MasteryRow } from "./ProgressStore.ts";

/**
 * Where a Learner stands in the Course: each Concept of each Lesson is
 * Mastered, In progress or Unseen. Works on whatever Concepts the Course's
 * Lessons hold, whatever their kind; rows for Concepts outside the Course are
 * ignored. The Daily goal comes along as given.
 */
export const courseProgress = (
  course: CourseShape,
  rows: ReadonlyArray<MasteryRow>,
  masteryThreshold: number,
  dailyGoal: DailyGoal,
): CourseProgress => {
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
  }));
  return {
    mastered: lessons.reduce((sum, lesson) => sum + lesson.mastered, 0),
    inProgress: lessons.reduce((sum, lesson) => sum + lesson.inProgress, 0),
    unseen: lessons.reduce((sum, lesson) => sum + lesson.unseen, 0),
    lessons,
    dailyGoal,
  };
};
