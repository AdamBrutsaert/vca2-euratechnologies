import { expect, test } from "vite-plus/test";
import type { LessonNode } from "../src/progress/lessonGraphLayout.ts";
import { lessonOpeningSequence } from "../src/progress/lessonOpening.ts";

const lesson = (lessonId: string, ...prerequisites: Array<string>): LessonNode => ({
  lessonId,
  prerequisites,
});

test("the Lessons Completed fill with gold, then each Lesson opened has its edges lit and its lock broken, in Course order", () => {
  expect(
    lessonOpeningSequence(
      [
        lesson("west"),
        lesson("east"),
        lesson("south", "west"),
        lesson("north", "west", "east"),
        lesson("balkans", "south"),
      ],
      { completed: ["west"], opened: ["south", "north"] },
    ),
  ).toEqual({
    fills: [{ lessonId: "west", at: 0 }],
    edges: [
      { from: "west", to: "south", at: 600 },
      { from: "west", to: "north", at: 800 },
      { from: "east", to: "north", at: 800 },
    ],
    unlocks: [
      { lessonId: "south", at: 1100 },
      { lessonId: "north", at: 1300 },
    ],
    end: 1900,
  });
});
