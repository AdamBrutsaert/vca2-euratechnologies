import { tipIds } from "@vca2/contracts";
import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { runScenario, signInAs } from "./harness.ts";

test("a Tip marked seen stays seen for that Learner only, whatever the order", async () => {
  const result = await runScenario((client) =>
    Effect.gen(function* () {
      const seen = (learnerId: string) => client.tips.seen({ params: { learnerId } });
      const before = yield* seen("learner");
      yield* client.tips.markSeen({ params: { learnerId: "learner", tipId: "lessons" } });
      yield* client.tips.markSeen({ params: { learnerId: "learner", tipId: "courses" } });
      yield* client.tips.markSeen({ params: { learnerId: "learner", tipId: "lessons" } });
      return { before, after: yield* seen("learner"), other: yield* seen("other") };
    }),
  );

  expect(result).toEqual({ before: [], after: ["courses", "lessons"], other: [] });
});

test("turning Tips off marks every Tip of the catalogue seen", async () => {
  const seen = await runScenario((client) =>
    Effect.gen(function* () {
      yield* client.tips.markSeen({ params: { learnerId: "learner", tipId: "courses" } });
      yield* client.tips.markAllSeen({ params: { learnerId: "learner" } });
      return yield* client.tips.seen({ params: { learnerId: "learner" } });
    }),
  );

  expect(seen).toEqual([...tipIds]);
  expect(seen).toHaveLength(13);
});

test("signed in, the Tips seen are the Account's, whichever device asks", async () => {
  const fromOtherDevice = await runScenario((client) =>
    Effect.gen(function* () {
      yield* signInAs("ada");
      yield* client.tips.markSeen({ params: { learnerId: "phone", tipId: "courses" } });
      return yield* client.tips.seen({ params: { learnerId: "laptop" } });
    }),
  );

  expect(fromOtherDevice).toEqual(["courses"]);
});
