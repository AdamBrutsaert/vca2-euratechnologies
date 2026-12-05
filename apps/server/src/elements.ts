import {
  type Element,
  type ElementFamily,
  type Elements,
  elements,
  familyNames,
} from "@vca2/course/elements";
import { chemistryTag, sciencesTag } from "@vca2/course/look";
import type { Course, CourseShape, ExerciseTemplate } from "./Course.ts";

/**
 * The Science adapter: each chemical element is one Concept, asked by its
 * symbol, its name, its family and its place in the periodic table, and
 * described by its Description.
 */

const conceptId = (element: Element): string => `element/${element.symbol}`;

/** How an Introduction announces an element of each family. */
const headings: Readonly<Record<ElementFamily, string>> = {
  alkaliMetal: "Nouveau métal alcalin",
  alkalineEarthMetal: "Nouveau métal alcalino-terreux",
  transitionMetal: "Nouveau métal de transition",
  postTransitionMetal: "Nouveau métal pauvre",
  metalloid: "Nouveau métalloïde",
  nonmetal: "Nouveau non-métal",
  halogen: "Nouvel halogène",
  nobleGas: "Nouveau gaz noble",
  lanthanide: "Nouveau lanthanide",
  actinide: "Nouvel actinide",
};

const symbol = (element: Element) => ({ _tag: "Text", text: element.symbol }) as const;
const name = (element: Element) => ({ _tag: "Text", text: element.name }) as const;
const family = (element: Element) => ({ _tag: "Text", text: familyNames[element.family] }) as const;
const cell = (element: Element) => ({ _tag: "PeriodicTable", number: element.number }) as const;

const exerciseTemplates = (element: Element): ReadonlyArray<ExerciseTemplate> => [
  {
    game: "MultipleChoice",
    key: "symbol-to-name",
    instruction: "Quel élément a ce symbole ?",
    prompt: symbol(element),
    answer: name(element),
  },
  {
    game: "MultipleChoice",
    key: "name-to-symbol",
    instruction: "Quel est le symbole de cet élément ?",
    prompt: name(element),
    answer: symbol(element),
  },
  {
    game: "MultipleChoice",
    key: "name-to-family",
    instruction: "À quelle famille appartient cet élément ?",
    prompt: name(element),
    answer: family(element),
  },
  {
    game: "MatchPairs",
    key: "symbol-pairs",
    instruction: "Associe chaque symbole à son élément",
    prompt: symbol(element),
    answer: name(element),
  },
  {
    game: "TypeAnswer",
    key: "symbol-to-typed-name",
    instruction: "Quel élément a ce symbole ?",
    prompt: symbol(element),
    answer: name(element),
    accepted: [element.name, ...element.alternativeNames],
  },
  {
    game: "TypeAnswer",
    key: "name-to-typed-symbol",
    instruction: "Quel est le symbole de cet élément ?",
    prompt: name(element),
    answer: symbol(element),
    accepted: [element.symbol],
  },
  {
    game: "PlaceInPeriodicTable",
    key: "name-to-cell",
    instruction: "Où se trouve cet élément dans le tableau périodique ?",
    prompt: name(element),
    answer: cell(element),
  },
];

export const elementsCourse = (content: Elements): CourseShape => {
  const byId = new Map<string, Element>();
  const lessons = content.lessons.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    prerequisites: lesson.prerequisites ?? [],
    conceptIds: lesson.elements.map((element) => {
      const id = conceptId(element);
      byId.set(id, element);
      return id;
    }),
  }));
  const elementOf = (id: string) => {
    const element = byId.get(id);
    if (element === undefined) throw new Error(`Unknown Concept ${id}`);
    return element;
  };

  return {
    lessons,
    name: (id) => {
      const element = elementOf(id);
      return `${element.name} (${element.symbol})`;
    },
    // Each element is about itself.
    about: (id) => elementOf(id).symbol,
    introduction: (id) => {
      const element = elementOf(id);
      return {
        conceptId: id,
        heading: headings[element.family],
        fact: symbol(element),
        subject: name(element),
        context: cell(element),
        description: element.description,
      };
    },
    exerciseTemplates: (id) => exerciseTemplates(elementOf(id)),
  };
};

/** The real Science Course. */
export const elementsInCatalogue: Course = {
  id: "elements",
  title: "Éléments chimiques",
  look: { icon: "flask", tags: [sciencesTag, chemistryTag] },
  ...elementsCourse(elements),
};
