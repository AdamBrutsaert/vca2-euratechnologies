import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { answerExercise, flagOf, playSession, runScenario, type Turn } from "./harness.ts";

const inProgress = (codes: ReadonlyArray<string>, mastery = 1) =>
  codes.map((code) => ({ conceptId: `${code}/flag`, mastery }));

const introducedIn = (turns: ReadonlyArray<Turn>) =>
  turns.flatMap(({ exercise }) => exercise.introductions.map(({ fact }) => flagOf(fact)));

test("with 6 Concepts In progress a Session introduces none; with 5 it introduces one", async () => {
  const { six, five } = await runScenario(
    (client) =>
      Effect.all({ six: playSession(client, "six"), five: playSession(client, "five") }),
    {
      mastery: {
        six: inProgress(["FR", "DE", "BE", "CH", "ES", "IT"]),
        five: inProgress(["FR", "DE", "BE", "CH", "ES"]),
      },
    },
  );

  expect(introducedIn(six)).toEqual([]);
  expect(introducedIn(five)).toHaveLength(1);
});

test("new Concepts are introduced in Course order, across Lessons, skipping those already seen", async () => {
  const turns = await runScenario((client) => playSession(client, "learner"), {
    mastery: { learner: inProgress(["FR", "BE", "CH"]) },
  });

  // Spain opens the second Lesson.
  expect(introducedIn(turns)).toEqual(["DE", "ES", "IT"]);
});

test("reaching Mastery 5 makes a Concept Mastered, and the feedback says so", async () => {
  const feedbacks = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const started = yield* client.sessions.start({ payload: { learnerId: "learner" } });
        const first = yield* answerExercise(client, started.sessionId, started.exercise, true);
        if (first.next._tag !== "NextExercise") throw new Error("Expected a second Exercise");
        const second = yield* answerExercise(client, started.sessionId, first.next.exercise, true);
        return [first.feedback, second.feedback];
      }),
    {
      // Two Exercises about France alone, which is at Mastery 3.
      tuning: { sessionLength: 2, newConceptsPerSession: 0 },
      mastery: { learner: inProgress(["FR"], 3) },
    },
  );

  expect(feedbacks.map(({ masteryChanges }) => masteryChanges)).toEqual([
    [{ conceptId: "FR/flag", name: "France (drapeau)", previous: 3, mastery: 4, became: null }],
    [{ conceptId: "FR/flag", name: "France (drapeau)", previous: 4, mastery: 5, became: "Mastered" }],
  ]);
});
