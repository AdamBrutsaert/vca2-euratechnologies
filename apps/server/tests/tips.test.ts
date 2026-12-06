import { tipIds } from "@vca2/contracts";
import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { runScenario, signInAs, signOut } from "./harness.ts";

test("a Tip marked seen stays seen for that Learner only, whatever the order", async () => {
  const result = await runScenario((client) =>
    Effect.gen(function* () {
      const seen = (learnerId: string) => client.tips.seen({ params: { learnerId } });
      const before = yield* seen("learner");
      yield* client.tips.markSeen({ params: { learnerId: "learner", tipId: "lessons" } });
      yield* client.tips.markSeen({ params: { learnerId: "learner", tipId: "courses" } });
      yield* client.tips.markSeen({ params: { learnerId: "learner", tipId: "rumble" } });
      yield* client.tips.markSeen({ params: { learnerId: "learner", tipId: "lessons" } });
      return { before, after: yield* seen("learner"), other: yield* seen("other") };
    }),
  );

  expect(result).toEqual({ before: [], after: ["courses", "lessons", "rumble"], other: [] });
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

test("signing in keeps the Tips seen on either device, and a device without progress stays anonymous", async () => {
  const result = await runScenario((client) =>
    Effect.gen(function* () {
      const seen = (learnerId: string) => client.tips.seen({ params: { learnerId } });
      const markSeen = (learnerId: string, tipId: "courses" | "lessons" | "xp") =>
        client.tips.markSeen({ params: { learnerId, tipId } });
      yield* markSeen("laptop", "courses");
      yield* markSeen("laptop", "xp");
      yield* markSeen("phone", "lessons");
      yield* markSeen("phone", "xp");
      yield* signInAs("ada");
      yield* seen("laptop"); // The Account takes over the laptop's Learner ID.
      const signedIn = { phone: yield* seen("phone"), laptop: yield* seen("laptop") };
      yield* client.tips.reset({ params: { learnerId: "phone" } });
      const afterReset = yield* seen("phone"); // Not merged again from the phone.
      yield* signOut;
      return { signedIn, afterReset, phoneAnonymous: yield* Effect.result(seen("phone")) };
    }),
  );

  expect(result.signedIn).toEqual({
    phone: ["courses", "lessons", "xp"],
    laptop: ["courses", "lessons", "xp"],
  });
  expect(result.afterReset).toEqual([]);
  expect(result.phoneAnonymous._tag).toBe("Success");
});

test("seeing the Tips again marks every Tip unseen, for the signed-in Account too", async () => {
  const result = await runScenario((client) =>
    Effect.gen(function* () {
      const seen = (learnerId: string) => client.tips.seen({ params: { learnerId } });
      yield* client.tips.markAllSeen({ params: { learnerId: "learner" } });
      yield* client.tips.reset({ params: { learnerId: "learner" } });
      const anonymous = yield* seen("learner");
      yield* signInAs("ada");
      yield* client.tips.markAllSeen({ params: { learnerId: "phone" } });
      yield* client.tips.reset({ params: { learnerId: "laptop" } });
      return { anonymous, account: yield* seen("phone") };
    }),
  );

  expect(result).toEqual({ anonymous: [], account: [] });
});
