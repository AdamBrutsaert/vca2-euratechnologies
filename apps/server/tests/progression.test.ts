import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import {
  answerExercise,
  countryName,
  flagOf,
  playSession,
  runScenario,
  textOf,
  type Turn,
} from "./harness.ts";

const inProgress = (codes: ReadonlyArray<string>, mastery = 1) =>
  codes.map((code) => ({ conceptId: `${code}/flag`, mastery }));

const introducedIn = (turns: ReadonlyArray<Turn>) =>
  turns.flatMap(({ exercise }) => exercise.introductions.map(({ fact }) => flagOf(fact)));

test("with 6 Concepts In progress a Session introduces none; with 5 it introduces one", async () => {
  const { six, five } = await runScenario(
    (client) => Effect.all({ six: playSession(client, "six"), five: playSession(client, "five") }),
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
    [
      {
        conceptId: "FR/flag",
        name: "France (drapeau)",
        previous: 4,
        mastery: 5,
        became: "Mastered",
      },
    ],
  ]);
});

test("a Session includes 1–2 Reviews of Mastered Concepts, and a wrong Review drops the Concept back to In progress", async () => {
  const reviewed = new Set<string>();
  const turns = await runScenario(
    (client) =>
      playSession(client, "learner", (exercise) => {
        const country = flagOf(exercise.game.prompt);
        // Each Review is answered wrong once, then right on its Retry.
        const correct = !exercise.review || reviewed.has(country);
        if (exercise.review) reviewed.add(country);
        const right = countryName(country);
        return exercise.game.options.find((option) => (textOf(option.face) === right) === correct)!
          .id;
      }),
    {
      mastery: { learner: [...inProgress(["FR", "DE"], 5), ...inProgress(["BE", "CH"], 1)] },
    },
  );

  // Retries come after the 10 planned Exercises.
  const reviews = turns.slice(0, 10).filter(({ exercise }) => exercise.review);
  expect(reviews.length).toBeGreaterThanOrEqual(1);
  expect(reviews.length).toBeLessThanOrEqual(2);
  for (const { exercise, answered } of reviews) {
    const conceptId = `${flagOf(exercise.game.prompt)}/flag`;
    expect(["FR/flag", "DE/flag"]).toContain(conceptId);
    expect(answered.feedback.masteryChanges).toEqual([
      expect.objectContaining({ conceptId, previous: 5, mastery: 4, became: "InProgress" }),
    ]);
  }
  // Only Reviews ask about Mastered Concepts.
  for (const { exercise } of turns.slice(0, 10).filter(({ exercise }) => !exercise.review)) {
    expect(["FR", "DE"]).not.toContain(flagOf(exercise.game.prompt));
  }
});

test("across many seeded Sessions, low-Mastery Concepts come up more often than high-Mastery ones", async () => {
  const low = ["FR", "DE", "BE"];
  const high = ["CH", "ES", "IT"];
  const counts = { low: 0, high: 0 };
  for (let seed = 0; seed < 20; seed++) {
    const turns = await runScenario((client) => playSession(client, "learner"), {
      seed: String(seed),
      mastery: { learner: [...inProgress(low, 0), ...inProgress(high, 4)] },
    });
    for (const { exercise } of turns) {
      counts[low.includes(flagOf(exercise.game.prompt)) ? "low" : "high"]++;
    }
  }

  expect(counts.low).toBeGreaterThan(2 * counts.high);
});
