import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { choose, playSession, runScenario } from "./harness.ts";

test("the Run counts right answers in a row, Retries included, resets on a wrong one and restarts each Session", async () => {
  let answers = 0;
  const { first, second } = await runScenario((client) =>
    Effect.gen(function* () {
      const first = yield* playSession(client, "learner", (exercise) =>
        choose(exercise, ++answers !== 3),
      );
      const second = yield* playSession(client, "learner");
      return { first, second };
    }),
  );

  // The third answer is wrong; its Retry, answered right, comes last.
  expect(first.map(({ answered }) => answered.feedback.run)).toEqual([
    1, 2, 0, 1, 2, 3, 4, 5, 6, 7, 8,
  ]);
  expect(second[0]!.answered.feedback.run).toBe(1);
});

test("a match pairs Exercise with one wrong pairing resets the Run", async () => {
  let answers = 0;
  const turns = await runScenario(
    (client) => playSession(client, "learner", (exercise) => choose(exercise, ++answers !== 2)),
    {
      tuning: { sessionLength: 2, newConceptsPerSession: 0, matchPairsShare: 1 },
      mastery: {
        learner: ["FR", "DE", "BE", "CH"].map((code) => ({
          conceptId: `${code}/flag`,
          mastery: 2,
        })),
      },
    },
  );

  expect(turns.slice(0, 2).map(({ exercise }) => exercise.game._tag)).toEqual([
    "MatchPairs",
    "MatchPairs",
  ]);
  expect(turns.slice(0, 2).map(({ answered }) => answered.feedback.run)).toEqual([1, 0]);
});
