import { geographyTag, sciencesTag } from "@vca2/course/look";
import {
  type EarthCategory,
  earthCategoryNames,
  type EarthTerm,
  type PlanetEarth,
  planetEarth,
} from "@vca2/course/planetEarth";
import type { Course, CourseShape, ExerciseTemplate } from "./Course.ts";
import { indexLessons } from "./indexLessons.ts";

/**
 * The La Terre adapter: each term, from a layer of the Earth to a rock, is
 * one Concept, asked by its definition, its category and, for a layer, its
 * place on a diagram.
 */

const conceptId = (term: EarthTerm): string => `earth/${term.id}`;

/** How an Introduction announces a term of each category. */
const headings: Readonly<Record<EarthCategory, string>> = {
  innerLayer: "Nouvelle couche de la Terre",
  atmosphereLayer: "Nouvelle couche de l’atmosphère",
  geology: "Nouvelle term de géologie",
  igneousRock: "Nouvelle roche",
  sedimentaryRock: "Nouvelle roche",
  metamorphicRock: "Nouvelle roche",
  waterCycle: "Nouvelle étape du cycle de l’eau",
};

const text = (value: string) => ({ _tag: "Text", text: value }) as const;
const onDiagram = ({ diagram, part }: NonNullable<EarthTerm["place"]>) =>
  ({ _tag: "Diagram", diagram, part }) as const;

const exerciseTemplates = (term: EarthTerm): ReadonlyArray<ExerciseTemplate> => [
  {
    game: "MultipleChoice",
    key: "definition-to-name",
    instruction: "De quoi s’agit-il ?",
    prompt: text(term.definition),
    answer: text(term.name),
  },
  {
    game: "MultipleChoice",
    key: "name-to-category",
    instruction: "Dans quelle catégorie le ranger ?",
    prompt: text(term.name),
    answer: text(earthCategoryNames[term.category]),
  },
  {
    game: "MatchPairs",
    key: "definition-pairs",
    instruction: "Associe chaque définition à son nom",
    prompt: text(term.definition),
    answer: text(term.name),
  },
  {
    game: "TypeAnswer",
    key: "definition-to-typed-name",
    instruction: "De quoi s’agit-il ?",
    prompt: text(term.definition),
    answer: text(term.name),
    accepted: [term.name, ...term.alternativeNames],
  },
  ...(term.place === undefined
    ? []
    : [
        {
          game: "PlaceOnDiagram",
          key: "on-diagram",
          instruction: "Où se trouve cette couche ?",
          prompt: text(term.name),
          answer: onDiagram(term.place),
        } as const,
      ]),
];

export const planetEarthCourse = (content: PlanetEarth): CourseShape => {
  const { lessons, conceptOf } = indexLessons(
    content.lessons.map((lesson) => ({ ...lesson, concepts: lesson.terms })),
    conceptId,
  );
  return {
    lessons,
    name: (id) => conceptOf(id).name,
    // Each term is about itself.
    about: (id) => id,
    introduction: (id) => {
      const term = conceptOf(id);
      return {
        conceptId: id,
        heading: headings[term.category],
        fact: text(term.definition),
        subject: text(term.name),
        ...(term.place === undefined ? {} : { context: onDiagram(term.place) }),
        description: term.description,
      };
    },
    exerciseTemplates: (id) => exerciseTemplates(conceptOf(id)),
  };
};

/** The real La Terre Course. */
export const planetEarthInCatalogue: Course = {
  id: "planet-earth",
  title: "La Terre",
  look: { icon: "mountain", tags: [sciencesTag, geographyTag] },
  ...planetEarthCourse(planetEarth),
};
