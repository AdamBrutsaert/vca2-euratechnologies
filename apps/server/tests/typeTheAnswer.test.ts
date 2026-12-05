import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { choose, type Direction, fixtureCourseId, lessonOf, read, runScenario } from "./harness.ts";

/**
 * Plays a Session about one Concept, far enough along for Recall Games, and
 * types `text` into the first type the answer Exercise asked in `direction`.
 */
const typeIn = (conceptId: string, direction: Direction, text: string) =>
  runScenario(
    (client) =>
      Effect.gen(function* () {
        const { sessionId, exercise: first } = yield* client.sessions.start({
          payload: {
            learnerId: "learner",
            courseId: fixtureCourseId,
            lessonId: lessonOf(conceptId.split("/")[0]!),
          },
        });
        let exercise = first;
        for (;;) {
          const reading = read(exercise);
          const typing = reading.game === "TypeAnswer" && reading.direction === direction;
          const answered = yield* client.sessions.answer({
            params: { sessionId },
            payload: {
              exerciseId: exercise.id,
              answer: typing ? { _tag: "TypeAnswer", text } : choose(exercise, true),
            },
          });
          if (typing) return answered.feedback;
          if (answered.next._tag === "Finished") throw new Error("Nothing to type in");
          exercise = answered.next.exercise;
        }
      }),
    {
      tuning: { newConceptsPerSession: 0, sessionLength: 30 },
      mastery: { learner: [{ conceptId, mastery: 3 }] },
      completed: { learner: ["west", "south"] },
    },
  );

const verdicts = (conceptId: string, direction: Direction, texts: ReadonlyArray<string>) =>
  Promise.all(
    texts.map(async (text) => {
      const { verdict, watchSpelling } = await typeIn(conceptId, direction, text);
      return { text, verdict, watchSpelling };
    }),
  );

test("case, accents, hyphens, spaces, apostrophes and a leading article are ignored, and alternative names are accepted", async () => {
  const texts = ["etats unis", "USA", "Les États-Unis", "etats-unis d'amerique"];

  expect(await verdicts("US/flag", "flag-to-name", texts)).toEqual(
    texts.map((text) => ({ text, verdict: "correct", watchSpelling: undefined })),
  );
});

test("any official capital is accepted, and a wrong one is corrected with the capital shown", async () => {
  const texts = ["Sucre", "la paz", "Lima"];

  expect(await verdicts("BO/capital", "country-to-capital", texts)).toEqual([
    { text: "Sucre", verdict: "correct", watchSpelling: undefined },
    { text: "la paz", verdict: "correct", watchSpelling: undefined },
    { text: "Lima", verdict: "wrong", watchSpelling: undefined },
  ]);
  const wrong = await typeIn("BO/capital", "country-to-capital", "Lima");
  expect(wrong.correctAnswer).toEqual({ _tag: "Text", text: "Sucre" });
});

test("one typo on a long name is accepted with the right spelling to watch; two typos, or one on a short name, are not", async () => {
  expect(await verdicts("US/flag", "flag-to-name", ["Etats-Unix", "Etats-Unxx"])).toEqual([
    { text: "Etats-Unix", verdict: "correct", watchSpelling: "États-Unis" },
    { text: "Etats-Unxx", verdict: "wrong", watchSpelling: undefined },
  ]);
  expect(await verdicts("BO/capital", "country-to-capital", ["La Pas"])).toEqual([
    { text: "La Pas", verdict: "wrong", watchSpelling: undefined },
  ]);
});

test("any official language of a country, or one of its alternative names, is accepted when typed, and a wrong one is corrected with them all", async () => {
  const texts = ["Romanche", "l’italien", "francais", "alemand", "anglais"];

  expect(await verdicts("CH/language", "country-to-language", texts)).toEqual([
    { text: "Romanche", verdict: "correct", watchSpelling: undefined },
    { text: "l’italien", verdict: "correct", watchSpelling: undefined },
    { text: "francais", verdict: "correct", watchSpelling: undefined },
    { text: "alemand", verdict: "correct", watchSpelling: "allemand" },
    { text: "anglais", verdict: "wrong", watchSpelling: undefined },
  ]);
  expect(await verdicts("BE/language", "country-to-language", ["flamand"])).toEqual([
    { text: "flamand", verdict: "correct", watchSpelling: undefined },
  ]);
  const wrong = await typeIn("CH/language", "country-to-language", "anglais");
  expect(wrong.correctAnswer).toEqual({
    _tag: "Languages",
    names: ["allemand", "français", "italien", "romanche"],
  });
});
