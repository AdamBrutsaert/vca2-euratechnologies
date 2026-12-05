import { type BodyPart, bodySystemNames, type HumanBody, humanBody } from "@vca2/course/humanBody";
import { biologyTag, sciencesTag } from "@vca2/course/look";
import type { Course, CourseShape, ExerciseTemplate } from "./Course.ts";
import { indexLessons } from "./indexLessons.ts";

/**
 * The Corps humain adapter: each organ or bone is one Concept, asked by its
 * role, its system and its place on a diagram of the body.
 */

const conceptId = (part: BodyPart): string => `body/${part.id}`;

const text = (value: string) => ({ _tag: "Text", text: value }) as const;
const onDiagram = ({ diagram, part }: NonNullable<BodyPart["place"]>) =>
  ({ _tag: "Diagram", diagram, part }) as const;

const exerciseTemplates = (part: BodyPart): ReadonlyArray<ExerciseTemplate> => [
  {
    game: "MultipleChoice",
    key: "role-to-name",
    instruction: "Quelle partie du corps a ce rôle ?",
    prompt: text(part.role),
    answer: text(part.name),
  },
  {
    game: "MultipleChoice",
    key: "name-to-system",
    instruction: "À quel ensemble du corps appartient cette partie ?",
    prompt: text(part.name),
    answer: text(bodySystemNames[part.system]),
  },
  {
    game: "MatchPairs",
    key: "role-pairs",
    instruction: "Associe chaque rôle à sa partie du corps",
    prompt: text(part.role),
    answer: text(part.name),
  },
  {
    game: "TypeAnswer",
    key: "role-to-typed-name",
    instruction: "Quelle partie du corps a ce rôle ?",
    prompt: text(part.role),
    answer: text(part.name),
    accepted: [part.name, ...part.alternativeNames],
  },
  ...(part.place === undefined
    ? []
    : [
        {
          game: "PlaceOnDiagram",
          key: "on-diagram",
          instruction:
            part.place.diagram === "skeleton"
              ? "Où se trouve cet os ?"
              : "Où se trouve cet organe ?",
          prompt: text(part.name),
          answer: onDiagram(part.place),
        } as const,
      ]),
];

export const humanBodyCourse = (content: HumanBody): CourseShape => {
  const { lessons, conceptOf } = indexLessons(
    content.lessons.map((lesson) => ({ ...lesson, concepts: lesson.parts })),
    conceptId,
  );
  return {
    lessons,
    name: (id) => conceptOf(id).name,
    // Each part is about itself.
    about: (id) => id,
    introduction: (id) => {
      const part = conceptOf(id);
      return {
        conceptId: id,
        heading: part.system === "skeleton" ? "Nouvel os" : "Nouvel organe",
        fact: text(part.role),
        subject: text(part.name),
        ...(part.place === undefined ? {} : { context: onDiagram(part.place) }),
        description: part.description,
      };
    },
    exerciseTemplates: (id) => exerciseTemplates(conceptOf(id)),
  };
};

/** The real Corps humain Course. */
export const humanBodyInCatalogue: Course = {
  id: "human-body",
  title: "Corps humain",
  look: { icon: "heart", tags: [sciencesTag, biologyTag] },
  ...humanBodyCourse(humanBody),
};
