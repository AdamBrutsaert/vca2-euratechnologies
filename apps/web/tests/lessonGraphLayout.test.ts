import { expect, test } from "vite-plus/test";
import { layOutLessonGraph, type LessonNode } from "../src/progress/lessonGraphLayout.ts";

const lesson = (lessonId: string, ...prerequisites: Array<string>): LessonNode => ({
  lessonId,
  prerequisites,
});

const placeOf = (nodes: ReadonlyArray<LessonNode>) =>
  Object.fromEntries(
    layOutLessonGraph(nodes).lessons.map(({ lessonId, column, row }) => [lessonId, [column, row]]),
  );

test("a Lesson sits a row below its deepest Prerequisite, centered over the Lessons it opens", () => {
  expect(
    placeOf([
      lesson("west"),
      lesson("south", "west"),
      lesson("north", "west"),
      lesson("east", "north"),
      lesson("balkans", "south", "east"),
    ]),
  ).toEqual({
    west: [0.5, 0],
    south: [0, 1],
    north: [1, 1],
    east: [1, 2],
    balkans: [1, 3],
  });
});

test("graphs that share no Prerequisite sit side by side in Course order, with a gap", () => {
  const layout = layOutLessonGraph([
    lesson("europe"),
    lesson("africa"),
    lesson("balkans", "europe"),
    lesson("nordics", "europe"),
  ]);
  expect(layout.lessons).toEqual([
    { lessonId: "europe", column: 0.5, row: 0 },
    { lessonId: "africa", column: 2.5, row: 0 },
    { lessonId: "balkans", column: 0, row: 1 },
    { lessonId: "nordics", column: 1, row: 1 },
  ]);
  expect(layout.columns).toBe(3.5);
  expect(layout.rows).toBe(2);
});

test("every Prerequisite is drawn as a line, even the ones a Lesson doesn't hang from", () => {
  expect(layOutLessonGraph([lesson("a"), lesson("b"), lesson("c", "a", "b")]).edges).toEqual([
    { from: "a", to: "c" },
    { from: "b", to: "c" },
  ]);
});
