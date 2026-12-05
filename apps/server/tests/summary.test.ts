import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { countryName, flagOf, playSession, runScenario, textOf, type Turn } from "./harness.ts";

/** The Session summary, from the answer that finished the Session. */
const summaryOf = (turns: ReadonlyArray<Turn>) => {
  const last = turns[turns.length - 1]!.answered.next;
  if (last._tag !== "Finished") throw new Error("The Session did not finish");
  return last.summary;
};

test("first-try accuracy ignores Retries: one wrong answer out of 10 is 90%", async () => {
  let answers = 0;
  const turns = await runScenario((client) =>
    playSession(client, "learner", (exercise) => {
      // The third answer is wrong; its Retry, at the end, is right.
      const correct = ++answers !== 3;
      const right = countryName(flagOf(exercise.game.prompt));
      return exercise.game.options.find((option) => (textOf(option.face) === right) === correct)!
        .id;
    }),
  );

  expect(turns).toHaveLength(11);
  expect(summaryOf(turns).firstTry).toEqual({ correct: 9, total: 10, accuracy: 90 });
});

test("Course progress counts Mastered, In progress and Unseen Concepts, overall and per Lesson", async () => {
  const progress = await runScenario(
    (client) => client.progress.course({ params: { learnerId: "learner" } }),
    {
      mastery: {
        learner: [
          { conceptId: "FR/flag", mastery: 5 },
          { conceptId: "DE/flag", mastery: 2 },
          { conceptId: "ES/flag", mastery: 0 },
          { conceptId: "IT/flag", mastery: 5 },
          { conceptId: "PT/flag", mastery: 5 },
        ],
        "someone-else": [{ conceptId: "BE/flag", mastery: 5 }],
      },
    },
  );

  expect(progress).toEqual({
    mastered: 3,
    inProgress: 2,
    unseen: 2,
    lessons: [
      { lessonId: "west", title: "Ouest", mastered: 1, inProgress: 1, unseen: 2 },
      { lessonId: "south", title: "Sud", mastered: 2, inProgress: 1, unseen: 0 },
    ],
  });
});

test("the summary lists exactly the Concepts introduced and the Concepts newly Mastered, and the Course progress after the Session", async () => {
  const reviewed = new Set<string>();
  const { turns, progress } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const turns = yield* playSession(client, "learner", (exercise) => {
          const country = flagOf(exercise.game.prompt);
          // Each Review is answered wrong once, then right on its Retry.
          const correct = !exercise.review || reviewed.has(country);
          if (exercise.review) reviewed.add(country);
          const right = countryName(country);
          return exercise.game.options.find(
            (option) => (textOf(option.face) === right) === correct,
          )!.id;
        });
        const progress = yield* client.progress.course({ params: { learnerId: "learner" } });
        return { turns, progress };
      }),
    {
      // France is one right answer from Mastered; Germany is Mastered, so it gets a Review,
      // drops back on the wrong answer and is Mastered again after its Retry: not new.
      mastery: {
        learner: [
          { conceptId: "FR/flag", mastery: 4 },
          { conceptId: "DE/flag", mastery: 5 },
        ],
      },
    },
  );

  const asked = turns.map(({ exercise }) => flagOf(exercise.game.prompt));
  expect(asked).toContain("FR");
  expect(reviewed).toContain("DE");
  const summary = summaryOf(turns);
  expect(summary.introduced).toEqual([
    { conceptId: "BE/flag", name: "Belgique (drapeau)" },
    { conceptId: "CH/flag", name: "Suisse (drapeau)" },
    { conceptId: "ES/flag", name: "Espagne (drapeau)" },
  ]);
  expect(summary.newlyMastered).toEqual([{ conceptId: "FR/flag", name: "France (drapeau)" }]);
  expect(summary.courseProgress).toEqual(progress);
});
