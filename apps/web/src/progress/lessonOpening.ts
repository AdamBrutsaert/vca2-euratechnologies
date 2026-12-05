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
const fillDuration = 600;
const edgeDuration = 500;
const unlockDuration = 600;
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

/** What a Lesson does in the opening, and when: fills with gold, or has its lock broken. */
export interface LessonBeat {
  readonly kind: "fill" | "unlock";
  readonly at: number;
}

/** The key of the edge from a Prerequisite to the Lesson it opens. */
export const edgeKey = (from: string, to: string) => `${from}>${to}`;

/**
 * Where each Lesson and edge of the Course page stands in the opening of
 * `opening`: none when there is nothing to play.
 */
export const lessonOpeningBeats = (
  lessons: ReadonlyArray<LessonNode>,
  opening: LessonOpening | null,
) => {
  const sequence = opening === null ? null : lessonOpeningSequence(lessons, opening);
  const filledAt = new Map(sequence?.fills.map(({ lessonId, at }) => [lessonId, at]));
  const unlockedAt = new Map(sequence?.unlocks.map(({ lessonId, at }) => [lessonId, at]));
  const litAt = new Map(sequence?.edges.map(({ from, to, at }) => [edgeKey(from, to), at]));
  return {
    lesson: (lessonId: string): LessonBeat | undefined => {
      const fill = filledAt.get(lessonId);
      if (fill !== undefined) return { kind: "fill", at: fill };
      const unlock = unlockedAt.get(lessonId);
      return unlock === undefined ? undefined : { kind: "unlock", at: unlock };
    },
    edge: (from: string, to: string): number | undefined => litAt.get(edgeKey(from, to)),
  };
};

/** The style that starts a beat of the opening on time; none outside the opening. */
export const openingAt = (at: number | undefined) => ({
  "--opening-at": at !== undefined && `${at}ms`,
});

/** The Lesson just opened that the Course page brings into view, if any. */
export const openedLessonIn = (node: ParentNode) => node.querySelector("[data-opening='unlock']");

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
      const opened = openedLessonIn(node);
      if (opened !== null) yield* scrollIntoView(opened);
      return Component.noop;
    }),
);
