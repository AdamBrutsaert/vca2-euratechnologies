import type { Exercise } from "@vca2/contracts";
import { expect, test } from "vite-plus/test";
import type { TuningShape } from "../src/Tuning.ts";
import {
  languagesOf,
  matchItems,
  multipleChoice,
  playSession,
  read,
  rightOptionId,
  runScenario,
  textOf,
} from "./harness.ts";

const mastered = (codes: ReadonlyArray<string>, kinds: ReadonlyArray<string>) =>
  codes.flatMap((code) => kinds.map((kind) => ({ conceptId: `${code}/${kind}`, mastery: 5 })));

test("a language Concept is introduced right after its country's location Concept, showing the country and all its languages", async () => {
  const turns = await runScenario((client) => playSession(client, "learner"), {
    mastery: {
      learner: [
        ...mastered(["FR", "DE", "BE"], ["flag", "capital", "location", "language"]),
        ...mastered(["CH"], ["flag", "capital"]),
      ],
    },
  });

  const introductions = turns.flatMap(({ exercise }) => exercise.introductions);
  // Switzerland is the last country of the Lesson.
  expect(introductions.map(({ conceptId }) => conceptId)).toEqual(["CH/location", "CH/language"]);
  expect(introductions[1]).toEqual({
    conceptId: "CH/language",
    heading: "Nouvelles langues officielles",
    fact: { _tag: "Languages", names: ["allemand", "français", "italien", "romanche"] },
    subject: { _tag: "Text", text: "Suisse" },
    context: { _tag: "Flag", countryCode: "CH" },
  });
  const languageTurn = turns.find(({ exercise }) =>
    exercise.introductions.some(({ conceptId }) => conceptId === "CH/language"),
  )!;
  expect(languageTurn.answered.feedback.masteryChanges).toEqual([
    expect.objectContaining({ conceptId: "CH/language", name: "Suisse (langues officielles)" }),
  ]);
});

/**
 * Plays seeded Sessions practising Switzerland's languages, with every
 * country sharing one of them already seen, and returns every Exercise asked
 * about them.
 */
const swissLanguageExercises = async (tuning: Partial<TuningShape> = {}) => {
  const exercises: Array<Exercise> = [];
  for (let seed = 0; seed < 6; seed++) {
    const turns = await runScenario((client) => playSession(client, "learner"), {
      seed: String(seed),
      tuning: { newConceptsPerSession: 0, reviewsPerSession: { min: 0, max: 0 }, ...tuning },
      mastery: {
        learner: [
          { conceptId: "CH/language", mastery: 1 },
          ...mastered(["FR", "DE", "BE", "IT", "ES"], ["flag"]),
        ],
      },
    });
    // Leaves out the Review from another Lesson, of an already Mastered flag.
    exercises.push(
      ...turns.filter(({ exercise }) => !exercise.review).map(({ exercise }) => exercise),
    );
  }
  return exercises;
};

test("multiple choice asks for one official language of a country, or for the one country among the options where a language is official", async () => {
  const exercises = await swissLanguageExercises();

  const byDirection = new Map<string, Array<Exercise>>();
  for (const exercise of exercises) {
    const { conceptId, direction } = read(exercise);
    expect(conceptId).toBe("CH/language");
    byDirection.set(direction, [...(byDirection.get(direction) ?? []), exercise]);
  }
  expect([...byDirection.keys()].sort()).toEqual(["country-to-language", "language-to-country"]);
  for (const exercise of exercises) {
    const { options } = multipleChoice(exercise);
    expect(options).toHaveLength(4);
    // Exactly one option is right: wrong ones are never official in the country, nor countries where the language is.
    expect(rightOptionId(exercise)).toBeDefined();
  }
  // The language asked about may be any of Switzerland's, shared ones included.
  const prompts = byDirection
    .get("language-to-country")!
    .map((exercise) => textOf(multipleChoice(exercise).prompt));
  expect(new Set(prompts).size).toBeGreaterThan(1);
});

test("match pairs pairs countries with one of their languages, never two countries sharing a language", async () => {
  const withLanguages = ["FR", "DE", "BE", "CH", "ES", "IT", "PT", "US"];
  const paired: Array<ReadonlyArray<string>> = [];
  for (let seed = 0; seed < 6; seed++) {
    const turns = await runScenario((client) => playSession(client, "learner"), {
      seed: String(seed),
      tuning: { newConceptsPerSession: 0, matchPairsShare: 1 },
      mastery: {
        learner: withLanguages.map((code) => ({ conceptId: `${code}/language`, mastery: 2 })),
      },
      completed: { learner: ["west", "south"] },
    });
    for (const { exercise } of turns) {
      if (exercise.game._tag !== "MatchPairs") continue;
      // `matchItems` fails unless each country pairs with exactly one of its languages.
      paired.push(Object.keys(matchItems(exercise)));
    }
  }

  expect(paired.length).toBeGreaterThan(0);
  for (const countries of paired) {
    const languages = countries.flatMap(languagesOf);
    expect(new Set(languages).size, countries.join(", ")).toBe(languages.length);
  }
  // Switzerland shares its languages with four countries, but still gets paired.
  expect(paired.some((countries) => countries.includes("CH"))).toBe(true);
});

test("language Concepts are never asked on the map, even once Recall Games are unlocked", async () => {
  const games = new Set<string>();
  for (let seed = 0; seed < 6; seed++) {
    const turns = await runScenario((client) => playSession(client, "learner"), {
      seed: String(seed),
      tuning: { newConceptsPerSession: 0 },
      mastery: {
        learner: ["FR", "DE", "CH"].map((code) => ({ conceptId: `${code}/language`, mastery: 3 })),
      },
    });
    for (const { exercise } of turns) games.add(exercise.game._tag);
  }

  expect(games).toContain("TypeAnswer");
  expect(games).not.toContain("PickOnMap");
});
