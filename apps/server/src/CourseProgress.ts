import type {
  ConceptProgress,
  ConceptProgressStatus,
  CourseProgress,
  MetConcept,
} from "@vca2/contracts";
import { Effect, Option } from "effect";
import type { BestRumbleStore } from "./BestRumbleStore.ts";
import type { LessonCompletedStore } from "./LessonCompletedStore.ts";
import type { Course, CourseShape } from "./Course.ts";
import { dailyGoalOn } from "./DailyGoal.ts";
import { rumbleAvailable } from "./SessionBuilder.ts";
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
): Omit<CourseProgress, "dailyGoal" | "xp" | "rumbleAvailable" | "bestRumble"> => {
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
      const { fact, description } = course.introduction(conceptId);
      return { conceptId, status, name: course.name(conceptId), fact, description };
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

/** The stores Course progress is read from. */
export interface ProgressStores {
  readonly store: ProgressStore["Service"];
  readonly xpStore: XpStore["Service"];
  readonly completedStore: LessonCompletedStore["Service"];
  readonly bestRumbleStore: BestRumbleStore["Service"];
}

/**
 * The Learner's Course progress, with their Daily goal on the local date
 * `date`, their XP total and their best Rumble in the Course.
 */
export const progressOn = Effect.fn("progressOn")(function* (
  course: Course,
  { store, xpStore, completedStore, bestRumbleStore }: ProgressStores,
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
    rumbleAvailable: rumbleAvailable(completed),
    ...Option.match(yield* bestRumbleStore.best(learnerId, course.id), {
      onNone: () => ({}),
      onSome: (bestRumble) => ({ bestRumble }),
    }),
  } satisfies CourseProgress;
});

/**
 * Every Concept the Learner has met across `courses`, in Course then Lesson
 * order, from one read of their Mastery rows.
 */
export const metConceptsOf = Effect.fn("metConceptsOf")(function* (
  courses: ReadonlyArray<Course>,
  store: ProgressStore["Service"],
  learnerId: string,
) {
  const { masteryThreshold } = yield* Tuning;
  const rows = yield* store.read(learnerId);
  const none = new Set<string>();
  return courses.flatMap((course) =>
    lessonsProgress(course, rows, masteryThreshold, none, none).lessons.flatMap((lesson) =>
      lesson.concepts.flatMap((concept): Array<MetConcept> =>
        concept.status === "Unseen"
          ? []
          : [
              {
                courseId: course.id,
                lessonId: lesson.lessonId,
                lessonTitle: lesson.title,
                concept,
              },
            ],
      ),
    ),
  );
});
