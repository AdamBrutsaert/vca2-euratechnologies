import { CourseListing, CourseProgress, type IntroducedConceptProgress } from "@vca2/contracts";
import { Schema } from "effect";

/** A Course with the Learner's progress in it, as search reads it. */
export const CourseWithProgress = Schema.Struct({
  course: CourseListing,
  progress: CourseProgress,
});
export type CourseWithProgress = typeof CourseWithProgress.Type;

/** A Concept the Learner has had an Introduction to, with where it sits. */
export interface FoundConcept {
  readonly course: CourseListing;
  readonly lessonId: string;
  readonly lessonTitle: string;
  readonly concept: IntroducedConceptProgress;
}

/** Lower case, without accents, and one kind of apostrophe: "États-Unis" reads "etats-unis". */
export const normalized = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[’‘]/g, "'")
    .toLowerCase()
    .trim();

/**
 * The Concepts, across every Course, whose name holds the query, ignoring
 * accents and case, in Course then Lesson order. Names say what a Concept
 * belongs to, so "france" finds each of France's Facts. Only Concepts the
 * Learner has had an Introduction to are ever offered; a blank query offers none.
 * With Tags picked, only the Courses that have every one are searched.
 */
export const searchConcepts = (
  courses: ReadonlyArray<CourseWithProgress>,
  query: string,
  tags: ReadonlyArray<string> = [],
): ReadonlyArray<FoundConcept> => {
  const wanted = normalized(query);
  if (wanted === "") return [];
  return courses.flatMap(({ course, progress }) =>
    !tags.every((picked) => course.tags.some((tag) => tag.title === picked))
      ? []
      : progress.lessons.flatMap((lesson) =>
          lesson.concepts.flatMap((concept) => {
            if (concept.status === "Unseen" || !normalized(concept.name).includes(wanted))
              return [];
            return [{ course, lessonId: lesson.lessonId, lessonTitle: lesson.title, concept }];
          }),
        ),
  );
};
