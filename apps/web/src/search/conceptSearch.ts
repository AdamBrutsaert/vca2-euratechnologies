import type { CourseListing, IntroducedConceptProgress, MetConcept } from "@vca2/contracts";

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
 * The Concepts met whose name holds the query, ignoring accents and case, in
 * the order given (Course then Lesson). Names say what a Concept belongs to,
 * so "france" finds each of France's Facts. A blank query offers none. With
 * Tags picked, only the Concepts of Courses that have every one are offered.
 */
export const searchConcepts = (
  courses: ReadonlyArray<CourseListing>,
  met: ReadonlyArray<MetConcept>,
  query: string,
  tags: ReadonlyArray<string> = [],
): ReadonlyArray<FoundConcept> => {
  const wanted = normalized(query);
  if (wanted === "") return [];
  const searched = new Map(
    courses
      .filter((course) => tags.every((picked) => course.tags.some((tag) => tag.title === picked)))
      .map((course) => [course.courseId, course]),
  );
  return met.flatMap(({ courseId, lessonId, lessonTitle, concept }) => {
    const course = searched.get(courseId);
    if (course === undefined || !normalized(concept.name).includes(wanted)) return [];
    return [{ course, lessonId, lessonTitle, concept }];
  });
};
