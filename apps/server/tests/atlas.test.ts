import type { Answer, Exercise, Face } from "@vca2/contracts";
import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { atlasInCatalogue } from "../src/atlas.ts";
import { runScenario } from "./harness.ts";

test("the Atlas Courses are tagged Géographie first, and a département is first introduced on the map of France", async () => {
  const { courses, introduction } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const started = yield* client.sessions.start({
          payload: { learnerId: "learner", courseId: "fr-departements", lessonId: "ile-de-france" },
        });
        return {
          courses: yield* client.courses.list(),
          introduction: started.exercise.introductions[0],
        };
      }),
    { courses: atlasInCatalogue },
  );

  expect(courses.map(({ title, tags }) => [title, tags[0].title])).toEqual(
    [
      "Départements français",
      "Régions de France",
      "Fleuves, montagnes et mers",
      "États-Unis",
      "Canada",
      "Allemagne",
      "Espagne",
      "Italie",
      "Suisse",
      "Australie",
      "Brésil",
      "Mexique",
    ].map((title) => [title, "Géographie"]),
  );
  expect(introduction).toEqual({
    conceptId: "FR-75/location",
    heading: "Nouveau département sur la carte",
    fact: { _tag: "Map", map: "fr-departements", place: "FR-75" },
    subject: { _tag: "Text", text: "Paris" },
    description: expect.stringContaining("petite couronne"),
  });
});

/** Text a Face shows, or nothing for a picture. */
const textOf = (face: Face) => (face._tag === "Text" ? face.text : "");

/**
 * Plays the Ain's number, known well enough for Recall Games, answering every
 * multiple choice right, until it is asked to type it: then types `typed`.
 */
const typeAinNumber = (typed: string) =>
  runScenario(
    (client) =>
      Effect.gen(function* () {
        const { sessionId, exercise: first } = yield* client.sessions.start({
          payload: {
            learnerId: "learner",
            courseId: "fr-departements",
            lessonId: "auvergne-rhone-alpes",
          },
        });
        let exercise: Exercise = first;
        for (;;) {
          const { game } = exercise;
          const typing = game._tag === "TypeAnswer" && textOf(game.prompt) === "Ain";
          // Only the Ain is due, so its Games are multiple choices or typed answers.
          const answer: Answer =
            game._tag === "MultipleChoice"
              ? {
                  _tag: "MultipleChoice",
                  optionId: game.options.find(({ face }) => ["01", "Ain"].includes(textOf(face)))!
                    .id,
                }
              : game._tag === "TypeAnswer"
                ? {
                    _tag: "TypeAnswer",
                    text: typing ? typed : textOf(game.prompt) === "01" ? "Ain" : "01",
                  }
                : { _tag: "TypeAnswer", text: "" };
          const answered = yield* client.sessions.answer({
            params: { sessionId },
            payload: { exerciseId: exercise.id, answer },
          });
          if (typing) return { instruction: game.instruction, feedback: answered.feedback };
          if (answered.next._tag === "Finished") throw new Error("Never asked to type it");
          exercise = answered.next.exercise;
        }
      }),
    {
      courses: atlasInCatalogue,
      tuning: { newConceptsPerSession: 0, sessionLength: 30 },
      mastery: { learner: [{ conceptId: "FR-01/number", mastery: 3 }] },
    },
  );

test("a département's number may be typed without its leading zero, but one digit off is wrong", async () => {
  const right = await typeAinNumber("1");
  expect(right.instruction).toBe("Quel est le numéro de ce département ?");
  expect(right.feedback.verdict).toBe("correct");

  const wrong = await typeAinNumber("11");
  expect(wrong.feedback).toMatchObject({
    verdict: "wrong",
    correctAnswer: { _tag: "Text", text: "01" },
  });
});
