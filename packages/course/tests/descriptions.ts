import { expect } from "vite-plus/test";
import { type Lesson, factKinds } from "../src/index.ts";

/** About two short sentences: what fits on the Introduction card on a phone. */
const longest = 200;

/**
 * Checks that every country of a region describes each of its Facts, its flag,
 * capital and location, in a sentence or two. Each region's test calls it with
 * the region's Lessons, from its own file under `tests/descriptions/`.
 */
export const expectDescriptions = (lessons: ReadonlyArray<Lesson>): void => {
  for (const { code, descriptions } of lessons.flatMap((lesson) => lesson.countries)) {
    for (const kind of factKinds) {
      const description = descriptions?.[kind];
      expect(description?.trim(), `${code}/${kind}`).toBeTruthy();
      expect(description?.length, `${code}/${kind}`).toBeLessThanOrEqual(longest);
    }
  }
};
