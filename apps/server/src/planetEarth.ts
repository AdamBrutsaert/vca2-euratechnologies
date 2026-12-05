import { sciencesSubject } from "@vca2/course/look";
import {
  type EarthCategory,
  earthCategoryNames,
  type EarthNotion,
  type PlanetEarth,
  planetEarth,
} from "@vca2/course/planetEarth";
import type { Course, CourseShape, ExerciseTemplate } from "./Course.ts";
import { indexLessons } from "./indexLessons.ts";

/**
 * The La Terre adapter: each notion, from a layer of the Earth to a rock, is
 * one Concept, asked by its definition, its category and, for a layer, its
 * place on a diagram.
 */

const conceptId = (notion: EarthNotion): string => `earth/${notion.id}`;

/** How an Introduction announces a notion of each category. */
const headings: Readonly<Record<EarthCategory, string>> = {
  innerLayer: "Nouvelle couche de la Terre",
  atmosphereLayer: "Nouvelle couche de l’atmosphère",
  geology: "Nouvelle notion de géologie",
  igneousRock: "Nouvelle roche",
  sedimentaryRock: "Nouvelle roche",
  metamorphicRock: "Nouvelle roche",
  waterCycle: "Nouvelle étape du cycle de l’eau",
};

const text = (value: string) => ({ _tag: "Text", text: value }) as const;
const onDiagram = ({ diagram, part }: NonNullable<EarthNotion["place"]>) =>
  ({ _tag: "Diagram", diagram, part }) as const;

const exerciseTemplates = (notion: EarthNotion): ReadonlyArray<ExerciseTemplate> => [
  {
    game: "MultipleChoice",
    key: "definition-to-name",
    instruction: "De quoi s’agit-il ?",
    prompt: text(notion.definition),
    answer: text(notion.name),
  },
  {
    game: "MultipleChoice",
    key: "name-to-category",
    instruction: "Dans quelle catégorie le ranger ?",
    prompt: text(notion.name),
    answer: text(earthCategoryNames[notion.category]),
  },
  {
    game: "MatchPairs",
    key: "definition-pairs",
    instruction: "Associe chaque définition à son nom",
    prompt: text(notion.definition),
    answer: text(notion.name),
  },
  {
    game: "TypeAnswer",
    key: "definition-to-typed-name",
    instruction: "De quoi s’agit-il ?",
    prompt: text(notion.definition),
    answer: text(notion.name),
    accepted: [notion.name, ...notion.alternativeNames],
  },
  ...(notion.place === undefined
    ? []
    : [
        {
          game: "PlaceOnDiagram",
          key: "on-diagram",
          instruction: "Où se trouve cette couche ?",
          prompt: text(notion.name),
          answer: onDiagram(notion.place),
        } as const,
      ]),
];

export const planetEarthCourse = (content: PlanetEarth): CourseShape => {
  const { lessons, itemOf } = indexLessons(
    content.lessons.map((lesson) => ({ ...lesson, items: lesson.notions })),
    conceptId,
  );
  return {
    lessons,
    name: (id) => itemOf(id).name,
    // Each notion is about itself.
    about: (id) => id,
    introduction: (id) => {
      const notion = itemOf(id);
      return {
        conceptId: id,
        heading: headings[notion.category],
        fact: text(notion.definition),
        subject: text(notion.name),
        ...(notion.place === undefined ? {} : { context: onDiagram(notion.place) }),
        description: notion.description,
      };
    },
    exerciseTemplates: (id) => exerciseTemplates(itemOf(id)),
  };
};

/** The real La Terre Course. */
export const planetEarthInCatalogue: Course = {
  id: "planet-earth",
  title: "La Terre",
  subject: sciencesSubject,
  ...planetEarthCourse(planetEarth),
};
