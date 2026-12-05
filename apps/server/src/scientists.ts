import { datesTag, historyTag, sciencesTag } from "@vca2/course/look";
import {
  type Discovery,
  discoveryYearLabel,
  type Scientists,
  scientists,
} from "@vca2/course/scientists";
import type { Course, CourseShape, ExerciseTemplate } from "./Course.ts";
import { indexLessons } from "./indexLessons.ts";

/**
 * The Savants et découvertes adapter: each discovery is one Concept, asked
 * by the scientist who made it, the other way round, and its place on a
 * timeline.
 */

const conceptId = (discovery: Discovery): string => `discovery/${discovery.id}`;

const text = (value: string) => ({ _tag: "Text", text: value }) as const;

const exerciseTemplates = (discovery: Discovery): ReadonlyArray<ExerciseTemplate> => [
  {
    game: "MultipleChoice",
    key: "discovery-to-scientist",
    instruction: "Qui a fait cette découverte ?",
    prompt: text(discovery.name),
    answer: text(discovery.scientist),
  },
  {
    game: "MultipleChoice",
    key: "scientist-to-discovery",
    instruction: "Quelle découverte doit-on à ce savant ?",
    prompt: text(discovery.scientist),
    answer: text(discovery.name),
  },
  {
    game: "MatchPairs",
    key: "scientist-pairs",
    instruction: "Associe chaque découverte à son savant",
    prompt: text(discovery.name),
    answer: text(discovery.scientist),
  },
  {
    game: "TypeAnswer",
    key: "discovery-to-typed-scientist",
    instruction: "Qui a fait cette découverte ?",
    prompt: text(discovery.name),
    answer: text(discovery.scientist),
    accepted: [discovery.scientist, ...discovery.scientistAlternativeNames],
  },
  {
    game: "PlaceOnTimeline",
    key: "on-timeline",
    instruction: "Place cette découverte sur la frise chronologique",
    prompt: text(discovery.name),
    answer: text(discoveryYearLabel(discovery)),
    years: { from: discovery.year, to: discovery.year },
  },
];

export const scientistsCourse = (content: Scientists): CourseShape => {
  const { lessons, conceptOf } = indexLessons(
    content.lessons.map((lesson) => ({ ...lesson, concepts: lesson.discoveries })),
    conceptId,
  );
  return {
    lessons,
    name: (id) => conceptOf(id).name,
    // Each discovery is about itself.
    about: (id) => id,
    introduction: (id) => {
      const discovery = conceptOf(id);
      return {
        conceptId: id,
        heading: "Nouvelle découverte",
        fact: text(`${discovery.scientist}, ${discoveryYearLabel(discovery)}`),
        subject: text(discovery.name),
        description: discovery.description,
      };
    },
    exerciseTemplates: (id) => exerciseTemplates(conceptOf(id)),
  };
};

/** The real Savants et découvertes Course. */
export const scientistsInCatalogue: Course = {
  id: "scientists",
  title: "Savants et découvertes",
  look: { icon: "bulb", tags: [sciencesTag, historyTag, datesTag] },
  ...scientistsCourse(scientists),
};
