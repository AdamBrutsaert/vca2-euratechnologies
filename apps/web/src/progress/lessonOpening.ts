import { Component, Mount } from "@effect/ui";
import { Effect, Schema } from "effect";
import type { LessonNode } from "./lessonGraphLayout.ts";

/**
 * The Lessons a Session just changed: the ones it Completed and the ones it
 * opened. The Course page plays them once, then forgets them.
 */
export const LessonOpening = Schema.Struct({
  completed: Schema.Array(Schema.String),
  opened: Schema.Array(Schema.String),
});
export type LessonOpening = typeof LessonOpening.Type;

/** When each beat of the opening starts, in milliseconds from the start. */
export interface LessonOpeningSequence {
  readonly fills: ReadonlyArray<{ readonly lessonId: string; readonly at: number }>;
  readonly edges: ReadonlyArray<{
    readonly from: string;
    readonly to: string;
    readonly at: number;
  }>;
  readonly unlocks: ReadonlyArray<{ readonly lessonId: string; readonly at: number }>;
  /** When the last lock has finished breaking. */
  readonly end: number;
}

// The stylesheet's opening animations last as long.
export const fillDuration = 600;
export const edgeDuration = 500;
export const unlockDuration = 600;
const stagger = 200;

/**
 * The order the Course page plays a Session's changes in: each Lesson
 * Completed fills with gold, then, one Lesson opened after another, the edges
 * from its Prerequisites light up and its lock breaks. Lessons go in Course order.
 */
export const lessonOpeningSequence = (
  lessons: ReadonlyArray<LessonNode>,
  opening: LessonOpening,
): LessonOpeningSequence => {
  const inCourse = (ids: ReadonlyArray<string>) =>
    lessons.filter((lesson) => ids.includes(lesson.lessonId));
  const fills = inCourse(opening.completed).map(({ lessonId }, index) => ({
    lessonId,
    at: index * stagger,
  }));
  const edgesStart = fills.length === 0 ? 0 : fills[fills.length - 1]!.at + fillDuration;
  const opened = inCourse(opening.opened).map((lesson, index) => ({
    lesson,
    at: edgesStart + index * stagger,
  }));
  const edges = opened.flatMap(({ lesson, at }) =>
    lesson.prerequisites.map((from) => ({ from, to: lesson.lessonId, at })),
  );
  const unlocks = opened.map(({ lesson, at }) => ({
    lessonId: lesson.lessonId,
    at: at + edgeDuration,
  }));
  const last = unlocks[unlocks.length - 1];
  return {
    fills,
    edges,
    unlocks,
    end: last === undefined ? edgesStart : last.at + unlockDuration,
  };
};

/**
 * Scrolls a Lesson just opened into the middle of the window, once the screen
 * has settled: its title takes focus first, which scrolls to the top.
 */
export const scrollIntoView = (element: Element) =>
  Effect.sleep("100 millis").pipe(
    Effect.andThen(
      Effect.sync(() =>
        element.scrollIntoView({
          block: "center",
          inline: "nearest",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        }),
      ),
    ),
  );

/** In the list of Lessons, scrolls the first one just opened into view, once. */
export const ScrollOpenedLessonIntoView = Mount.make(
  "ScrollOpenedLessonIntoView",
  {},
  (node: HTMLElement) =>
    Effect.gen(function* () {
      const opened = node.querySelector("[data-opening='unlock']");
      if (opened !== null) yield* scrollIntoView(opened);
      return Component.noop;
    }),
);
