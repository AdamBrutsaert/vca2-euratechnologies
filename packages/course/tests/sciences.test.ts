import { describe, expect, it } from "vite-plus/test";
import { diagramPart, diagrams } from "../src/diagrams.ts";
import { humanBody } from "../src/humanBody.ts";
import { livingWorld } from "../src/livingWorld.ts";
import { planetEarth } from "../src/planetEarth.ts";
import { scientists } from "../src/scientists.ts";
import { solarSystem } from "../src/solarSystem.ts";

/** Told apart the way typed answers are: case, accents and punctuation aside. */
const typed = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^\p{L}\p{N}]/gu, "");

const unique = (values: ReadonlyArray<string>) => new Set(values).size === values.length;

interface Shape {
  readonly lessons: ReadonlyArray<{
    readonly id: string;
    readonly prerequisites?: ReadonlyArray<string>;
    readonly concepts: ReadonlyArray<{
      readonly id: string;
      readonly names: ReadonlyArray<string>;
      /** What asks for the Concept, such as its clue: one prompt per Concept. */
      readonly prompt: string;
      readonly place?: { readonly diagram: string; readonly part: string };
    }>;
  }>;
}

const courses: Record<string, Shape> = {
  "Système solaire": {
    lessons: solarSystem.lessons.map((lesson) => ({
      ...lesson,
      concepts: lesson.bodies.map((body) => ({
        id: body.id,
        names: [body.name, ...body.alternativeNames],
        prompt: body.clue,
        ...(body.part === undefined ? {} : { place: { diagram: "solar-system", part: body.part } }),
      })),
    })),
  },
  "Corps humain": {
    lessons: humanBody.lessons.map((lesson) => ({
      ...lesson,
      concepts: lesson.parts.map((part) => ({
        id: part.id,
        names: [part.name, ...part.alternativeNames],
        prompt: part.role,
        ...(part.place === undefined ? {} : { place: part.place }),
      })),
    })),
  },
  "La Terre": {
    lessons: planetEarth.lessons.map((lesson) => ({
      ...lesson,
      concepts: lesson.notions.map((notion) => ({
        id: notion.id,
        names: [notion.name, ...notion.alternativeNames],
        prompt: notion.definition,
        ...(notion.place === undefined ? {} : { place: notion.place }),
      })),
    })),
  },
  "Le vivant": {
    lessons: livingWorld.lessons.map((lesson) => ({
      ...lesson,
      concepts: lesson.animals.map((animal) => ({
        id: animal.id,
        names: [animal.name, ...animal.alternativeNames],
        prompt: animal.clue,
        place: { diagram: "tree-of-life", part: animal.group },
      })),
    })),
  },
  "Savants et découvertes": {
    lessons: scientists.lessons.map((lesson) => ({
      ...lesson,
      concepts: lesson.discoveries.map((discovery) => ({
        id: discovery.id,
        names: [discovery.scientist, ...discovery.scientistAlternativeNames],
        prompt: discovery.name,
      })),
    })),
  },
};

describe.each(Object.entries(courses))("the %s Course", (_, course) => {
  const concepts = course.lessons.flatMap((lesson) => lesson.concepts);

  it("has several Lessons, whose Prerequisites come before them", () => {
    expect(course.lessons.length).toBeGreaterThanOrEqual(4);
    expect(unique(course.lessons.map((lesson) => lesson.id))).toBe(true);
    course.lessons.forEach((lesson, index) => {
      const before = course.lessons.slice(0, index).map((earlier) => earlier.id);
      for (const id of lesson.prerequisites ?? []) expect(before, lesson.id).toContain(id);
    });
  });

  it("asks for each Concept in a way no other Concept answers", () => {
    expect(unique(concepts.map((concept) => concept.id))).toBe(true);
    expect(unique(concepts.map((concept) => typed(concept.prompt)))).toBe(true);
    for (const concept of concepts) {
      for (const name of concept.names) {
        expect(typed(concept.prompt), concept.id).not.toContain(typed(name));
      }
    }
  });

  it("places each Concept on a part its diagram has", () => {
    for (const { id, place } of concepts) {
      if (place === undefined) continue;
      expect(diagramPart(place.diagram, place.part), id).toBeDefined();
    }
  });
});

it("gives every Concept of the Système solaire, the Corps humain, La Terre and Le vivant names no other Concept of its Course has", () => {
  for (const [title, course] of Object.entries(courses)) {
    if (title === "Savants et découvertes") continue;
    const names = course.lessons.flatMap((lesson) =>
      lesson.concepts.flatMap((concept) => concept.names.map(typed)),
    );
    expect(unique(names), title).toBe(true);
  }
});

it("has each scientist make one discovery, in date order within each Lesson", () => {
  const all = scientists.lessons.flatMap((lesson) => lesson.discoveries);
  expect(unique(all.flatMap((d) => [d.scientist, ...d.scientistAlternativeNames].map(typed)))).toBe(
    true,
  );
  for (const lesson of scientists.lessons) {
    const years = lesson.discoveries.map((discovery) => discovery.year);
    expect(years, lesson.id).toEqual(years.toSorted((a, b) => a - b));
  }
});

it("draws every diagram with parts of unique IDs and labels", () => {
  for (const diagram of Object.values(diagrams)) {
    expect(diagram.parts.length, diagram.id).toBeGreaterThan(1);
    expect(unique(diagram.parts.map((part) => part.id)), diagram.id).toBe(true);
    expect(unique(diagram.parts.map((part) => part.label)), diagram.id).toBe(true);
  }
});
