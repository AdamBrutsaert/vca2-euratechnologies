import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import {
  type Client,
  fixtureCourseId,
  playSession,
  runScenario,
  signInAs,
  signOut,
} from "./harness.ts";

/** Course progress, without the Daily goal, as read through a device's Learner ID. */
const countsOn = (client: Client, learnerId: string) =>
  Effect.map(
    client.progress.course({ params: { learnerId, courseId: fixtureCourseId }, query: {} }),
    ({ mastered, inProgress, unseen }) => ({ mastered, inProgress, unseen }),
  );

const nothingSeen = { mastered: 0, inProgress: 0, unseen: 36 };

test("signing up keeps the device's progress, and signing in on another device shows it", async () => {
  const { anonymous, signedUp, otherDevice } = await runScenario((client) =>
    Effect.gen(function* () {
      yield* playSession(client, "phone");
      const anonymous = yield* countsOn(client, "phone");
      yield* signInAs("ada");
      const signedUp = yield* countsOn(client, "phone");
      const otherDevice = yield* countsOn(client, "laptop");
      return { anonymous, signedUp, otherDevice };
    }),
  );

  expect(anonymous).not.toEqual(nothingSeen);
  expect(signedUp).toEqual(anonymous);
  expect(otherDevice).toEqual(anonymous);
});

test("a Session played signed in on one device counts for the Account, not for that device", async () => {
  const { onPhone, laptopSignedOut } = await runScenario((client) =>
    Effect.gen(function* () {
      yield* signInAs("ada");
      yield* countsOn(client, "phone"); // Signs up on the phone, with no progress yet.
      yield* playSession(client, "laptop");
      const onPhone = yield* countsOn(client, "phone");
      yield* signOut;
      const laptopSignedOut = yield* countsOn(client, "laptop");
      return { onPhone, laptopSignedOut };
    }),
  );

  expect(onPhone).not.toEqual(nothingSeen);
  expect(laptopSignedOut).toEqual(nothingSeen);
});

test("once signed out, an Account's progress can't be read or played through the device's Learner ID", async () => {
  const { read, started } = await runScenario((client) =>
    Effect.gen(function* () {
      yield* playSession(client, "phone");
      yield* signInAs("ada");
      yield* countsOn(client, "phone");
      yield* signOut;
      const read = yield* Effect.flip(countsOn(client, "phone"));
      const started = yield* Effect.flip(
        client.sessions.start({ payload: { learnerId: "phone", courseId: fixtureCourseId } }),
      );
      return { read, started };
    }),
  );

  expect(read).toMatchObject({ _tag: "LearnerBelongsToAccount", learnerId: "phone" });
  expect(started).toMatchObject({ _tag: "LearnerBelongsToAccount", learnerId: "phone" });
});

test("another Account signing in on a device taken over by an Account doesn't get its progress", async () => {
  const counts = await runScenario((client) =>
    Effect.gen(function* () {
      yield* playSession(client, "phone");
      yield* signInAs("ada");
      yield* countsOn(client, "phone");
      yield* signInAs("bob");
      return yield* countsOn(client, "phone");
    }),
  );

  expect(counts).toEqual(nothingSeen);
});
