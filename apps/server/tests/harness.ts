import { type Answer, type AnsweredExercise, Api, type Exercise, type Face } from "@vca2/contracts";
import type { FlagsAndCapitals } from "@vca2/course";
import { Effect, Layer, Random } from "effect";
import { HttpServer } from "effect/http";
import { HttpApiTest } from "effect/http-api";
import { ProgressLive, SessionsLive } from "../src/app.ts";
import { Course } from "../src/Course.ts";
import { ProgressStore, type MasteryRow } from "../src/ProgressStore.ts";
import { Tuning, type TuningShape, defaultTuning } from "../src/Tuning.ts";

/** A small Course: two Lessons, seven countries, each with a flag and a capital Concept. */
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

export interface Scenario {
  /** Mastery rows already stored, per Learner ID. */
  readonly mastery?: Record<string, ReadonlyArray<MasteryRow>>;
  readonly seed?: string;
  /** Overrides some tuning numbers. */
  readonly tuning?: Partial<TuningShape>;
}

/**
 * Runs a test program against the sessions and progress API, with the fixture Course, an
 * in-memory Progress store and a seeded Random. The program may also read
 * the same Progress store.
 */
/**
 * Match pairs is off unless a scenario turns it on, so Sessions stay
 * multiple choice for the tests that read one option at a time.
 */
const harnessTuning: TuningShape = { ...defaultTuning, matchPairsShare: 0 };

export const runScenario = <A, E>(
  program: (client: Client) => Effect.Effect<A, E, ProgressStore>,
  scenario: Scenario = {},
): Promise<A> =>
  Effect.flatMap(makeClient, program).pipe(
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

/** The fixture country a Face stands for: its flag, its name or its capital. */
export const countryOf = (face: Face): string => {
  if (face._tag === "Flag") return face.countryCode;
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
  | "capital-to-country";

/** What an Exercise asks, read the way a Learner who knows the fixture Course would. */
export interface Reading {
  readonly conceptId: string;
  readonly country: string;
  readonly direction: Direction;
  /** The ID of the right option. */
  readonly rightOptionId: string;
}

export const read = (exercise: Exercise): Reading => {
  const { prompt, options } = multipleChoice(exercise);
  const country = countryOf(prompt);
  const direction: Direction =
    prompt._tag === "Flag"
      ? "flag-to-name"
      : options[0]!.face._tag === "Flag"
        ? "name-to-flag"
        : fixtureNames.includes(prompt.text)
          ? "country-to-capital"
          : "capital-to-country";
  const kind = direction === "flag-to-name" || direction === "name-to-flag" ? "flag" : "capital";
  const right = options.filter((option) => countryOf(option.face) === country);
  if (right.length !== 1) throw new Error(`Expected one right option, got ${right.length}`);
  return { conceptId: `${country}/${kind}`, country, direction, rightOptionId: right[0]!.id };
};

/** The Concept an Exercise asks about. */
export const conceptOf = (exercise: Exercise): string => read(exercise).conceptId;

/** The Game of a multiple choice Exercise. */
export const multipleChoice = (exercise: Exercise) => {
  if (exercise.game._tag !== "MultipleChoice") throw new Error(`Expected multiple choice`);
  return exercise.game;
};

/** Picks the right option, or a wrong one. */
export const choose = (exercise: Exercise, correct: boolean): string => {
  const { rightOptionId } = read(exercise);
  return multipleChoice(exercise).options.find(
    (option) => (option.id === rightOptionId) === correct,
  )!.id;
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

/** Answers any Exercise right, or wrong (in match pairs: one wrong pairing first). */
export const answerFor = (exercise: Exercise, correct: boolean): Answer => {
  if (exercise.game._tag === "MultipleChoice") {
    return { _tag: "MultipleChoice", optionId: choose(exercise, correct) };
  }
  const items = Object.values(matchItems(exercise));
  const attempts = items.map((item) => ({ first: item.prompt, second: item.answer }));
  if (!correct) attempts.unshift({ first: items[0]!.prompt, second: items[1]!.answer });
  return { _tag: "MatchPairs", attempts };
};

export interface Turn {
  readonly exercise: Exercise;
  readonly answered: AnsweredExercise;
}

/**
 * Starts a Session and answers every Exercise until it finishes, picking
 * the option `pick` returns (the right one by default).
 */
export const playSession = (
  client: Client,
  learnerId: string,
  pick: (exercise: Exercise) => string = (exercise) => choose(exercise, true),
) =>
  Effect.gen(function* () {
    const started = yield* client.sessions.start({ payload: { learnerId } });
    const turns: Array<Turn> = [];
    let exercise = started.exercise;
    while (turns.length < 100) {
      const answered = yield* client.sessions.answer({
        params: { sessionId: started.sessionId },
        payload: {
          exerciseId: exercise.id,
          answer:
            exercise.game._tag === "MultipleChoice"
              ? { _tag: "MultipleChoice", optionId: pick(exercise) }
              : answerFor(exercise, true),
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
      answer: answerFor(exercise, correct),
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
