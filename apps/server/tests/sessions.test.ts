import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { ProgressStore } from "../src/ProgressStore.ts";
import { countryName, fixtureNames, flagOf, playSession, runScenario, textOf } from "./harness.ts";

test("a first Session introduces at most 3 Concepts, each right before its first Exercise, over 10 Exercises", async () => {
  const turns = await runScenario((client) => playSession(client, "new-learner"));

  expect(turns).toHaveLength(10);

  const introduced: Array<string> = [];
  for (const { exercise } of turns) {
    for (const introduction of exercise.introductions) introduced.push(flagOf(introduction.fact));
    // The Exercise is about a Concept that has had its Introduction by now.
    expect(introduced).toContain(flagOf(exercise.game.prompt));
  }
  expect(introduced.length).toBeGreaterThan(0);
  expect(introduced.length).toBeLessThanOrEqual(3);
  expect(new Set(introduced).size).toBe(introduced.length);

  // Each Introduction comes with the first Exercise about its Concept.
  for (const [index, { exercise }] of turns.entries()) {
    for (const introduction of exercise.introductions) {
      const country = flagOf(introduction.fact);
      expect(flagOf(exercise.game.prompt)).toBe(country);
      const earlier = turns.slice(0, index).map((turn) => flagOf(turn.exercise.game.prompt));
      expect(earlier).not.toContain(country);
    }
  }
});

test("giving a Concept its Introduction stores Mastery 0 for that Learner", async () => {
  const { before, after, introduced } = await runScenario((client) =>
    Effect.gen(function* () {
      const store = yield* ProgressStore;
      const before = yield* store.read("new-learner");
      const started = yield* client.sessions.start({ payload: { learnerId: "new-learner" } });
      const after = yield* store.read("new-learner");
      const introduced = started.exercise.introductions.map(({ conceptId }) => conceptId);
      return { before, after, introduced };
    }),
  );

  expect(before).toEqual([]);
  expect(introduced).toHaveLength(1);
  expect(after).toEqual([{ conceptId: introduced[0], mastery: 0 }]);
});

test("each Exercise shows a flag and 4 French country names, exactly one of them correct and already introduced", async () => {
  const known = ["FR", "DE"];
  let pickCorrect = false;
  const turns = await runScenario(
    (client) =>
      playSession(client, "returning-learner", (exercise) => {
        // Alternate between the right name and a wrong one.
        pickCorrect = !pickCorrect;
        const right = countryName(flagOf(exercise.game.prompt));
        const option = exercise.game.options.find(
          (candidate) => (textOf(candidate.face) === right) === pickCorrect,
        );
        return option!.id;
      }),
    {
      mastery: {
        "returning-learner": known.map((code) => ({ conceptId: `${code}/flag`, mastery: 1 })),
      },
    },
  );

  const introduced = new Set(known);
  for (const [index, { exercise, answered }] of turns.entries()) {
    for (const introduction of exercise.introductions) introduced.add(flagOf(introduction.fact));
    const country = flagOf(exercise.game.prompt);
    expect(introduced).toContain(country);

    const names = exercise.game.options.map((option) => textOf(option.face));
    expect(names).toHaveLength(4);
    expect(new Set(names).size).toBe(4);
    for (const name of names) expect(fixtureNames).toContain(name);
    expect(names.filter((name) => name === countryName(country))).toHaveLength(1);

    const { feedback } = answered;
    expect(feedback.correctAnswer).toEqual({ _tag: "Text", text: countryName(country) });
    expect(feedback.verdict).toBe(index % 2 === 0 ? "correct" : "wrong");
  }
});
