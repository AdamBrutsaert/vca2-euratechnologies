import type { CourseListing, CourseTag } from "@vca2/contracts";
import { normalized } from "../search/conceptSearch.ts";

/** What the Learner narrows the Course grid with: typed text and the Tags picked. */
export interface CourseFilter {
  readonly query: string;
  /** Tag titles: a Course must have every one. */
  readonly tags: ReadonlyArray<string>;
}

const byTitle = new Intl.Collator("fr", { sensitivity: "base" });

/**
 * The Courses the filter leaves, in French alphabetical order of title. The
 * query matches a Course's title or any of its Tags, ignoring accents and case.
 */
export const filterCourses = (
  courses: ReadonlyArray<CourseListing>,
  filter: CourseFilter,
): ReadonlyArray<CourseListing> => {
  const wanted = normalized(filter.query);
  return courses
    .filter(
      (course) =>
        filter.tags.every((picked) => course.tags.some((tag) => tag.title === picked)) &&
        [course.title, ...course.tags.map((tag) => tag.title)].some((text) =>
          normalized(text).includes(wanted),
        ),
    )
    .toSorted((a, b) => byTitle.compare(a.title, b.title));
};

/** Every Tag of the Courses, once each, in French alphabetical order. */
export const courseTags = (courses: ReadonlyArray<CourseListing>): ReadonlyArray<CourseTag> =>
  [
    ...new Map(courses.flatMap((course) => course.tags.map((tag) => [tag.title, tag]))).values(),
  ].toSorted((a, b) => byTitle.compare(a.title, b.title));
