import type { Face, Game, Introduction } from "@vca2/contracts";
import { type FlagsAndCapitals, flagsAndCapitals } from "@vca2/course";
import { Context, Layer } from "effect";
import { flagsAndCapitalsCourse } from "./flagsAndCapitals.ts";

/** A Lesson as the Session engine sees it: Concept IDs in Course order. */
export interface CourseLesson {
  readonly id: string;
  readonly title: string;
  readonly conceptIds: ReadonlyArray<string>;
}

interface TemplateBase<G extends Game["_tag"]> {
  readonly game: G;
  /**
   * Concepts whose templates share a key ask the same thing, so their answers
   * can be each other's wrong options, or be paired in one match pairs.
   */
  readonly key: string;
  /** What the Learner is asked to do, e.g. "À quel pays appartient ce drapeau ?". */
  readonly instruction: string;
  readonly prompt: Face;
  /**
   * Every answer that is right for the prompt, the answer's included, when
   * there are several, such as each official language of a country. None of
   * them is offered as a wrong option, and two Concepts whose right answers
   * overlap are never paired in one match pairs.
   */
  readonly rightAnswers?: ReadonlyArray<Face>;
}

type TextFace = Extract<Face, { readonly _tag: "Text" }>;
type MapFace = Extract<Face, { readonly _tag: "Map" }>;
type LanguagesFace = Extract<Face, { readonly _tag: "Languages" }>;

/**
 * One way an Exercise can ask about a Concept: in which Game, and from which
 * prompt to which answer. The Session builder fills in the rest, such as the
 * wrong options. A Concept may have several templates with the same key,
 * variants of one Exercise, such as one per official language: the key is
 * picked first, then one of its variants.
 */
export type ExerciseTemplate =
  | (TemplateBase<"MultipleChoice"> & { readonly answer: Face })
  | (TemplateBase<"MatchPairs"> & { readonly answer: Face })
  | (TemplateBase<"TypeAnswer"> & {
      readonly answer: TextFace | LanguagesFace;
      /** Every name the Learner may type; the first is the spelling given as the solution. */
      readonly accepted: readonly [string, ...Array<string>];
    })
  | (TemplateBase<"PickOnMap"> & { readonly answer: MapFace });

/**
 * What the Session engine knows about a Course. Everything specific to a
 * subject, such as how a flag is shown, lives behind it in an adapter.
 */
export interface CourseShape {
  /** In Course order. */
  readonly lessons: ReadonlyArray<CourseLesson>;
  /** The Concept as the Learner reads it, e.g. "France (drapeau)". */
  readonly name: (conceptId: string) => string;
  /**
   * What the Concept is about, e.g. its country. Once one Concept of a
   * subject is introduced, the subject counts as seen when choosing wrong options.
   */
  readonly subject: (conceptId: string) => string;
  readonly introduction: (conceptId: string) => Introduction;
  /** Every way an Exercise can ask about the Concept, for any Game. */
  readonly exerciseTemplates: (conceptId: string) => ReadonlyArray<ExerciseTemplate>;
}

export class Course extends Context.Service<Course, CourseShape>()("server/Course") {
  /** A Flags & capitals Course built from `content`. */
  static readonly layer = (content: FlagsAndCapitals) =>
    Layer.succeed(Course, flagsAndCapitalsCourse(content));

  /** The real Flags & capitals Course. */
  static readonly layerFlagsAndCapitals = Course.layer(flagsAndCapitals);
}
