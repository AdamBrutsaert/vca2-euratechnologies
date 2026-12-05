import {
  type Animal,
  animalGroupNames,
  dietNames,
  type LivingWorld,
  livingWorld,
} from "@vca2/course/livingWorld";
import { biologyTag, sciencesTag } from "@vca2/course/look";
import type { Course, CourseShape, ExerciseTemplate } from "./Course.ts";
import { indexLessons } from "./indexLessons.ts";

/**
 * The Le vivant adapter: each animal is one Concept, asked by its clue, its
 * diet and its group, by name or by its branch on the tree of life.
 */

const conceptId = (animal: Animal): string => `animal/${animal.id}`;

const text = (value: string) => ({ _tag: "Text", text: value }) as const;
/** The animal's group on the tree of life, whose parts are the groups. */
const branch = (animal: Animal) =>
  ({ _tag: "Diagram", diagram: "tree-of-life", part: animal.group }) as const;

const exerciseTemplates = (animal: Animal): ReadonlyArray<ExerciseTemplate> => [
  {
    game: "MultipleChoice",
    key: "clue-to-name",
    instruction: "Quel animal est-ce ?",
    prompt: text(animal.clue),
    answer: text(animal.name),
  },
  {
    game: "MultipleChoice",
    key: "name-to-group",
    instruction: "À quel groupe appartient cet animal ?",
    prompt: text(animal.name),
    answer: text(animalGroupNames[animal.group]),
  },
  {
    game: "MultipleChoice",
    key: "name-to-diet",
    instruction: "Que mange cet animal ?",
    prompt: text(animal.name),
    answer: text(dietNames[animal.diet]),
  },
  {
    game: "MatchPairs",
    key: "clue-pairs",
    instruction: "Associe chaque indice à son animal",
    prompt: text(animal.clue),
    answer: text(animal.name),
  },
  {
    game: "TypeAnswer",
    key: "clue-to-typed-name",
    instruction: "Quel animal est-ce ?",
    prompt: text(animal.clue),
    answer: text(animal.name),
    accepted: [animal.name, ...animal.alternativeNames],
  },
  {
    game: "PlaceOnDiagram",
    key: "on-diagram",
    instruction: "Où ranger cet animal dans l’arbre du vivant ?",
    prompt: text(animal.name),
    answer: branch(animal),
  },
];

export const livingWorldCourse = (content: LivingWorld): CourseShape => {
  const { lessons, conceptOf } = indexLessons(
    content.lessons.map((lesson) => ({ ...lesson, concepts: lesson.animals })),
    conceptId,
  );
  return {
    lessons,
    name: (id) => conceptOf(id).name,
    // Each animal is about itself.
    about: (id) => id,
    introduction: (id) => {
      const animal = conceptOf(id);
      return {
        conceptId: id,
        heading: "Nouvel animal",
        fact: text(animal.clue),
        subject: text(animal.name),
        context: branch(animal),
        description: animal.description,
      };
    },
    exerciseTemplates: (id) => exerciseTemplates(conceptOf(id)),
  };
};

/** The real Le vivant Course. */
export const livingWorldInCatalogue: Course = {
  id: "living-world",
  title: "Le vivant",
  look: { icon: "leaf", tags: [sciencesTag, biologyTag] },
  ...livingWorldCourse(livingWorld),
};
