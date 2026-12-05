import { Duration, Effect } from "effect";
import { TestClock } from "effect/testing";
import { expect, test } from "vite-plus/test";
import {
  answerExercise,
  type Client,
  fixtureCourseId,
  playSession,
  runScenario,
  type Turn,
} from "./harness.ts";

const dailyGoalOf = (client: Client, learnerId: string, timeZone?: string) =>
  Effect.map(
    client.progress.course({
      params: { learnerId, courseId: fixtureCourseId },
      query: timeZone === undefined ? {} : { timeZone },
    }),
    (progress) => progress.dailyGoal,
  );

test("a new Learner has a Streak of 0 and has finished 0 of 2 Sessions today", async () => {
  const dailyGoal = await runScenario((client) => dailyGoalOf(client, "new-learner"));

  expect(dailyGoal).toEqual({ finishedToday: 0, goal: 2, streak: 0 });
});

/** The Session summary, from the answer that finished the Session. */
const summaryOf = (turns: ReadonlyArray<Turn>) => {
  const last = turns[turns.length - 1]!.answered.next;
  if (last._tag !== "Finished") throw new Error("The Session did not finish");
  return last.summary;
};

/** Plays a whole Session and keeps what its summary says about the Daily goal. */
const finishSession = (client: Client, learnerId: string, timeZone?: string) =>
  Effect.map(playSession(client, learnerId, undefined, { timeZone }), (turns) => {
    const summary = summaryOf(turns);
    return { justMet: summary.dailyGoalJustMet, ...summary.courseProgress.dailyGoal };
  });

test("finishing two Sessions meets the Daily goal and starts a Streak; Sessions beyond the goal still count", async () => {
  const summaries = await runScenario((client) =>
    Effect.all([
      finishSession(client, "learner"),
      finishSession(client, "learner"),
      finishSession(client, "learner"),
    ]),
  );

  expect(summaries).toEqual([
    { justMet: false, finishedToday: 1, goal: 2, streak: 0 },
    { justMet: true, finishedToday: 2, goal: 2, streak: 1 },
    { justMet: false, finishedToday: 3, goal: 2, streak: 1 },
  ]);
});

test("a Session quit before its summary doesn't count toward the Daily goal", async () => {
  const dailyGoal = await runScenario((client) =>
    Effect.gen(function* () {
      const started = yield* client.sessions.start({
        payload: { learnerId: "learner", courseId: fixtureCourseId, lessonId: "west" },
      });
      yield* answerExercise(client, started.sessionId, started.exercise, true);
      return yield* dailyGoalOf(client, "learner");
    }),
  );

  expect(dailyGoal).toEqual({ finishedToday: 0, goal: 2, streak: 0 });
});

test("meeting the Daily goal on consecutive days grows the Streak, today not met yet keeps it, and a missed day resets it", async () => {
  const streaks = await runScenario((client) =>
    Effect.gen(function* () {
      const streaks: Record<string, number> = {};
      for (const day of ["day 1", "day 2", "day 3"]) {
        yield* finishSession(client, "learner");
        yield* finishSession(client, "learner");
        streaks[day] = (yield* dailyGoalOf(client, "learner")).streak;
        yield* TestClock.adjust(Duration.days(1));
      }
      yield* finishSession(client, "learner");
      streaks["day 4, one Session"] = (yield* dailyGoalOf(client, "learner")).streak;
      yield* TestClock.adjust(Duration.days(2));
      streaks["day 6, after missing day 5"] = (yield* dailyGoalOf(client, "learner")).streak;
      return streaks;
    }),
  );

  expect(streaks).toEqual({
    "day 1": 1,
    "day 2": 2,
    "day 3": 3,
    "day 4, one Session": 3,
    "day 6, after missing day 5": 0,
  });
});

test("a Session finished at 23:30 counts for the Learner's local day, not the UTC one", async () => {
  // 23:30 in New York on 15 January is already 16 January in UTC.
  const newYork = "America/New_York";
  const { thatEvening, nextMorning } = await runScenario((client) =>
    Effect.gen(function* () {
      yield* TestClock.setTime(Date.UTC(2026, 0, 16, 4, 30));
      yield* finishSession(client, "learner", newYork);
      yield* finishSession(client, "learner", newYork);
      const thatEvening = yield* dailyGoalOf(client, "learner", newYork);
      // 9:00 in New York on 16 January.
      yield* TestClock.setTime(Date.UTC(2026, 0, 16, 14));
      const nextMorning = yield* dailyGoalOf(client, "learner", newYork);
      return { thatEvening, nextMorning };
    }),
  );

  expect(thatEvening).toEqual({ finishedToday: 2, goal: 2, streak: 1 });
  expect(nextMorning).toEqual({ finishedToday: 0, goal: 2, streak: 1 });
});

test("an unknown time zone counts the Learner's days in UTC", async () => {
  const unknown = "Mars/Olympus_Mons";
  const nextDay = await runScenario((client) =>
    Effect.gen(function* () {
      // 23:30 UTC on 15 January: already the 16th east of UTC, still the 15th west of it.
      yield* TestClock.setTime(Date.UTC(2026, 0, 15, 23, 30));
      yield* finishSession(client, "learner", unknown);
      yield* finishSession(client, "learner", unknown);
      // 00:30 UTC on 16 January.
      yield* TestClock.setTime(Date.UTC(2026, 0, 16, 0, 30));
      return yield* dailyGoalOf(client, "learner", unknown);
    }),
  );

  expect(nextDay).toEqual({ finishedToday: 0, goal: 2, streak: 1 });
});

test("a Weak spots Session counts toward the Daily goal like a regular one", async () => {
  const dailyGoal = await runScenario(
    (client) =>
      Effect.gen(function* () {
        yield* playSession(client, "learner");
        yield* playSession(client, "learner", undefined, { kind: "WeakSpots" });
        return yield* dailyGoalOf(client, "learner");
      }),
    { mastery: { learner: [{ conceptId: "FR/flag", mastery: 1 }] } },
  );

  expect(dailyGoal).toEqual({ finishedToday: 2, goal: 2, streak: 1 });
});
