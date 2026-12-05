import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import {
  conceptOf,
  fixtureCatalogueCourse,
  fixtureCourseId,
  lessonOf,
  playSession,
  runScenario,
  type Turn,
} from "./harness.ts";

const countryOfConcept = (conceptId: string) => conceptId.split("/")[0]!;

test("a Session started in a Lesson introduces and asks only that Lesson's Concepts", async () => {
  const turns = await runScenario(
    (client) => playSession(client, "learner", undefined, { lessonId: "south" }),
    { completed: { learner: ["west"] } },
  );

  const introduced = turns.flatMap(({ exercise }) =>
    exercise.introductions.map(({ conceptId }) => conceptId),
  );
  expect(introduced.length).toBeGreaterThan(0);
  const lessons = turns.map(({ exercise }) => lessonOf(countryOfConcept(conceptOf(exercise))));
  expect(new Set(lessons)).toEqual(new Set(["south"]));
});

const introducedIn = (turns: ReadonlyArray<Turn>) =>
  turns.flatMap(({ exercise }) => exercise.introductions.map(({ conceptId }) => conceptId));

const reviewedIn = (turns: ReadonlyArray<Turn>) =>
  turns.filter(({ exercise }) => exercise.review).map(({ exercise }) => conceptOf(exercise));

test("Concepts In progress up to the limit in one Lesson don't stop another Lesson from introducing new ones", async () => {
  const { west, south } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const west = introducedIn(
          yield* playSession(client, "learner", undefined, { lessonId: "west" }),
        );
        const south = introducedIn(
          yield* playSession(client, "learner", undefined, { lessonId: "south" }),
        );
        return { west, south };
      }),
    {
      tuning: { inProgressCap: 2 },
      completed: { learner: ["west"] },
      // West already has two Concepts In progress: its cap is reached.
      mastery: { learner: ["FR/flag", "DE/flag"].map((conceptId) => ({ conceptId, mastery: 1 })) },
    },
  );

  expect(west).toEqual([]);
  expect(south.length).toBeGreaterThan(0);
});

test("one Review comes from another Lesson when a Concept is Mastered there, none otherwise", async () => {
  const play = (mastered: ReadonlyArray<string>) =>
    runScenario((client) => playSession(client, "learner", undefined, { lessonId: "south" }), {
      mastery: { learner: mastered.map((conceptId) => ({ conceptId, mastery: 5 })) },
      completed: { learner: ["west"] },
    });

  const withOther = reviewedIn(await play(["FR/flag", "DE/capital"]));
  expect(withOther).toHaveLength(1);
  expect(["FR/flag", "DE/capital"]).toContain(withOther[0]);

  expect(reviewedIn(await play([]))).toEqual([]);
});

test("a fully Mastered Lesson starts a Session of Reviews only", async () => {
  const south = fixtureCatalogueCourse.lessons.find(({ id }) => id === "south")!.conceptIds;
  const turns = await runScenario(
    (client) => playSession(client, "learner", undefined, { lessonId: "south" }),
    {
      mastery: {
        learner: [...south, "FR/flag"].map((conceptId) => ({ conceptId, mastery: 5 })),
      },
      completed: { learner: ["west"] },
    },
  );

  expect(turns).toHaveLength(10);
  for (const { exercise } of turns) {
    expect(exercise.review).toBe(true);
    expect(exercise.introductions).toEqual([]);
  }
  // Nine from the Lesson, one from another.
  expect(reviewedIn(turns).filter((id) => id === "FR/flag")).toHaveLength(1);
});

test("an unknown Lesson ID, or none for a Regular Session, is a typed error", async () => {
  const errors = await runScenario((client) =>
    Effect.gen(function* () {
      const start = (lessonId?: string) =>
        client.sessions
          .start({
            payload: {
              learnerId: "learner",
              courseId: fixtureCourseId,
              ...(lessonId === undefined ? {} : { lessonId }),
            },
          })
          .pipe(Effect.flip);
      return [yield* start("atlantis"), yield* start()];
    }),
  );

  expect(errors).toEqual([
    expect.objectContaining({ _tag: "LessonNotFound", lessonId: "atlantis" }),
    expect.objectContaining({ _tag: "LessonNotFound" }),
  ]);
});
