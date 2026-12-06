import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { choose, fixtureCourseId, playSession, read, runScenario, type Turn } from "./harness.ts";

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
      return choose(exercise, ++answers !== 3);
    }),
  );

  expect(turns).toHaveLength(11);
  expect(summaryOf(turns).firstTry).toEqual({ correct: 9, total: 10, accuracy: 90 });
});

test("Course progress counts Mastered, In progress and Unseen Concepts, overall and per Lesson", async () => {
  const progress = await runScenario(
    (client) =>
      client.progress.course({
        params: { learnerId: "learner", courseId: fixtureCourseId },
        query: {},
      }),
    {
      mastery: {
        learner: [
          { conceptId: "FR/flag", mastery: 5 },
          { conceptId: "FR/capital", mastery: 1 },
          { conceptId: "DE/flag", mastery: 2 },
          { conceptId: "ES/flag", mastery: 0 },
          { conceptId: "IT/flag", mastery: 5 },
          { conceptId: "IT/capital", mastery: 5 },
          { conceptId: "PT/capital", mastery: 5 },
        ],
        "someone-else": [{ conceptId: "BE/flag", mastery: 5 }],
      },
    },
  );

  expect(progress).toEqual({
    // Three Concepts per country: its flag, its capital and its location.
    mastered: 4,
    inProgress: 3,
    unseen: 20,
    lessons: [
      { lessonId: "west", title: "Ouest", mastered: 1, inProgress: 2, unseen: 9 },
      { lessonId: "south", title: "Sud", mastered: 3, inProgress: 1, unseen: 5 },
      { lessonId: "americas", title: "Amériques", mastered: 0, inProgress: 0, unseen: 6 },
    ].map((counts) => ({
      ...counts,
      prerequisites: expect.anything(),
      locked: expect.anything(),
      completed: expect.anything(),
      // Checked in prerequisites.test.ts.
      concepts: expect.anything(),
    })),
    // Checked in dailyGoal.test.ts.
    dailyGoal: expect.anything(),
    // Checked in xp.test.ts.
    xp: expect.anything(),
    // Checked in rumble.test.ts.
    rumbleAvailable: expect.anything(),
  });
});

test("the summary lists exactly the Concepts introduced and the Concepts newly Mastered, the Lessons Completed and opened, and the Course progress after the Session", async () => {
  const reviewed = new Set<string>();
  const { turns, progress } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const turns = yield* playSession(client, "learner", (exercise) => {
          const { conceptId } = read(exercise);
          // Each Review is answered wrong once, then right on its Retry.
          const correct = !exercise.review || reviewed.has(conceptId);
          if (exercise.review) reviewed.add(conceptId);
          return choose(exercise, correct);
        });
        const progress = yield* client.progress.course({
          params: { learnerId: "learner", courseId: fixtureCourseId },
          query: {},
        });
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

  const asked = turns.map(({ exercise }) => read(exercise).conceptId);
  expect(asked).toContain("FR/flag");
  expect(reviewed).toContain("DE/flag");
  const summary = summaryOf(turns);
  expect(summary.introduced).toEqual([
    { conceptId: "FR/capital", name: "France (capitale)" },
    { conceptId: "FR/location", name: "France (carte)" },
    { conceptId: "DE/capital", name: "Allemagne (capitale)" },
  ]);
  expect(summary.newlyMastered).toEqual([{ conceptId: "FR/flag", name: "France (drapeau)" }]);
  // France's flag alone Completes no Lesson, so none opens.
  expect(summary.lessonsCompleted).toEqual([]);
  expect(summary.lessonsOpened).toEqual([]);
  expect(summary.courseProgress).toEqual(progress);
});
