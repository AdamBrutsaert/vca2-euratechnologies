import { CourseNotFound, type Face, type Game, type Introduction } from "@vca2/contracts";
import { flagsAndCapitals } from "@vca2/course";
import { Context, Effect, Layer } from "effect";
import { elementsInCatalogue } from "./elements.ts";
import { flagsAndCapitalsCourse } from "./flagsAndCapitals.ts";
import { historyInCatalogue } from "./history.ts";

/** A Lesson as the Session engine sees it: Concept IDs in Course order. */
export interface CourseLesson {
  readonly id: string;
  readonly title: string;
  /** The Lesson IDs of its Prerequisites, Lessons of the same Course; none means open from the start. */
  readonly prerequisites: ReadonlyArray<string>;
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
type PeriodicTableFace = Extract<Face, { readonly _tag: "PeriodicTable" }>;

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
      /** No typo is forgiven, as in a date, where one digit off is another answer. */
      readonly exact?: boolean;
    })
  | (TemplateBase<"PickOnMap"> & { readonly answer: MapFace })
  | (TemplateBase<"PlaceOnTimeline"> & {
      /** The date, shown beside the prompt when it is on another Exercise's timeline. */
      readonly answer: Face;
      /**
       * When it happened, to place it among the other Concepts of the same
       * key. Two Concepts whose years overlap are never on one timeline.
       */
      readonly years: Years;
    })
  | (TemplateBase<"PlaceInPeriodicTable"> & { readonly answer: PeriodicTableFace });

/** A stretch of years, both included, such as a single year or a whole century. Negative is before Christ. */
export interface Years {
  readonly from: number;
  readonly to: number;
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
  /** Every way an Exercise can ask about the Concept, for any Game. */
  readonly exerciseTemplates: (conceptId: string) => ReadonlyArray<ExerciseTemplate>;
}

/**
 * A Course of the catalogue: what the Session engine knows about it, plus how
 * the Course list shows it.
 */
export interface Course extends CourseShape {
  /** Stable: stored with live Sessions and sent by the web app, e.g. "flags-and-capitals". */
  readonly id: string;
  /** As the Learner reads it, e.g. "Drapeaux et capitales". */
  readonly title: string;
}

/** The real Flags & capitals Course. */
export const flagsAndCapitalsInCatalogue: Course = {
  id: "flags-and-capitals",
  title: "Drapeaux et capitales",
  ...flagsAndCapitalsCourse(flagsAndCapitals),
};

/**
 * Why a Course's Prerequisites would keep a Lesson Locked forever: one names
 * a Lesson the Course doesn't have, or some form a cycle, a Lesson needing
 * itself included. Undefined when there is no such problem.
 */
const prerequisitesProblem = (course: Course): string | undefined => {
  const byId = new Map(course.lessons.map((lesson) => [lesson.id, lesson]));
  for (const lesson of course.lessons) {
    const unknown = lesson.prerequisites.find((id) => !byId.has(id));
    if (unknown !== undefined) {
      return `Lesson ${lesson.id} of Course ${course.id} needs unknown Lesson ${unknown}`;
    }
  }
  // Depth-first: a Lesson met again while its own Prerequisites are being visited closes a cycle.
  const visiting = new Set<string>();
  const done = new Set<string>();
  const cycleThrough = (lessonId: string): string | undefined => {
    if (done.has(lessonId)) return undefined;
    if (visiting.has(lessonId)) return lessonId;
    visiting.add(lessonId);
    for (const id of byId.get(lessonId)!.prerequisites) {
      const found = cycleThrough(id);
      if (found !== undefined) return found;
    }
    visiting.delete(lessonId);
    done.add(lessonId);
    return undefined;
  };
  for (const lesson of course.lessons) {
    const found = cycleThrough(lesson.id);
    if (found !== undefined) {
      return `The Prerequisites of Course ${course.id} form a cycle through Lesson ${found}`;
    }
  }
  return undefined;
};

/**
 * Fails, as a defect, unless Course IDs are unique, Concept IDs are unique
 * across Courses (progress is stored per Concept ID, whatever its Course), and
 * every Course's Prerequisites name its own Lessons without forming a cycle.
 */
const checkCatalogue = (courses: ReadonlyArray<Course>) =>
  Effect.gen(function* () {
    const courseIds = new Set<string>();
    const conceptIds = new Map<string, string>();
    for (const course of courses) {
      if (courseIds.has(course.id)) return yield* Effect.die(`Two Courses have ID ${course.id}`);
      courseIds.add(course.id);
      const problem = prerequisitesProblem(course);
      if (problem !== undefined) return yield* Effect.die(problem);
      for (const conceptId of course.lessons.flatMap((lesson) => lesson.conceptIds)) {
        const other = conceptIds.get(conceptId);
        if (other !== undefined && other !== course.id) {
          return yield* Effect.die(`Concept ${conceptId} is in Courses ${other} and ${course.id}`);
        }
        conceptIds.set(conceptId, course.id);
      }
    }
  });

/** Every Course the app teaches, each identified by its Course ID. */
export class Courses extends Context.Service<
  Courses,
  {
    /** In the order the home page shows them. */
    readonly list: ReadonlyArray<Course>;
    readonly get: (courseId: string) => Effect.Effect<Course, CourseNotFound>;
  }
>()("server/Courses") {
  /** A catalogue of exactly `courses`, in that order. */
  static readonly layer = (courses: ReadonlyArray<Course>) =>
    Layer.effect(
      Courses,
      Effect.gen(function* () {
        yield* checkCatalogue(courses);
        const byId = new Map(courses.map((course) => [course.id, course]));
        return Courses.of({
          list: courses,
          get: (courseId) => {
            const course = byId.get(courseId);
            return course === undefined
              ? Effect.fail(new CourseNotFound({ courseId }))
              : Effect.succeed(course);
          },
        });
      }),
    );

  /** The app's real Courses. */
  static readonly layerLive = Courses.layer([
    flagsAndCapitalsInCatalogue,
    elementsInCatalogue,
    historyInCatalogue,
  ]);
}
