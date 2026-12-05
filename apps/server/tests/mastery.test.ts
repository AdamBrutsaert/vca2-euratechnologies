import type { Exercise, Progress } from "@vca2/contracts";
import { Duration, Effect } from "effect";
import { TestClock } from "effect/testing";
import { ProgressStore } from "../src/ProgressStore.ts";
import { expect, test } from "vite-plus/test";
import {
  answerExercise,
  conceptOf,
  multipleChoice,
  playSession,
  runScenario,
  scenarioStart,
  storedMastery,
} from "./harness.ts";

const everyFlag = ["FR", "DE", "BE", "CH", "ES", "IT", "PT"];

test("each answer is saved right away: correct gives +1, wrong gives -1, never below 0", async () => {
  // Every Concept starts at 0 or 1, so wrong answers hit the floor too.
  const mastery = everyFlag.map((code, index) => ({
    conceptId: `${code}/flag`,
    mastery: index % 2,
  }));
  const changes = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const started = yield* client.sessions.start({ payload: { learnerId: "learner" } });
        const changes: Array<{ correct: boolean; before: number; after: number }> = [];
        let exercise = started.exercise;
        // Wrong, wrong, right, repeated: some Concepts go down to 0 and stay there.
        for (let index = 0; ; index++) {
          const correct = index % 3 === 2;
          const before = (yield* storedMastery("learner", conceptOf(exercise)))!;
          const answered = yield* answerExercise(client, started.sessionId, exercise, correct);
          const after = (yield* storedMastery("learner", conceptOf(exercise)))!;
          changes.push({ correct, before, after });
          if (answered.next._tag === "Finished") return changes;
          exercise = answered.next.exercise;
        }
      }),
    { mastery: { learner: mastery } },
  );

  for (const { correct, before, after } of changes) {
    expect(after).toBe(correct ? before + 1 : Math.max(0, before - 1));
  }
  expect(changes.some(({ correct, before }) => !correct && before === 0)).toBe(true);
  expect(changes.some(({ correct, before }) => !correct && before > 0)).toBe(true);
  expect(changes.some(({ correct }) => correct)).toBe(true);
});

test("a wrong answer is remembered with its time, even when the Session is quit right after", async () => {
  const { right, wrong } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const started = yield* client.sessions.start({ payload: { learnerId: "learner" } });
        const answered = yield* answerExercise(client, started.sessionId, started.exercise, true);
        if (answered.next._tag !== "NextExercise") throw new Error("Expected a second Exercise");
        yield* TestClock.adjust(Duration.hours(1));
        yield* answerExercise(client, started.sessionId, answered.next.exercise, false);
        // The Learner quits: nothing else is answered.
        const rows = yield* (yield* ProgressStore).read("learner");
        const rowOf = (exercise: Exercise) =>
          rows.find((row) => row.conceptId === conceptOf(exercise));
        return { right: rowOf(started.exercise), wrong: rowOf(answered.next.exercise) };
      }),
    { mastery: { learner: everyFlag.map((code) => ({ conceptId: `${code}/flag`, mastery: 2 })) } },
  );

  const anHourIn = scenarioStart + Duration.toMillis(Duration.hours(1));
  expect(right).toMatchObject({ lastAnsweredAt: scenarioStart, lastWrongAt: null });
  expect(wrong).toMatchObject({ lastAnsweredAt: anHourIn, lastWrongAt: anHourIn });
});

test("a wrong Exercise comes back after the remaining ones until it is answered correctly, and the Session waits for it", async () => {
  const turns = await runScenario((client) =>
    Effect.gen(function* () {
      const started = yield* client.sessions.start({ payload: { learnerId: "learner" } });
      const turns: Array<{ exercise: Exercise; correct: boolean; progress: Progress }> = [];
      let exercise = started.exercise;
      while (turns.length < 50) {
        // The first Exercise is answered wrong twice: once, then on its first Retry.
        const first = conceptOf(exercise) === conceptOf(started.exercise);
        const correct = !(first && (turns.length === 0 || turns.length === 10));
        const answered = yield* answerExercise(client, started.sessionId, exercise, correct);
        turns.push({ exercise, correct, progress: answered.next.progress });
        if (answered.next._tag === "Finished") return turns;
        exercise = answered.next.exercise;
      }
      throw new Error("The Session never finished");
    }),
  );

  expect(turns).toHaveLength(12);
  const [retry, secondRetry] = [turns[10]!.exercise, turns[11]!.exercise];
  for (const comeback of [retry, secondRetry]) {
    expect(multipleChoice(comeback).prompt).toEqual(multipleChoice(turns[0]!.exercise).prompt);
    expect(comeback.introductions).toEqual([]);
  }
  // The progress counts the Retries still to come.
  expect(turns[0]!.progress).toEqual({ answered: 1, remaining: 10 });
  expect(turns[9]!.progress).toEqual({ answered: 10, remaining: 1 });
  expect(turns[10]!.progress).toEqual({ answered: 11, remaining: 1 });
  expect(turns[11]!.progress).toEqual({ answered: 12, remaining: 0 });
});

test("wrong, then correct on the Retry, leaves Mastery where it was", async () => {
  const { before, after, finished } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const started = yield* client.sessions.start({ payload: { learnerId: "learner" } });
        const concept = conceptOf(started.exercise);
        const before = yield* storedMastery("learner", concept);
        const wrong = yield* answerExercise(client, started.sessionId, started.exercise, false);
        if (wrong.next._tag !== "NextExercise") throw new Error("Expected a Retry");
        const right = yield* answerExercise(client, started.sessionId, wrong.next.exercise, true);
        const after = yield* storedMastery("learner", concept);
        return { before, after, finished: right.next._tag === "Finished" };
      }),
    {
      // A one-Exercise Session, so only the Retry touches the Concept again.
      tuning: { sessionLength: 1, newConceptsPerSession: 0 },
      mastery: { learner: everyFlag.map((code) => ({ conceptId: `${code}/flag`, mastery: 2 })) },
    },
  );

  expect(before).toBe(2);
  expect(after).toBe(2);
  expect(finished).toBe(true);
});

test("starting a new Session halfway keeps the Mastery from the answers already given", async () => {
  const { expected, stored } = await runScenario((client) =>
    Effect.gen(function* () {
      const started = yield* client.sessions.start({ payload: { learnerId: "learner" } });
      const expected = new Map<string, number>();
      let exercise = started.exercise;
      for (let index = 0; index < 4; index++) {
        const answered = yield* answerExercise(client, started.sessionId, exercise, true);
        expected.set(conceptOf(exercise), (expected.get(conceptOf(exercise)) ?? 0) + 1);
        if (answered.next._tag !== "NextExercise") throw new Error("Finished too early");
        exercise = answered.next.exercise;
      }
      // The Learner quits and comes back.
      yield* client.sessions.start({ payload: { learnerId: "learner" } });
      const stored = new Map<string, number | undefined>();
      for (const concept of expected.keys()) {
        stored.set(concept, yield* storedMastery("learner", concept));
      }
      return { expected, stored };
    }),
  );

  expect(stored).toEqual(expected);
});

test("an Answer on an unknown Session returns SessionNotFound", async () => {
  const error = await runScenario((client) =>
    client.sessions
      .answer({
        params: { sessionId: "lost-on-restart" },
        payload: { exerciseId: "1", answer: { _tag: "MultipleChoice", optionId: "1" } },
      })
      .pipe(Effect.flip),
  );

  expect(error._tag).toBe("SessionNotFound");
});

test("a brand-new Concept is not Mastered by the end of its first Session, even with every answer right", async () => {
  const seeds = Array.from({ length: 20 }, (_, index) => `seed-${index}`);
  const summaries = await Promise.all(
    seeds.map((seed) =>
      runScenario(
        (client) =>
          Effect.map(playSession(client, "learner"), (turns) => {
            const last = turns[turns.length - 1]!.answered.next;
            if (last._tag !== "Finished") throw new Error("The Session did not finish");
            return last.summary;
          }),
        { seed, tuning: { matchPairsShare: 1 } },
      ),
    ),
  );

  for (const summary of summaries) {
    expect(summary.introduced.length).toBeGreaterThan(0);
    expect(summary.newlyMastered).toEqual([]);
  }
});
