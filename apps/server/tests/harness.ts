import {
  type Answer,
  type AnsweredExercise,
  Api,
  type Exercise,
  type Face,
  type Game,
} from "@vca2/contracts";
import type { FlagsAndCapitals } from "@vca2/course";
import { Duration, Effect, Layer, Random } from "effect";
import { HttpServer } from "effect/http";
import { HttpApiTest } from "effect/http-api";
import { TestClock } from "effect/testing";
import { ProgressLive, SessionsLive } from "../src/app.ts";
import { Course } from "../src/Course.ts";
import { ProgressStore, type SeededRow } from "../src/ProgressStore.ts";
import { Tuning, type TuningShape, defaultTuning } from "../src/Tuning.ts";

/**
 * A small Course: three Lessons, nine countries, each with a flag and a
 * capital Concept. The last Lesson has a name with accents and alternative
 * names, a country with several capitals, and a capital starting with an article.
 */
export const fixtureCourse: FlagsAndCapitals = {
  lessons: [
    {
      id: "west",
      title: "Ouest",
      countries: [
        {
          code: "FR",
          name: "France",
          alternativeNames: [],
          capitals: [{ name: "Paris", alternativeNames: [] }],
        },
        {
          code: "DE",
          name: "Allemagne",
          alternativeNames: [],
          capitals: [{ name: "Berlin", alternativeNames: [] }],
        },
        {
          code: "BE",
          name: "Belgique",
          alternativeNames: [],
          capitals: [{ name: "Bruxelles", alternativeNames: [] }],
        },
        {
          code: "CH",
          name: "Suisse",
          alternativeNames: [],
          capitals: [{ name: "Berne", alternativeNames: [] }],
        },
      ],
    },
    {
      id: "south",
      title: "Sud",
      countries: [
        {
          code: "ES",
          name: "Espagne",
          alternativeNames: [],
          capitals: [{ name: "Madrid", alternativeNames: [] }],
        },
        {
          code: "IT",
          name: "Italie",
          alternativeNames: [],
          capitals: [{ name: "Rome", alternativeNames: [] }],
        },
        {
          code: "PT",
          name: "Portugal",
          alternativeNames: [],
          capitals: [{ name: "Lisbonne", alternativeNames: [] }],
        },
      ],
    },
    {
      id: "americas",
      title: "Amériques",
      countries: [
        {
          code: "US",
          name: "États-Unis",
          alternativeNames: ["USA", "US", "États-Unis d’Amérique"],
          capitals: [{ name: "Washington", alternativeNames: ["Washington DC"] }],
        },
        {
          code: "BO",
          name: "Bolivie",
          alternativeNames: [],
          capitals: [
            { name: "Sucre", alternativeNames: [] },
            { name: "La Paz", alternativeNames: [] },
          ],
        },
      ],
    },
  ],
};

const fixtureCountries = fixtureCourse.lessons.flatMap((lesson) => lesson.countries);

export const fixtureNames = fixtureCountries.map((country) => country.name);

export const countryName = (code: string): string => {
  const country = fixtureCountries.find((candidate) => candidate.code === code);
  if (country === undefined) throw new Error(`No country ${code} in the fixture Course`);
  return country.name;
};

const makeClient = HttpApiTest.groups(Api, ["sessions", "progress"]);
export type Client = Effect.Success<typeof makeClient>;

/**
 * When every scenario starts, on the `TestClock`: noon UTC on 15 January 2026.
 * Move time from there with `TestClock.adjust`.
 */
export const scenarioStart = Date.UTC(2026, 0, 15, 12);

/** The time `days` days before the scenario starts, to seed answer times with. */
export const daysAgo = (days: number): number =>
  scenarioStart - Duration.toMillis(Duration.days(days));

export interface Scenario {
  /** Mastery rows already stored, per Learner ID, optionally with answer times. */
  readonly mastery?: Record<string, ReadonlyArray<SeededRow>>;
  readonly seed?: string;
  /** Overrides some tuning numbers. */
  readonly tuning?: Partial<TuningShape>;
}

/**
 * Match pairs is off unless a scenario turns it on, so Sessions stay made of
 * Exercises about one Concept for the tests that read them one at a time.
 */
const harnessTuning: TuningShape = { ...defaultTuning, matchPairsShare: 0 };

/**
 * Runs a test program against the sessions and progress API, with the fixture Course, an
 * in-memory Progress store, a seeded Random and a `TestClock` set to
 * {@link scenarioStart}. The program may also read the same Progress store.
 */
export const runScenario = <A, E>(
  program: (client: Client) => Effect.Effect<A, E, ProgressStore>,
  scenario: Scenario = {},
): Promise<A> =>
  Effect.andThen(TestClock.setTime(scenarioStart), Effect.flatMap(makeClient, program)).pipe(
    Effect.provide(
      Layer.mergeAll(SessionsLive, ProgressLive, HttpServer.layerServices).pipe(
        Layer.provideMerge(
          Layer.mergeAll(
            Course.layer(fixtureCourse),
            ProgressStore.layerMemory(scenario.mastery ?? {}),
          ),
        ),
      ),
    ),
    Effect.provideService(Tuning, { ...harnessTuning, ...scenario.tuning }),
    Random.withSeed(scenario.seed ?? "seed"),
    Effect.provide(TestClock.layer()),
    Effect.scoped,
    Effect.runPromise,
  );

/** The country a flag-shaped Face shows. */
export const flagOf = (face: Face): string => {
  if (face._tag !== "Flag") throw new Error(`Expected a flag, got ${face._tag}`);
  return face.countryCode;
};

export const textOf = (face: Face): string => {
  if (face._tag !== "Text") throw new Error(`Expected text, got ${face._tag}`);
  return face.text;
};

/** The fixture country a Face stands for: its flag, its map, its name or its capital. */
export const countryOf = (face: Face): string => {
  if (face._tag === "Flag" || face._tag === "Map") return face.countryCode;
  const country = fixtureCountries.find(
    (candidate) =>
      candidate.name === face.text || candidate.capitals.some(({ name }) => name === face.text),
  );
  if (country === undefined) throw new Error(`No country shows as ${face.text}`);
  return country.code;
};

/** The Lesson a fixture country belongs to. */
export const lessonOf = (code: string): string =>
  fixtureCourse.lessons.find((lesson) => lesson.countries.some((c) => c.code === code))!.id;

export type Direction =
  | "flag-to-name"
  | "name-to-flag"
  | "country-to-capital"
  | "capital-to-country"
  | "map-to-name"
  | "name-to-map";

/** What an Exercise asks, read the way a Learner who knows the fixture Course would. */
export interface Reading {
  readonly conceptId: string;
  readonly country: string;
  readonly direction: Direction;
  readonly game: Game["_tag"];
}

export const read = (exercise: Exercise): Reading => {
  const { game } = exercise;
  // Match pairs asks about several Concepts: read it with `matchItems`.
  if (game._tag === "MatchPairs") throw new Error("Expected an Exercise about one Concept");
  const { prompt } = game;
  const country = countryOf(prompt);
  const direction: Direction =
    game._tag === "PickOnMap"
      ? "name-to-map"
      : prompt._tag === "Flag"
        ? "flag-to-name"
        : prompt._tag === "Map"
          ? "map-to-name"
          : game._tag === "MultipleChoice" && game.options[0]!.face._tag === "Flag"
            ? "name-to-flag"
            : game._tag === "MultipleChoice" && game.options[0]!.face._tag === "Map"
              ? "name-to-map"
              : fixtureNames.includes(prompt.text)
                ? "country-to-capital"
                : "capital-to-country";
  const kind = {
    "flag-to-name": "flag",
    "name-to-flag": "flag",
    "country-to-capital": "capital",
    "capital-to-country": "capital",
    "map-to-name": "location",
    "name-to-map": "location",
  }[direction];
  return { conceptId: `${country}/${kind}`, country, direction, game: game._tag };
};

/** The Concept an Exercise asks about. */
export const conceptOf = (exercise: Exercise): string => read(exercise).conceptId;

/** The Exercise's multiple choice data; fails on any other Game. */
export const multipleChoice = (exercise: Exercise) => {
  const { game } = exercise;
  if (game._tag !== "MultipleChoice") throw new Error(`Expected multiple choice, got ${game._tag}`);
  return game;
};

/** The ID of a multiple choice Exercise's right option. */
export const rightOptionId = (exercise: Exercise): string => {
  const { country } = read(exercise);
  const right = multipleChoice(exercise).options.filter(
    (option) => countryOf(option.face) === country,
  );
  if (right.length !== 1) throw new Error(`Expected one right option, got ${right.length}`);
  return right[0]!.id;
};

/** The item IDs of a match pairs Exercise, per country: its prompt side (left) and answer side (right). */
export const matchItems = (
  exercise: Exercise,
): Record<string, { readonly prompt: string; readonly answer: string }> => {
  if (exercise.game._tag !== "MatchPairs") throw new Error(`Expected match pairs`);
  const { left, right } = exercise.game;
  return Object.fromEntries(
    left.map((item) => {
      const country = countryOf(item.face);
      const answer = right.find((other) => countryOf(other.face) === country);
      if (answer === undefined) throw new Error(`Nothing pairs with ${country}`);
      return [country, { prompt: item.id, answer: answer.id }];
    }),
  );
};

/** Answers right, or wrong (in match pairs: one wrong pairing first), whatever the Game. */
export const choose = (exercise: Exercise, correct: boolean): Answer => {
  const { game } = exercise;
  switch (game._tag) {
    case "MultipleChoice": {
      const right = rightOptionId(exercise);
      const optionId = game.options.find((option) => (option.id === right) === correct)!.id;
      return { _tag: "MultipleChoice", optionId };
    }
    case "TypeAnswer": {
      const { country, direction } = read(exercise);
      const named = fixtureCountries.find((candidate) => candidate.code === country)!;
      const text = direction === "country-to-capital" ? named.capitals[0].name : named.name;
      return { _tag: "TypeAnswer", text: correct ? text : "Atlantide" };
    }
    case "PickOnMap": {
      const { country } = read(exercise);
      const other = fixtureCountries.find((candidate) => candidate.code !== country)!;
      return { _tag: "PickOnMap", countryCode: correct ? country : other.code };
    }
    case "MatchPairs": {
      const items = Object.values(matchItems(exercise));
      const attempts = items.map((item) => ({ first: item.prompt, second: item.answer }));
      if (!correct) attempts.unshift({ first: items[0]!.prompt, second: items[1]!.answer });
      return { _tag: "MatchPairs", attempts };
    }
  }
};

export interface Turn {
  readonly exercise: Exercise;
  readonly answered: AnsweredExercise;
}

/**
 * Starts a Session and answers every Exercise until it finishes, picking
 * with what `pick` returns (the right answer by default). Sends `timeZone`
 * when given.
 */
export const playSession = (
  client: Client,
  learnerId: string,
  pick: (exercise: Exercise) => Answer = (exercise) => choose(exercise, true),
  timeZone?: string,
) =>
  Effect.gen(function* () {
    const zone = timeZone === undefined ? {} : { timeZone };
    const started = yield* client.sessions.start({ payload: { learnerId, ...zone } });
    const turns: Array<Turn> = [];
    let exercise = started.exercise;
    while (turns.length < 100) {
      const answered = yield* client.sessions.answer({
        params: { sessionId: started.sessionId },
        payload: {
          exerciseId: exercise.id,
          answer: pick(exercise),
          ...zone,
        },
      });
      turns.push({ exercise, answered });
      if (answered.next._tag === "Finished") return turns;
      exercise = answered.next.exercise;
    }
    throw new Error("The Session never finished");
  });

/** Answers an Exercise right or wrong, on purpose. */
export const answerExercise = (
  client: Client,
  sessionId: string,
  exercise: Exercise,
  correct: boolean,
) =>
  client.sessions.answer({
    params: { sessionId },
    payload: {
      exerciseId: exercise.id,
      answer: choose(exercise, correct),
    },
  });

/** The stored Mastery of one Concept, or undefined when it is Unseen. */
export const storedMastery = Effect.fn("storedMastery")(function* (
  learnerId: string,
  conceptId: string,
) {
  const rows = yield* (yield* ProgressStore).read(learnerId);
  return rows.find((row) => row.conceptId === conceptId)?.mastery;
});
