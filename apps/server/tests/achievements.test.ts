import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { defaultTuning } from "../src/Tuning.ts";
import { choose, fixtureCourse, playSession, runScenario, type Turn } from "./harness.ts";

/** The IDs of the Achievements the Session's summary says it unlocked. */
const unlockedBy = (turns: ReadonlyArray<Turn>) => {
  const last = turns[turns.length - 1]!.answered.next;
  if (last._tag !== "Finished") throw new Error("The Session did not finish");
  return last.summary.achievementsUnlocked.map(({ achievementId }) => achievementId);
};

test("an Achievement unlocks once, in the summary of the Session that earned it", async () => {
  let answers = 0;
  const { first, second, third } = await runScenario((client) =>
    Effect.gen(function* () {
      const first = yield* playSession(client, "learner", (exercise) =>
        choose(exercise, ++answers !== 1),
      );
      const second = yield* playSession(client, "learner");
      const third = yield* playSession(client, "learner");
      return { first, second, third };
    }),
  );

  // Its Retry, answered right, takes the Run to 10.
  expect(unlockedBy(first)).toEqual(["first-session", "run-10"]);
  expect(unlockedBy(second)).toEqual(["perfect-session"]);
  // None unlocks twice (the third may reach a new one, such as `xp-100`).
  const earlier = [...unlockedBy(first), ...unlockedBy(second)];
  expect(unlockedBy(third).filter((id) => earlier.includes(id))).toEqual([]);
});

test("a Run of 10 unlocks its Achievement, and a Run of 9 does not", async () => {
  let answers = 0;
  const { nine, ten } = await runScenario((client) =>
    Effect.gen(function* () {
      // Wrong at the tenth answer: the Run stops at 9, and its Retry starts it again.
      const nine = yield* playSession(client, "learner", (exercise) =>
        choose(exercise, ++answers !== 10),
      );
      const ten = yield* playSession(client, "learner");
      return { nine, ten };
    }),
  );

  expect(unlockedBy(nine)).not.toContain("run-10");
  expect(unlockedBy(ten)).toContain("run-10");
});

test("mastering every Concept of a Lesson unlocks its Achievement, whichever Lesson is played", async () => {
  const south = fixtureCourse.lessons.find(({ id }) => id === "south")!;
  const kinds = ["flag", "capital", "location"];
  const mastered = south.countries.flatMap(({ code }) =>
    kinds.map((kind) => ({
      conceptId: `${code}/${kind}`,
      mastery: defaultTuning.masteryThreshold,
    })),
  );

  const turns = await runScenario((client) => playSession(client, "learner"), {
    mastery: { learner: mastered },
  });

  expect(unlockedBy(turns)).toContain("lesson-mastered");
});

test("the catalogue is listed with each Achievement's state, per Learner", async () => {
  const { mine, theirs } = await runScenario((client) =>
    Effect.gen(function* () {
      yield* playSession(client, "learner");
      const list = (learnerId: string) => client.achievements.list({ params: { learnerId } });
      return { mine: yield* list("learner"), theirs: yield* list("other") };
    }),
  );

  const unlocked = (list: typeof mine) =>
    list.filter((achievement) => achievement.unlocked).map(({ achievementId }) => achievementId);
  expect(mine.map(({ achievementId }) => achievementId)).toEqual([
    "first-session",
    "perfect-session",
    "run-10",
    "streak-3",
    "streak-7",
    "streak-30",
    "lesson-mastered",
    "xp-100",
    "xp-500",
    "mastered-50",
    "rumble-clear",
    "rumble-perfect-clear",
  ]);
  expect(unlocked(mine)).toEqual(["first-session", "perfect-session", "run-10"]);
  expect(theirs.every((achievement) => !achievement.unlocked)).toBe(true);
  expect(mine.every(({ title, description }) => title !== "" && description !== "")).toBe(true);
});
