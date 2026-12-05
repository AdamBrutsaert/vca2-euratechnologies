import { sciencesTag, spaceTag } from "@vca2/course/look";
import {
  type BodyKind,
  bodyKindNames,
  type CelestialBody,
  type SolarSystem,
  solarSystem,
} from "@vca2/course/solarSystem";
import type { Course, CourseShape, ExerciseTemplate } from "./Course.ts";
import { indexLessons } from "./indexLessons.ts";

/**
 * The Système solaire adapter: each body, from the Sun to a comet, is one
 * Concept, asked by its clue, its kind and its place in the solar system
 * (for a moon, the planet it goes around).
 */

const conceptId = (body: CelestialBody): string => `space/${body.id}`;

/** How an Introduction announces a body of each kind. */
const headings: Readonly<Record<BodyKind, string>> = {
  star: "Nouvelle étoile",
  rockyPlanet: "Nouvelle planète",
  gasGiant: "Nouvelle planète",
  iceGiant: "Nouvelle planète",
  dwarfPlanet: "Nouvelle planète naine",
  moon: "Nouvelle lune",
  asteroid: "Nouvel astéroïde",
  comet: "Nouvelle comète",
  belt: "Nouvelle ceinture",
};

const text = (value: string) => ({ _tag: "Text", text: value }) as const;
const onDiagram = (part: string) => ({ _tag: "Diagram", diagram: "solar-system", part }) as const;

const exerciseTemplates = (body: CelestialBody): ReadonlyArray<ExerciseTemplate> => [
  {
    game: "MultipleChoice",
    key: "clue-to-name",
    instruction: "Quel astre est-ce ?",
    prompt: text(body.clue),
    answer: text(body.name),
  },
  {
    game: "MultipleChoice",
    key: "name-to-kind",
    instruction: "Quel type d’astre est-ce ?",
    prompt: text(body.name),
    answer: text(bodyKindNames[body.kind]),
  },
  {
    game: "MatchPairs",
    key: "clue-pairs",
    instruction: "Associe chaque indice à son astre",
    prompt: text(body.clue),
    answer: text(body.name),
  },
  {
    game: "TypeAnswer",
    key: "clue-to-typed-name",
    instruction: "Quel astre est-ce ?",
    prompt: text(body.clue),
    answer: text(body.name),
    accepted: [body.name, ...body.alternativeNames],
  },
  ...(body.part === undefined
    ? []
    : [
        {
          game: "PlaceOnDiagram",
          key: "on-diagram",
          instruction:
            body.kind === "moon"
              ? "Autour de quelle planète tourne cette lune ?"
              : "Où se trouve cet astre dans le système solaire ?",
          prompt: text(body.name),
          answer: onDiagram(body.part),
        } as const,
      ]),
];

export const solarSystemCourse = (content: SolarSystem): CourseShape => {
  const { lessons, conceptOf } = indexLessons(
    content.lessons.map((lesson) => ({ ...lesson, concepts: lesson.bodies })),
    conceptId,
  );
  return {
    lessons,
    name: (id) => conceptOf(id).name,
    // Each body is about itself.
    about: (id) => id,
    introduction: (id) => {
      const body = conceptOf(id);
      return {
        conceptId: id,
        heading: headings[body.kind],
        fact: text(body.clue),
        subject: text(body.name),
        ...(body.part === undefined ? {} : { context: onDiagram(body.part) }),
        description: body.description,
      };
    },
    exerciseTemplates: (id) => exerciseTemplates(conceptOf(id)),
  };
};

/** The real Système solaire Course. */
export const solarSystemInCatalogue: Course = {
  id: "solar-system",
  title: "Système solaire",
  look: { icon: "planet", tags: [sciencesTag, spaceTag] },
  ...solarSystemCourse(solarSystem),
};
