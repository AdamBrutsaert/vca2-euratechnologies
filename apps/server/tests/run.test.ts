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

test("Run milestones earn bonus XP in the feedback", async () => {
  let answers = 0;
  const turns = await runScenario(
    (client) => playSession(client, "learner", (exercise) => choose(exercise, ++answers !== 1)),
    { tuning: { sessionLength: 16, newConceptsPerSession: 4 } },
  );

  // The first answer is wrong; its Retry, answered right, comes last, at a Run of 16.
  expect(turns.map(({ answered }) => answered.feedback.run)).toEqual([
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16,
  ]);
  const milestone = (run: number, bonus: number) => ({ run, bonus });
  expect(turns.map(({ answered }) => answered.feedback.runMilestone)).toEqual([
    null,
    null,
    null,
    milestone(3, 2),
    null,
    milestone(5, 5),
    null,
    null,
    null,
    null,
    milestone(10, 10),
    null,
    null,
    null,
    null,
    milestone(15, 10),
    null,
  ]);
  // 1 XP per first try answered right, plus +2, +5, +10 and +10; the Retry earns nothing.
  expect(turns.map(({ answered }) => answered.feedback.xpEarned)).toEqual([
    0, 1, 1, 3, 1, 6, 1, 1, 1, 1, 11, 1, 1, 1, 1, 11, 0,
  ]);
});

test("the Run counts in a Weak spots Session too", async () => {
  const turns = await runScenario(
    (client) => playSession(client, "learner", undefined, { kind: "WeakSpots" }),
    {
      tuning: { sessionLength: 3 },
      mastery: {
        learner: ["FR/flag", "DE/flag", "BE/flag"].map((conceptId) => ({ conceptId, mastery: 1 })),
      },
    },
  );

  expect(turns.map(({ answered }) => answered.feedback.run)).toEqual([1, 2, 3]);
  expect(turns[2]!.answered.feedback.runMilestone).toEqual({ run: 3, bonus: 2 });
});
