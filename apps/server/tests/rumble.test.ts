import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { elementsInCatalogue } from "../src/elements.ts";
import {
  answerExercise,
  choose,
  type Client,
  conceptOf,
  fixtureCatalogueCourse,
  fixtureCourse,
  fixtureCourseId,
  playSession,
  runScenario,
  type Scenario,
  signInAs,
  type Turn,
} from "./harness.ts";

const conceptsOfLesson = (lessonId: string) =>
  fixtureCourse.lessons
    .find(({ id }) => id === lessonId)!
    .countries.flatMap(({ code }) => [`${code}/flag`, `${code}/capital`, `${code}/location`]);

/** Every Concept of the Ouest Lesson: 12 of them. */
const west = conceptsOfLesson("west");

/** A Learner who has Completed Ouest and still Masters every one of its Concepts. */
const westMastered = (tuning: NonNullable<Scenario["tuning"]>): Scenario => ({
  tuning,
  mastery: { learner: west.map((conceptId) => ({ conceptId, mastery: 5 })) },
  completed: { learner: ["west"] },
});

/** Answers right except at the answers numbered in `wrong`, from 1. */
const answering = (wrong: ReadonlyArray<number>) => {
  let answers = 0;
  return (exercise: Parameters<typeof choose>[0]) => choose(exercise, !wrong.includes(++answers));
};

/** Plays a Rumble to its end as `learnerId`, answering right except at the answers numbered in `wrong`. */
const rumble = (client: Client, wrong: ReadonlyArray<number>, learnerId = "learner") =>
  playSession(client, learnerId, answering(wrong), { kind: "Rumble" });

/** Plays a Rumble to its end, answering right except at the answers numbered in `wrong`, from 1. */
const playRumble = (wrong: ReadonlyArray<number>, tuning: NonNullable<Scenario["tuning"]>) =>
  runScenario((client) => rumble(client, wrong), westMastered(tuning));

/** The summary, from the answer that ended the Session. */
const summaryOf = (turns: ReadonlyArray<Turn>) => {
  const last = turns[turns.length - 1]!.answered.next;
  if (last._tag !== "Finished") throw new Error("The Session did not end");
  return last.summary;
};

test("starting a Rumble in a Course with no Completed Lesson is refused", async () => {
  const error = await runScenario(
    (client) =>
      Effect.flip(
        client.sessions.start({
          payload: { learnerId: "learner", courseId: fixtureCourseId, kind: "Rumble" },
        }),
      ),
    // In progress, but no Lesson Completed yet.
    { mastery: { learner: [{ conceptId: "FR/flag", mastery: 3 }] } },
  );

  expect(error._tag).toBe("NoLessonCompleted");
});

test("Course progress says whether a Rumble can be started: once a Lesson is Completed", async () => {
  const available = await runScenario(
    (client) =>
      Effect.all(
        ["newcomer", "veteran"].map((learnerId) =>
          client.progress
            .course({ params: { learnerId, courseId: fixtureCourseId }, query: {} })
            .pipe(Effect.map((progress) => progress.rumbleAvailable)),
        ),
      ),
    { completed: { veteran: ["west"] } },
  );

  expect(available).toEqual([false, true]);
});

test("a Rumble asks each Concept of the Completed Lessons once before any repeats, Mastery slipped or not, with no Introductions and no Reviews", async () => {
  const turns = await runScenario(
    (client) => playSession(client, "learner", undefined, { kind: "Rumble" }),
    {
      // 30 Exercises from a pool of 12: the pool goes round twice, then half again.
      tuning: { rumbleLength: 30 },
      mastery: {
        learner: [
          // Ouest is Completed, but France's flag has slipped since.
          ...west.map((conceptId) => ({ conceptId, mastery: conceptId === "FR/flag" ? 1 : 5 })),
          // Sud is open and being learned, not Completed.
          { conceptId: "ES/flag", mastery: 2 },
        ],
      },
      completed: { learner: ["west"] },
    },
  );

  const asked = turns.map(({ exercise }) => conceptOf(exercise));
  expect(asked).toHaveLength(30);
  expect(new Set(asked.slice(0, 12))).toEqual(new Set(west));
  expect(new Set(asked.slice(12, 24))).toEqual(new Set(west));
  expect(new Set(asked.slice(24))).toHaveProperty("size", 6);
  for (const { exercise } of turns) {
    expect(exercise.introductions).toEqual([]);
    expect(exercise.review).toBe(false);
  }
});

test("a wrong answer costs a Life, lowers Mastery and is not Retried; remaining counts down the fixed length", async () => {
  const turns = await playRumble([1], { rumbleLength: 4 });

  expect(turns).toHaveLength(4);
  const [first] = turns;
  expect(first!.answered.feedback.masteryChanges).toMatchObject([{ previous: 5, mastery: 4 }]);
  expect(turns.map(({ answered }) => answered.next.progress)).toEqual([
    { answered: 1, remaining: 3, lives: 2 },
    { answered: 2, remaining: 2, lives: 2 },
    { answered: 3, remaining: 1, lives: 2 },
    { answered: 4, remaining: 0, lives: 2 },
  ]);
});

test("losing the last Life ends the Rumble: its answers earn XP, but it isn't finished", async () => {
  const turns = await playRumble([4, 5, 6], { rumbleLength: 10 });

  expect(turns).toHaveLength(6);
  const summary = summaryOf(turns);
  expect(summary.rumble).toMatchObject({ outcome: "OutOfLives", correct: 3, length: 10 });
  // Three right (+3), a Run of 3 (+2), and no finishing XP.
  expect(summary.xpEarned).toBe(5);
  expect(summary.courseProgress.xp).toBe(5);
  expect(summary.courseProgress.dailyGoal.finishedToday).toBe(0);
  expect(summary.dailyGoalJustMet).toBe(false);
  // Not even "Premier plongeon": no Session was finished.
  expect(summary.achievementsUnlocked).toEqual([]);
});

test("a Clear finishes the Rumble: it counts toward the Daily goal and earns the finishing XP, plus the perfect bonus with no Life lost", async () => {
  const [cleared, perfect] = await Promise.all([
    playRumble([1], { rumbleLength: 6 }),
    playRumble([], { rumbleLength: 6 }),
  ]);

  const clearedSummary = summaryOf(cleared);
  expect(clearedSummary.rumble).toMatchObject({ outcome: "Clear", correct: 5, length: 6 });
  // Five right (+5), a Run reaching 3 (+2) and 5 (+5), and finishing (+5).
  expect(clearedSummary.xpEarned).toBe(17);
  expect(clearedSummary.courseProgress.dailyGoal.finishedToday).toBe(1);

  const perfectSummary = summaryOf(perfect);
  expect(perfectSummary.rumble).toMatchObject({ outcome: "PerfectClear", correct: 6, length: 6 });
  // Six right (+6), a Run reaching 3 (+2) and 5 (+5), finishing (+5) and perfect (+5).
  expect(perfectSummary.xpEarned).toBe(23);
});

test("only a Rumble's summary and progress carry its Lives and result", async () => {
  const turns = await runScenario((client) => playSession(client, "learner"));

  const { next } = turns[turns.length - 1]!.answered;
  expect(next.progress).not.toHaveProperty("lives");
  expect(summaryOf(turns)).not.toHaveProperty("rumble");
});

test("quitting a Rumble ends it like losing the last Life: its answers keep their Mastery and earn XP, but it isn't finished", async () => {
  const { summary, mastery, again, answerAfter } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const started = yield* client.sessions.start({
          payload: { learnerId: "learner", courseId: fixtureCourseId, kind: "Rumble" },
        });
        const first = yield* answerExercise(client, started.sessionId, started.exercise, true);
        if (first.next._tag !== "NextExercise") throw new Error("The Rumble ended early");
        const second = yield* answerExercise(client, started.sessionId, first.next.exercise, false);
        if (second.next._tag !== "NextExercise") throw new Error("The Rumble ended early");
        const summary = yield* client.sessions.quit({
          params: { sessionId: started.sessionId },
          payload: {},
        });
        const quitAgain = client.sessions.quit({
          params: { sessionId: started.sessionId },
          payload: {},
        });
        return {
          summary,
          mastery: second.feedback.masteryChanges,
          again: yield* Effect.flip(quitAgain),
          answerAfter: yield* Effect.flip(
            answerExercise(client, started.sessionId, second.next.exercise, true),
          ),
        };
      }),
    westMastered({ rumbleLength: 10 }),
  );

  expect(summary.rumble).toMatchObject({ outcome: "Quit", correct: 1, length: 10 });
  expect(mastery).toMatchObject([{ previous: 5, mastery: 4 }]);
  // One right (+1), and no finishing XP.
  expect(summary.xpEarned).toBe(1);
  expect(summary.courseProgress.xp).toBe(1);
  expect(summary.courseProgress.dailyGoal.finishedToday).toBe(0);
  expect(summary.dailyGoalJustMet).toBe(false);
  // Once quit, the Rumble is over.
  expect(again._tag).toBe("SessionNotFound");
  expect(answerAfter._tag).toBe("SessionNotFound");
});

test("quitting a Session that isn't a Rumble is refused, and it goes on", async () => {
  const { error, answered } = await runScenario((client) =>
    Effect.gen(function* () {
      const started = yield* client.sessions.start({
        payload: { learnerId: "learner", courseId: fixtureCourseId, lessonId: "west" },
      });
      const error = yield* Effect.flip(
        client.sessions.quit({ params: { sessionId: started.sessionId }, payload: {} }),
      );
      const answered = yield* answerExercise(client, started.sessionId, started.exercise, true);
      return { error, answered };
    }),
  );

  expect(error._tag).toBe("NotARumble");
  expect(answered.next.progress.answered).toBe(1);
});

test("a first Clear and a first perfect Clear each unlock their Achievement, once", async () => {
  const tuning = { rumbleLength: 6 };
  const unlocked = await runScenario(
    (client) =>
      Effect.forEach([[1], [1], [], []], (wrong) =>
        rumble(client, wrong).pipe(
          Effect.map((turns) =>
            summaryOf(turns)
              .achievementsUnlocked.map(({ achievementId }) => achievementId)
              .filter((id) => id.startsWith("rumble-")),
          ),
        ),
      ),
    westMastered(tuning),
  );

  expect(unlocked).toEqual([["rumble-clear"], [], ["rumble-perfect-clear"], []]);
});

/** The Course's best Rumble, as Course progress returns it. */
const bestOn = (client: Client, learnerId: string, courseId = fixtureCourseId) =>
  client.progress
    .course({ params: { learnerId, courseId }, query: {} })
    .pipe(Effect.map((progress) => progress.bestRumble));

test("the end of a Rumble records the Course's best, which Course progress returns; none before any Rumble", async () => {
  const { before, turns, after } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const before = yield* bestOn(client, "learner");
        const turns = yield* rumble(client, [2, 3, 4]);
        return { before, turns, after: yield* bestOn(client, "learner") };
      }),
    westMastered({ rumbleLength: 10 }),
  );

  expect(before).toBeUndefined();
  const best = { correct: 1, cleared: false, length: 10 };
  expect(after).toEqual(best);
  expect(summaryOf(turns).courseProgress.bestRumble).toEqual(best);
  expect(summaryOf(turns).rumble).toMatchObject({ bestAfter: best, newBest: true });
  expect(summaryOf(turns).rumble).not.toHaveProperty("bestBefore");
});

test("a better Rumble replaces the best and a worse one leaves it, as each summary's before and after say; bests are kept per Course", async () => {
  const { rumbles, other } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const rumbles = [];
        // Out of Lives with 3 right, then with none right, then a Clear with 5 right.
        for (const wrong of [[4, 5, 6], [1, 2, 3], [1]]) {
          const turns = yield* rumble(client, wrong);
          const { bestBefore, bestAfter, newBest } = summaryOf(turns).rumble!;
          rumbles.push({ bestBefore, bestAfter, newBest });
        }
        return { rumbles, other: yield* bestOn(client, "learner", elementsInCatalogue.id) };
      }),
    {
      ...westMastered({ rumbleLength: 6 }),
      courses: [fixtureCatalogueCourse, elementsInCatalogue],
    },
  );

  const three = { correct: 3, cleared: false, length: 6 };
  const cleared = { correct: 5, cleared: true, length: 6 };
  expect(rumbles).toEqual([
    { bestBefore: undefined, bestAfter: three, newBest: true },
    { bestBefore: three, bestAfter: three, newBest: false },
    { bestBefore: three, bestAfter: cleared, newBest: true },
  ]);
  expect(other).toBeUndefined();
});

test("a Clear beats a Rumble that is not one, even one with more right answers", async () => {
  const { quit, cleared } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        // Every answer right but the last one, left unanswered: quit with 5 right.
        const started = yield* client.sessions.start({
          payload: { learnerId: "learner", courseId: fixtureCourseId, kind: "Rumble" },
        });
        const { sessionId } = started;
        let current = started.exercise;
        for (let answered = 0; answered < 5; answered++) {
          const { next } = yield* answerExercise(client, sessionId, current, true);
          if (next._tag !== "NextExercise") throw new Error("The Rumble ended early");
          current = next.exercise;
        }
        const quit = yield* client.sessions.quit({ params: { sessionId }, payload: {} });
        // Then a Clear with 4 right, two Lives lost.
        const cleared = summaryOf(yield* rumble(client, [1, 2]));
        return { quit: quit.rumble, cleared: cleared.rumble };
      }),
    westMastered({ rumbleLength: 6, rumbleLives: 3 }),
  );

  expect(quit).toMatchObject({ outcome: "Quit", correct: 5 });
  expect(cleared).toMatchObject({
    outcome: "Clear",
    correct: 4,
    newBest: true,
    bestAfter: { correct: 4, cleared: true, length: 6 },
  });
});

test("signing in merges each device's best Rumble into the Account's, keeping the better one, and again changes nothing", async () => {
  const devices = { laptop: [4, 5, 6], phone: [1], tablet: [1, 2, 3] };
  const { merged, again } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        for (const [device, wrong] of Object.entries(devices)) {
          yield* rumble(client, wrong, device);
        }
        yield* signInAs("ada");
        yield* bestOn(client, "laptop"); // The Account takes over the laptop: 3 right.
        yield* bestOn(client, "phone"); // A Clear with 5 right beats it.
        const merged = yield* bestOn(client, "tablet"); // None right: the Clear stays.
        return { merged, again: yield* bestOn(client, "phone") };
      }),
    {
      tuning: { rumbleLength: 6 },
      mastery: Object.fromEntries(
        Object.keys(devices).map((device) => [
          device,
          west.map((conceptId) => ({ conceptId, mastery: 5 })),
        ]),
      ),
      completed: Object.fromEntries(Object.keys(devices).map((device) => [device, ["west"]])),
    },
  );

  expect(merged).toEqual({ correct: 5, cleared: true, length: 6 });
  expect(again).toEqual(merged);
});
