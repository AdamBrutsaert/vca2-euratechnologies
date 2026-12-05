import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { choose, fixtureCourseId, read, runScenario } from "./harness.ts";

/**
 * Plays a Session about where the United States are, far enough along for
 * Recall Games, and taps `place` on the first pick on a map Exercise.
 */
const pickUnitedStates = (place: string) =>
  runScenario(
    (client) =>
      Effect.gen(function* () {
        const { sessionId, exercise: first } = yield* client.sessions.start({
          payload: { learnerId: "learner", courseId: fixtureCourseId, lessonId: "americas" },
        });
        let exercise = first;
        for (;;) {
          const picking = exercise.game._tag === "PickOnMap";
          const answered = yield* client.sessions.answer({
            params: { sessionId },
            payload: {
              exerciseId: exercise.id,
              answer: picking ? { _tag: "PickOnMap", place } : choose(exercise, true),
            },
          });
          if (picking) return { exercise, feedback: answered.feedback };
          if (answered.next._tag === "Finished") throw new Error("Nothing to pick on a map");
          exercise = answered.next.exercise;
        }
      }),
    {
      tuning: { newConceptsPerSession: 0, sessionLength: 30 },
      mastery: { learner: [{ conceptId: "US/location", mastery: 3 }] },
      completed: { learner: ["west", "south"] },
    },
  );

test("pick on a map asks for a country by name; tapping it is right, tapping any other is wrong, and the feedback shows it on the map", async () => {
  const right = await pickUnitedStates("US");
  expect(right.exercise.game).toEqual({
    _tag: "PickOnMap",
    instruction: "Où se trouve ce pays ?",
    prompt: { _tag: "Text", text: "États-Unis" },
    map: "world",
  });
  expect(read(right.exercise).conceptId).toBe("US/location");
  expect(right.feedback.verdict).toBe("correct");

  const wrong = await pickUnitedStates("BO");
  expect(wrong.feedback).toMatchObject({
    verdict: "wrong",
    correctAnswer: { _tag: "Map", map: "world", place: "US" },
    solution: { _tag: "PickOnMap", place: "US" },
  });
});
