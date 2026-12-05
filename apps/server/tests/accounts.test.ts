import { Duration, Effect } from "effect";
import { TestClock } from "effect/testing";
import { expect, test } from "vite-plus/test";
import { defaultTuning } from "../src/Tuning.ts";
import {
  answerExercise,
  choose,
  type Client,
  fixtureCourse,
  fixtureCourseId,
  playSession,
  runScenario,
  signInAs,
  signOut,
  type Turn,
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

test("signing in on a device with anonymous progress keeps the higher Mastery of each Concept, and again changes nothing", async () => {
  const { merged, again } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        yield* signInAs("ada");
        yield* countsOn(client, "laptop"); // The Account takes over the laptop's progress.
        const merged = yield* countsOn(client, "phone");
        const again = yield* countsOn(client, "phone");
        return { merged, again };
      }),
    {
      mastery: {
        laptop: [
          { conceptId: "FR/flag", mastery: 5 },
          { conceptId: "FR/capital", mastery: 1 },
        ],
        phone: [
          { conceptId: "FR/flag", mastery: 2 },
          { conceptId: "FR/capital", mastery: 5 },
          { conceptId: "DE/flag", mastery: 3 },
        ],
      },
    },
  );

  expect(merged).toEqual({ mastered: 2, inProgress: 1, unseen: 33 });
  expect(again).toEqual(merged);
});

test("after a merge the Streak counts days the Daily goal was met on either device", async () => {
  const { merged, again } = await runScenario((client) =>
    Effect.gen(function* () {
      const dailyGoalOn = (learnerId: string) =>
        Effect.map(
          client.progress.course({ params: { learnerId, courseId: fixtureCourseId }, query: {} }),
          (progress) => progress.dailyGoal,
        );
      yield* playSession(client, "phone");
      yield* playSession(client, "phone");
      yield* TestClock.adjust(Duration.days(1));
      yield* signInAs("ada");
      yield* playSession(client, "laptop");
      yield* playSession(client, "laptop");
      const merged = yield* dailyGoalOn("phone");
      const again = yield* dailyGoalOn("phone");
      return { merged, again };
    }),
  );

  expect(merged).toEqual({ finishedToday: 2, goal: 2, streak: 2 });
  expect(again).toEqual(merged);
});

test("after a merge XP is the sum and Achievements the union of both devices, and again changes nothing", async () => {
  // The laptop has the whole south Lesson Mastered, so its next Session unlocks "lesson-mastered".
  const south = fixtureCourse.lessons.find(({ id }) => id === "south")!;
  const southMastered = south.countries.flatMap(({ code }) =>
    ["flag", "capital", "location", "language"].map((kind) => ({
      conceptId: `${code}/${kind}`,
      mastery: defaultTuning.masteryThreshold,
    })),
  );
  let answers = 0;
  const { merged, again } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const rewardsOn = (learnerId: string) =>
          Effect.all({
            xp: Effect.map(
              client.progress.course({
                params: { learnerId, courseId: fixtureCourseId },
                query: {},
              }),
              (progress) => progress.xp,
            ),
            achievements: Effect.map(client.achievements.list({ params: { learnerId } }), (list) =>
              list.filter(({ unlocked }) => unlocked).map(({ achievementId }) => achievementId),
            ),
          });
        yield* playSession(client, "phone"); // Perfect: 37 XP, Run bonuses included.
        yield* playSession(client, "laptop", (exercise) => choose(exercise, ++answers !== 1)); // 31 XP.
        yield* signInAs("ada");
        yield* rewardsOn("laptop"); // The Account takes over the laptop's progress.
        const merged = yield* rewardsOn("phone");
        const again = yield* rewardsOn("phone");
        return { merged, again };
      }),
    { mastery: { laptop: southMastered } },
  );

  expect(merged).toEqual({
    xp: 37 + 31,
    achievements: ["first-session", "perfect-session", "run-10", "lesson-mastered"],
  });
  expect(again).toEqual(merged);
});

/** The XP a played Session earned, from its summary. */
const xpOf = (turns: ReadonlyArray<Turn>) => {
  const last = turns.at(-1)!.answered.next;
  return last._tag === "Finished" ? last.summary.xpEarned : 0;
};

test("a Session started before signing in counts for the Account, its League included, when finished after the merge", async () => {
  const { earned, progress, league } = await runScenario((client) =>
    Effect.gen(function* () {
      const before = xpOf(yield* playSession(client, "phone"));
      const started = yield* client.sessions.start({
        payload: { learnerId: "phone", courseId: fixtureCourseId, lessonId: "west" },
      });
      yield* signInAs("ada");
      yield* countsOn(client, "laptop"); // The Account takes over the laptop.
      yield* countsOn(client, "phone"); // The phone is merged into the Account.
      let exercise = started.exercise;
      let during = 0;
      for (;;) {
        const answered = yield* answerExercise(client, started.sessionId, exercise, true);
        if (answered.next._tag === "Finished") {
          during = answered.next.summary.xpEarned;
          break;
        }
        exercise = answered.next.exercise;
      }
      const after = xpOf(yield* playSession(client, "laptop"));
      const progress = yield* client.progress.course({
        params: { learnerId: "phone", courseId: fixtureCourseId },
        query: {},
      });
      return {
        earned: before + during + after,
        progress,
        league: yield* client.leagues.current(),
      };
    }),
  );

  expect(progress.dailyGoal.finishedToday).toBe(3);
  expect(progress.xp).toBe(earned);
  expect(league).toMatchObject({ _tag: "Ranked", standings: [{ name: "ada", xp: earned }] });
});
