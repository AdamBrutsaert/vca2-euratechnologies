import { expect, it } from "vite-plus/test";
import { atlasConceptId, atlasCourses } from "../src/atlas.ts";
import { elements } from "../src/elements.ts";
import { historyCourses } from "../src/history.ts";
import { humanBody } from "../src/humanBody.ts";
import { livingWorld } from "../src/livingWorld.ts";
import { planetEarth } from "../src/planetEarth.ts";
import { scientists } from "../src/scientists.ts";
import { solarSystem } from "../src/solarSystem.ts";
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
  ...Object.fromEntries(
    atlasCourses.map((course) => [
      course.title,
      course.lessons.flatMap((lesson) =>
        lesson.places.flatMap((place) =>
          course.factKinds.map(
            (kind) => [atlasConceptId(place.code, kind), place.descriptions[kind] ?? ""] as const,
          ),
        ),
      ),
    ]),
  ),
  Sciences: elements.lessons.flatMap((lesson) =>
    lesson.elements.map((element) => [element.symbol, element.description] as const),
  ),
  "Système solaire": solarSystem.lessons.flatMap((lesson) =>
    lesson.bodies.map((body) => [body.id, body.description] as const),
  ),
  "Corps humain": humanBody.lessons.flatMap((lesson) =>
    lesson.parts.map((part) => [part.id, part.description] as const),
  ),
  "La Terre": planetEarth.lessons.flatMap((lesson) =>
    lesson.terms.map((term) => [term.id, term.description] as const),
  ),
  "Le vivant": livingWorld.lessons.flatMap((lesson) =>
    lesson.animals.map((animal) => [animal.id, animal.description] as const),
  ),
  "Savants et découvertes": scientists.lessons.flatMap((lesson) =>
    lesson.discoveries.map((discovery) => [discovery.id, discovery.description] as const),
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
