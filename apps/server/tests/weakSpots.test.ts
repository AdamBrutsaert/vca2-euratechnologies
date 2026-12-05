import type { Exercise } from "@vca2/contracts";
import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import type { SeededRow } from "../src/ProgressStore.ts";
import {
  answerExercise,
  conceptOf,
  countryOf,
  daysAgo,
  playSession,
  runScenario,
  fixtureCourseId,
} from "./harness.ts";

/** Every Concept an Exercise asks about: one, or each one paired in match pairs. */
const conceptsIn = (exercise: Exercise): ReadonlyArray<string> => {
  const { game } = exercise;
  if (game._tag !== "MatchPairs") return [conceptOf(exercise)];
  const kind = game.left.some((item) => item.face._tag === "Flag")
    ? "flag"
    : game.left.some((item) => item.face._tag === "Map")
      ? "location"
      : "capital";
  return game.left.map((item) => `${countryOf(item.face)}/${kind}`);
};

const inProgress = (conceptId: string, mastery = 1): SeededRow => ({ conceptId, mastery });
const mastered = (conceptId: string) => ({ conceptId, mastery: 5 });

test("a Weak spots Session asks only about In progress Concepts, with no Introductions and no Reviews", async () => {
  const weak = ["FR/flag", "DE/flag", "BE/flag", "CH/flag", "ES/flag"];
  const turns = await runScenario(
    (client) => playSession(client, "learner", undefined, { kind: "WeakSpots" }),
    {
      // Match pairs on whenever possible, to check it pairs no Mastered Concept in.
      tuning: { matchPairsShare: 1 },
      mastery: {
        learner: [
          ...weak.map((id) => inProgress(id)),
          ...["IT/flag", "PT/flag", "US/flag", "BO/flag"].map(mastered),
        ],
      },
      completed: { learner: ["west", "south"] },
    },
  );

  expect(turns.length).toBeGreaterThan(0);
  expect(turns.some(({ exercise }) => exercise.game._tag === "MatchPairs")).toBe(true);
  for (const { exercise } of turns) {
    expect(exercise.introductions).toEqual([]);
    expect(exercise.review).toBe(false);
    for (const conceptId of conceptsIn(exercise)) expect(weak).toContain(conceptId);
  }
});

/** The Concept of a Weak spots Session's first Exercise. */
const firstWeakSpot = (rows: ReadonlyArray<SeededRow>) =>
  runScenario(
    (client) =>
      client.sessions
        .start({ payload: { learnerId: "learner", courseId: fixtureCourseId, kind: "WeakSpots" } })
        .pipe(Effect.map(({ exercise }) => conceptOf(exercise))),
    // Every Lesson open, so their Concepts can be practised.
    { mastery: { learner: rows }, completed: { learner: ["west", "south"] } },
  );

test("a Concept answered wrong just now comes before ones with the same Mastery never answered wrong", async () => {
  const first = await firstWeakSpot([
    ...["FR/flag", "DE/flag", "BE/flag", "CH/flag", "ES/flag"].map((id) => inProgress(id, 2)),
    { ...inProgress("BO/flag", 2), lastWrongAt: daysAgo(0) },
  ]);

  expect(first).toBe("BO/flag");
});

test("a mistake older than the recency window weighs nothing", async () => {
  // A mistake within the window outranks one Mastery point; one past it doesn't.
  const rows = (wrongDaysAgo: number) => [
    inProgress("FR/flag", 1),
    { ...inProgress("BO/flag", 2), lastWrongAt: daysAgo(wrongDaysAgo) },
  ];

  expect(await firstWeakSpot(rows(1))).toBe("BO/flag");
  expect(await firstWeakSpot(rows(8))).toBe("FR/flag");
});

test("with few In progress Concepts the Session is shorter, and none goes past the per-Concept cap", async () => {
  // Default tuning: 10 Exercises a Session, at most 4 per Concept.
  const turns = await runScenario(
    (client) => playSession(client, "learner", undefined, { kind: "WeakSpots" }),
    { mastery: { learner: [inProgress("FR/flag"), inProgress("DE/capital", 3)] } },
  );

  const asked = turns.map(({ exercise }) => conceptOf(exercise));
  expect(asked.filter((id) => id === "FR/flag")).toHaveLength(4);
  expect(asked.filter((id) => id === "DE/capital")).toHaveLength(4);
  expect(asked).toHaveLength(8);
});

test("starting a Weak spots Session with nothing In progress is refused", async () => {
  const error = await runScenario(
    (client) =>
      Effect.flip(
        client.sessions.start({
          payload: { learnerId: "learner", courseId: fixtureCourseId, kind: "WeakSpots" },
        }),
      ),
    { mastery: { learner: [mastered("FR/flag")] } },
  );

  expect(error._tag).toBe("NothingInProgress");
});

test("a wrong answer in a quit Session still counts as a recent mistake in the next Weak spots Session", async () => {
  const first = await runScenario(
    (client) =>
      Effect.gen(function* () {
        // A regular Session: FR/flag is introduced and answered right, then DE/flag answered wrong.
        const started = yield* client.sessions.start({
          payload: { learnerId: "learner", courseId: fixtureCourseId, lessonId: "west" },
        });
        let exercise = started.exercise;
        while (true) {
          const wrong = conceptOf(exercise) === "DE/flag";
          const answered = yield* answerExercise(client, started.sessionId, exercise, !wrong);
          if (wrong || answered.next._tag === "Finished") break;
          exercise = answered.next.exercise;
        }
        // Quit: the Session is left unfinished.
        const weakSpots = yield* client.sessions.start({
          payload: { learnerId: "learner", courseId: fixtureCourseId, kind: "WeakSpots" },
        });
        return conceptOf(weakSpots.exercise);
      }),
    {
      tuning: { newConceptsPerSession: 1 },
      // DE/flag drops to Mastery 2 and FR/flag rises to 1: only the mistake puts DE/flag first.
      mastery: { learner: [inProgress("DE/flag", 3)] },
    },
  );

  expect(first).toBe("DE/flag");
});
