import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { choose, fixtureCourseId, playSession, runScenario, type Turn } from "./harness.ts";

/** The Session summary, from the answer that finished the Session. */
const summaryOf = (turns: ReadonlyArray<Turn>) => {
  const last = turns[turns.length - 1]!.answered.next;
  if (last._tag !== "Finished") throw new Error("The Session did not finish");
  return last.summary;
};

test("a perfect Session earns 1 XP per Exercise, 5 for finishing, 5 more for being perfect and its Run bonuses", async () => {
  const turns = await runScenario((client) => playSession(client, "learner"));

  expect(turns).toHaveLength(10);
  // The Run reaches 3 (+2), 5 (+5) and 10 (+10).
  expect(summaryOf(turns).xpEarned).toBe(10 + 5 + 5 + 17);
});

test("a wrong first answer earns nothing, not even on its Retry, and loses the perfect bonus", async () => {
  let answers = 0;
  const turns = await runScenario((client) =>
    playSession(client, "learner", (exercise) => choose(exercise, ++answers !== 3)),
  );

  // Nine right the first time, the Retry answered right too, then the finishing bonus;
  // the Run, back to 0 at the third answer, reaches 3 (+2) and 5 (+5) again.
  expect(turns).toHaveLength(11);
  expect(summaryOf(turns).xpEarned).toBe(9 + 5 + 7);
});

test("the Learner's XP total adds up every Session, and the summary carries it", async () => {
  let answers = 0;
  const { turns, mine, theirs } = await runScenario((client) =>
    Effect.gen(function* () {
      yield* playSession(client, "learner");
      const turns = yield* playSession(client, "learner", (exercise) =>
        choose(exercise, ++answers !== 1),
      );
      const progressOf = (learnerId: string) =>
        client.progress.course({ params: { learnerId, courseId: fixtureCourseId }, query: {} });
      return { turns, mine: yield* progressOf("learner"), theirs: yield* progressOf("other") };
    }),
  );

  // The second Session's Run reaches 10 at the Retry: 9 + 5 + 17.
  expect(summaryOf(turns).courseProgress.xp).toBe(37 + 31);
  expect(mine.xp).toBe(37 + 31);
  expect(theirs.xp).toBe(0);
});
