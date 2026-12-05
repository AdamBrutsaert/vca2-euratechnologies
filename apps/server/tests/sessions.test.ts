import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { ProgressStore } from "../src/ProgressStore.ts";
import {
  choose,
  conceptOf,
  descriptionOf,
  multipleChoice,
  playSession,
  read,
  rightOptionId,
  runScenario,
  fixtureCourseId,
} from "./harness.ts";

test("a first Session introduces at most 3 Concepts, each right before its first Exercise, over 10 Exercises", async () => {
  const turns = await runScenario((client) => playSession(client, "new-learner"));

  expect(turns).toHaveLength(10);

  const introduced: Array<string> = [];
  for (const [index, { exercise }] of turns.entries()) {
    for (const { conceptId } of exercise.introductions) {
      // Each Introduction comes with the first Exercise about its Concept.
      expect(conceptOf(exercise)).toBe(conceptId);
      expect(turns.slice(0, index).map((turn) => conceptOf(turn.exercise))).not.toContain(
        conceptId,
      );
      introduced.push(conceptId);
    }
    // The Exercise is about a Concept that has had its Introduction by now.
    expect(introduced).toContain(conceptOf(exercise));
  }
  expect(introduced.length).toBeGreaterThan(0);
  expect(introduced.length).toBeLessThanOrEqual(3);
  expect(new Set(introduced).size).toBe(introduced.length);
});

test("giving a Concept its Introduction stores Mastery 0 for that Learner", async () => {
  const { before, after, introduced } = await runScenario((client) =>
    Effect.gen(function* () {
      const store = yield* ProgressStore;
      const before = yield* store.read("new-learner");
      const started = yield* client.sessions.start({
        payload: { learnerId: "new-learner", courseId: fixtureCourseId, lessonId: "west" },
      });
      const after = yield* store.read("new-learner");
      const introduced = started.exercise.introductions.map(({ conceptId }) => conceptId);
      return { before, after, introduced };
    }),
  );

  expect(before).toEqual([]);
  expect(introduced).toHaveLength(1);
  expect(after).toEqual([expect.objectContaining({ conceptId: introduced[0], mastery: 0 })]);
});

test("each Exercise shows 4 different options, exactly one of them correct and already introduced", async () => {
  const known = ["FR/flag", "DE/capital"];
  let pickCorrect = false;
  const turns = await runScenario(
    (client) =>
      playSession(client, "returning-learner", (exercise) => {
        // Alternate between the right option and a wrong one.
        pickCorrect = !pickCorrect;
        return choose(exercise, pickCorrect);
      }),
    { mastery: { "returning-learner": known.map((conceptId) => ({ conceptId, mastery: 1 })) } },
  );

  const introduced = new Set(known);
  for (const [index, { exercise, answered }] of turns.entries()) {
    for (const { conceptId } of exercise.introductions) introduced.add(conceptId);
    const { conceptId } = read(exercise);
    expect(introduced).toContain(conceptId);

    const { options } = multipleChoice(exercise);
    expect(options).toHaveLength(4);
    expect(new Set(options.map((option) => JSON.stringify(option.face))).size).toBe(4);

    const { feedback } = answered;
    // `rightOptionId` checks that exactly one option is right.
    const right = options.find((option) => option.id === rightOptionId(exercise))!;
    expect(feedback.correctAnswer).toEqual(right.face);
    expect(feedback.verdict).toBe(index % 2 === 0 ? "correct" : "wrong");
  }
});

test("a wrong answer's Feedback carries the Description of the Exercise's Concept, not the picked option's; a right answer's carries none", async () => {
  let pickCorrect = false;
  const turns = await runScenario((client) =>
    playSession(client, "new-learner", (exercise) => {
      pickCorrect = !pickCorrect;
      return choose(exercise, pickCorrect);
    }),
  );

  for (const [index, { exercise, answered }] of turns.entries()) {
    const conceptId = conceptOf(exercise);
    expect(answered.feedback.descriptions).toEqual(
      index % 2 === 0 ? [] : [{ conceptId, description: descriptionOf(conceptId) }],
    );
  }
});
