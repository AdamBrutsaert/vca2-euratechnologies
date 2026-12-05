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

/**
 * One way of asking about a Concept. Concepts whose questions share a `key`
 * ask the same thing, so their answers can be each other's wrong options.
 */
export interface Question {
  readonly game: Game["_tag"];
  readonly key: string;
  /** The instruction shown to the Learner. */
  readonly text: string;
  readonly prompt: Face;
  readonly answer: Face;
  /** For Games where the Learner types: every name accepted, including the answer's. */
  readonly accepted?: ReadonlyArray<string>;
}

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
  /** Every Question the Concept can be asked through, for any Game. */
  readonly questions: (conceptId: string) => ReadonlyArray<Question>;
}

export class Course extends Context.Service<Course, CourseShape>()("server/Course") {
  /** A Flags & capitals Course built from `content`. */
  static readonly layer = (content: FlagsAndCapitals) =>
    Layer.succeed(Course, flagsAndCapitalsCourse(content));

  /** The real Flags & capitals Course. */
  static readonly layerFlagsAndCapitals = Course.layer(flagsAndCapitals);
}
