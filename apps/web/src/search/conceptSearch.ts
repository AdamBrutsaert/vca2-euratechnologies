import type {
  CourseListing,
  CourseProgress,
  Face,
  IntroducedConceptProgress,
} from "@vca2/contracts";

/** A Course with the Learner's progress in it, as search reads it. */
export interface SearchedCourse {
  readonly course: CourseListing;
  readonly progress: CourseProgress;
}

/** A Concept the Learner has had an Introduction to, with where it sits. */
export interface FoundConcept {
  readonly course: CourseListing;
  readonly lessonId: string;
  readonly lessonTitle: string;
  readonly conceptId: string;
  readonly name: string;
  readonly fact: Face | undefined;
  readonly status: IntroducedConceptProgress["status"];
  readonly description: string | undefined;
}

/** Lower case, without accents, and one kind of apostrophe: "États-Unis" reads "etats-unis". */
const normalized = (text: string) =>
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
 */
export const searchConcepts = (
  courses: ReadonlyArray<SearchedCourse>,
  query: string,
): ReadonlyArray<FoundConcept> => {
  const wanted = normalized(query);
  if (wanted === "") return [];
  return courses.flatMap(({ course, progress }) =>
    progress.lessons.flatMap((lesson) =>
      lesson.concepts.flatMap((concept) => {
        if (concept.status === "Unseen") return [];
        const name = concept.name ?? concept.conceptId;
        return normalized(name).includes(wanted)
          ? [
              {
                course,
                lessonId: lesson.lessonId,
                lessonTitle: lesson.title,
                conceptId: concept.conceptId,
                name,
                fact: concept.fact,
                status: concept.status,
                description: concept.description,
              },
            ]
          : [];
      }),
    ),
  );
};
