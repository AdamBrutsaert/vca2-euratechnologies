import type { CourseLesson } from "./Course.ts";

/**
 * A Course's Lessons as the Session engine sees them, from its content's
 * Lessons, and the content behind each Concept ID, such as a planet.
 */
export const indexLessons = <Content>(
  lessons: ReadonlyArray<{
    readonly id: string;
    readonly title: string;
    readonly prerequisites?: ReadonlyArray<string>;
    readonly concepts: ReadonlyArray<Content>;
  }>,
  conceptId: (content: Content) => string,
) => {
  const byId = new Map<string, Content>();
  const courseLessons: ReadonlyArray<CourseLesson> = lessons.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    prerequisites: lesson.prerequisites ?? [],
    conceptIds: lesson.concepts.map((content) => {
      const id = conceptId(content);
      byId.set(id, content);
      return id;
    }),
  }));
  const conceptOf = (id: string): Content => {
    const content = byId.get(id);
    if (content === undefined) throw new Error(`Unknown Concept ${id}`);
    return content;
  };
  return { lessons: courseLessons, conceptOf };
};
