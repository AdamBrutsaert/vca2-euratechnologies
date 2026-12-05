import { expect, it } from "vite-plus/test";
import { elements } from "../src/elements.ts";
import { historyCourses } from "../src/history.ts";
import { countriesOfTheWorld, factConceptId, factKinds } from "../src/index.ts";

/** About two short sentences: what fits on the Introduction card on a phone. */
const longest = 200;

/** Every Concept of each Course, with its Description. */
const courses: Record<string, ReadonlyArray<readonly [string, string]>> = {
  "Pays du monde": countriesOfTheWorld.lessons.flatMap((lesson) =>
    lesson.countries.flatMap((country) =>
      factKinds.map(
        (kind) => [factConceptId(country.code, kind), country.descriptions[kind]] as const,
      ),
    ),
  ),
  ...Object.fromEntries(
    historyCourses.map((course) => [
      course.title,
      course.lessons.flatMap((lesson) =>
        lesson.events.map((event) => [event.id, event.description] as const),
      ),
    ]),
  ),
  Sciences: elements.lessons.flatMap((lesson) =>
    lesson.elements.map((element) => [element.symbol, element.description] as const),
  ),
};

it.each(Object.entries(courses))(
  "describes every Concept of %s in a sentence or two",
  (_, concepts) => {
    expect(concepts).not.toHaveLength(0);
    for (const [id, description] of concepts) {
      expect(description.trim(), id).not.toBe("");
      expect(description.length, id).toBeLessThanOrEqual(longest);
    }
  },
);
