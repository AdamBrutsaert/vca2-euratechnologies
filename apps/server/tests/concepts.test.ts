import { expect, test } from "vite-plus/test";
import { runScenario } from "./harness.ts";

test("the Concepts met lists, in one request, every Concept introduced in every Course, in Course then Lesson order, never an Unseen one", async () => {
  const met = await runScenario(
    (client) => client.progress.concepts({ params: { learnerId: "learner" } }),
    {
      mastery: {
        learner: [
          { conceptId: "ES/flag", mastery: 1 },
          { conceptId: "FR/capital", mastery: 5 },
        ],
      },
    },
  );

  expect(met).toEqual([
    {
      courseId: "flags-and-capitals",
      lessonId: "west",
      lessonTitle: expect.any(String),
      concept: expect.objectContaining({
        conceptId: "FR/capital",
        status: "Mastered",
        name: "France (capitale)",
      }),
    },
    {
      courseId: "flags-and-capitals",
      lessonId: "south",
      lessonTitle: expect.any(String),
      concept: expect.objectContaining({
        conceptId: "ES/flag",
        status: "InProgress",
        name: "Espagne (drapeau)",
      }),
    },
  ]);
});
