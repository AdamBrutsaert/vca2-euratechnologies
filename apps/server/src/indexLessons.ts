import type { CourseLesson } from "./Course.ts";

/**
 * A Course's Lessons as the Session engine sees them, from its content's
 * Lessons and their items, and the item behind each Concept ID.
 */
export const indexLessons = <Item>(
  lessons: ReadonlyArray<{
    readonly id: string;
    readonly title: string;
    readonly prerequisites?: ReadonlyArray<string>;
    readonly items: ReadonlyArray<Item>;
  }>,
  conceptId: (item: Item) => string,
) => {
  const byId = new Map<string, Item>();
  const courseLessons: ReadonlyArray<CourseLesson> = lessons.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    prerequisites: lesson.prerequisites ?? [],
    conceptIds: lesson.items.map((item) => {
      const id = conceptId(item);
      byId.set(id, item);
      return id;
    }),
  }));
  const itemOf = (id: string): Item => {
    const item = byId.get(id);
    if (item === undefined) throw new Error(`Unknown Concept ${id}`);
    return item;
  };
  return { lessons: courseLessons, itemOf };
};
