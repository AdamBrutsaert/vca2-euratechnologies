import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import {
  answerExercise,
  choose,
  conceptOf,
  playSession,
  read,
  runScenario,
  type Turn,
  fixtureCourseId,
} from "./harness.ts";

const inProgress = (codes: ReadonlyArray<string>, mastery = 1, kind = "flag") =>
  codes.map((code) => ({ conceptId: `${code}/${kind}`, mastery }));

const introducedIn = (turns: ReadonlyArray<Turn>) =>
  turns.flatMap(({ exercise }) => exercise.introductions.map(({ conceptId }) => conceptId));

test("with 6 Concepts In progress a Session introduces none; with 5 it introduces one", async () => {
  const { six, five } = await runScenario(
    (client) => Effect.all({ six: playSession(client, "six"), five: playSession(client, "five") }),
    {
      mastery: {
        // All in the first Lesson: the limit counts a Lesson's own Concepts.
        six: [...inProgress(["FR", "DE", "BE", "CH"]), ...inProgress(["FR", "DE"], 1, "capital")],
        five: [...inProgress(["FR", "DE", "BE", "CH"]), ...inProgress(["FR"], 1, "capital")],
      },
    },
  );

  expect(introducedIn(six)).toEqual([]);
  expect(introducedIn(five)).toHaveLength(1);
});

test("flag and capital Concepts are introduced in the Lesson's order, each with its own Introduction and Description, skipping those already seen", async () => {
  const turns = await runScenario(
    (client) => playSession(client, "learner", undefined, { lessonId: "south" }),
    {
      mastery: {
        // Mastered, so they don't take In-progress slots.
        learner: inProgress(["ES"], 5, "location"),
      },
      completed: { learner: ["west"] },
    },
  );

  // Spain's location is seen already; Italy comes next in the Lesson.
  expect(introducedIn(turns)).toEqual(["ES/flag", "ES/capital", "IT/flag"]);

  const introductions = turns.flatMap(({ exercise }) => exercise.introductions);
  expect(introductions.find(({ conceptId }) => conceptId === "ES/flag")).toEqual({
    conceptId: "ES/flag",
    heading: "Nouveau drapeau",
    fact: { _tag: "Flag", countryCode: "ES" },
    subject: { _tag: "Text", text: "Espagne" },
    description: "Le jaune et le rouge viennent des anciens royaumes de Castille et d’Aragon.",
  });
  expect(introductions.find(({ conceptId }) => conceptId === "ES/capital")).toEqual({
    conceptId: "ES/capital",
    heading: "Nouvelle capitale",
    fact: { _tag: "Text", text: "Madrid" },
    subject: { _tag: "Text", text: "Espagne" },
    context: { _tag: "Flag", countryCode: "ES" },
    description: "Construite au centre du pays, elle abrite le musée du Prado.",
  });
  const capitalTurn = turns.find(({ exercise }) => conceptOf(exercise) === "ES/capital")!;
  expect(capitalTurn.answered.feedback.masteryChanges).toEqual([
    expect.objectContaining({ conceptId: "ES/capital", name: "Espagne (capitale)" }),
  ]);
});

test("reaching Mastery 5 makes a Concept Mastered, the feedback says so, and Mastery stops there", async () => {
  const feedbacks = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const started = yield* client.sessions.start({
          payload: { learnerId: "learner", courseId: fixtureCourseId, lessonId: "west" },
        });
        const feedbacks = [];
        let exercise = started.exercise;
        for (;;) {
          const answered = yield* answerExercise(client, started.sessionId, exercise, true);
          feedbacks.push(answered.feedback);
          if (answered.next._tag === "Finished") return feedbacks;
          exercise = answered.next.exercise;
        }
      }),
    {
      // Three Exercises about France alone, which is at Mastery 3.
      tuning: { sessionLength: 3, newConceptsPerSession: 0 },
      mastery: { learner: inProgress(["FR"], 3) },
    },
  );

  const change = (previous: number, mastery: number, became: string | null) => [
    { conceptId: "FR/flag", name: "France (drapeau)", previous, mastery, became },
  ];
  expect(feedbacks.map(({ masteryChanges }) => masteryChanges)).toEqual([
    change(3, 4, null),
    change(4, 5, "Mastered"),
    // Capped at the threshold, so one wrong Review always drops it back to In progress.
    change(5, 5, null),
  ]);
});

test("a Session includes 1–2 Reviews of Mastered Concepts, and a wrong Review drops the Concept back to In progress", async () => {
  const reviewed = new Set<string>();
  const turns = await runScenario(
    (client) =>
      playSession(client, "learner", (exercise) => {
        const concept = conceptOf(exercise);
        // Each Review is answered wrong once, then right on its Retry.
        const correct = !exercise.review || reviewed.has(concept);
        if (exercise.review) reviewed.add(concept);
        return choose(exercise, correct);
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
    const conceptId = conceptOf(exercise);
    expect(["FR/flag", "DE/flag"]).toContain(conceptId);
    expect(answered.feedback.masteryChanges).toEqual([
      expect.objectContaining({ conceptId, previous: 5, mastery: 4, became: "InProgress" }),
    ]);
  }
  // Only Reviews ask about Mastered Concepts.
  for (const { exercise } of turns.slice(0, 10).filter(({ exercise }) => !exercise.review)) {
    expect(["FR/flag", "DE/flag"]).not.toContain(conceptOf(exercise));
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
      counts[low.includes(read(exercise).country) ? "low" : "high"]++;
    }
  }

  expect(counts.low).toBeGreaterThan(2 * counts.high);
});
