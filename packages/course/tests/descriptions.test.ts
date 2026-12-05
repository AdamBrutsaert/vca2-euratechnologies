import { expect, it } from "vite-plus/test";
import { elements } from "../src/elements.ts";
import { history } from "../src/history.ts";
import { countriesOfTheWorld, factConceptId, factKinds } from "../src/index.ts";

/** About two short sentences: what fits on the Introduction card on a phone. */
const longest = 200;

/** Every Concept of the three Courses, with its Description. */
const concepts: ReadonlyArray<readonly [string, string]> = [
  ...countriesOfTheWorld.lessons.flatMap((lesson) =>
    lesson.countries.flatMap((country) =>
      factKinds.map(
        (kind) => [factConceptId(country.code, kind), country.descriptions[kind]] as const,
      ),
    ),
  ),
  ...history.lessons.flatMap((lesson) =>
    lesson.events.map((event) => [event.id, event.description] as const),
  ),
  ...elements.lessons.flatMap((lesson) =>
    lesson.elements.map((element) => [element.symbol, element.description] as const),
  ),
];

it("describes every Concept of every Course in a sentence or two", () => {
  expect(concepts.length).toBe(195 * 3 + 57 + 118);
  for (const [id, description] of concepts) {
    expect(description.trim(), id).not.toBe("");
    expect(description.length, id).toBeLessThanOrEqual(longest);
  }
});
