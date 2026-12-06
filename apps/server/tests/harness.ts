import {
  type Answer,
  type AnsweredExercise,
  Api,
  type Exercise,
  type Face,
  type Game,
  type SessionKind,
} from "@vca2/contracts";
import type { CountriesOfTheWorld, FactKind } from "@vca2/course";
import { Context, Duration, Effect, Layer, Option, Random, Ref } from "effect";
import { HttpServer } from "effect/http";
import { HttpApiTest } from "effect/http-api";
import { TestClock } from "effect/testing";
import { AccountNames } from "../src/AccountNames.ts";
import { AccountStore } from "../src/AccountStore.ts";
import { BestRumbleStore } from "../src/BestRumbleStore.ts";
import {
  AchievementsLive,
  CoursesLive,
  LeaguesLive,
  ProgressLive,
  SessionsLive,
  TipsLive,
} from "../src/app.ts";
import { AchievementStore } from "../src/AchievementStore.ts";
import { LessonCompletedStore } from "../src/LessonCompletedStore.ts";
import { type Course, Courses } from "../src/Course.ts";
import { CurrentAccount, CurrentLearner } from "../src/CurrentLearner.ts";
import { countriesOfTheWorldCourse } from "../src/countriesOfTheWorld.ts";
import { LeagueStore } from "../src/LeagueStore.ts";
import { ProgressStore, type SeededRow } from "../src/ProgressStore.ts";
import { SessionStore } from "../src/SessionStore.ts";
import { TipStore } from "../src/TipStore.ts";
import { Tuning, type TuningShape, defaultTuning } from "../src/Tuning.ts";
import { XpStore } from "../src/XpStore.ts";

/**
 * A small Course: three Lessons, nine countries, each with a flag, a capital
 * and a location Concept. West is open from the start, South needs West, and
 * Americas needs both. The last Lesson has a name with accents and alternative
 * names, a country with several capitals, and a capital starting with an article.
 */
export const fixtureCourse: CountriesOfTheWorld = {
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
          descriptions: {
            flag: "Le bleu et le rouge de Paris encadrent le blanc de la royauté.",
            capital: "La Seine traverse la ville, de la tour Eiffel à Notre-Dame.",
            location: "À l’ouest de l’Europe, entre l’Atlantique et la Méditerranée.",
          },
        },
        {
          code: "DE",
          name: "Allemagne",
          alternativeNames: [],
          capitals: [{ name: "Berlin", alternativeNames: [] }],
          descriptions: {
            flag: "Ses trois bandes reprennent les couleurs des uniformes des volontaires de 1813.",
            capital: "Son mur a coupé la ville en deux pendant la guerre froide.",
            location: "Au cœur de l’Europe, entre la mer du Nord et les Alpes.",
          },
        },
        {
          code: "BE",
          name: "Belgique",
          alternativeNames: [],
          capitals: [{ name: "Bruxelles", alternativeNames: [] }],
          descriptions: {
            flag: "Ses trois bandes verticales reprennent les couleurs du duché de Brabant.",
            capital: "Elle accueille les grandes institutions de l’Union européenne.",
            location: "Petit pays entre la France, les Pays-Bas et l’Allemagne.",
          },
        },
        {
          code: "CH",
          name: "Suisse",
          alternativeNames: [],
          capitals: [{ name: "Berne", alternativeNames: [] }],
          descriptions: {
            flag: "Sa croix blanche sur fond rouge vient du canton de Schwytz.",
            capital: "Une ville fédérale au bord de l’Aar, dont l’ours est l’emblème.",
            location: "Au milieu des Alpes, sans accès à la mer.",
          },
        },
      ],
    },
    {
      id: "south",
      title: "Sud",
      prerequisites: ["west"],
      countries: [
        {
          code: "ES",
          name: "Espagne",
          alternativeNames: [],
          capitals: [{ name: "Madrid", alternativeNames: [] }],
          descriptions: {
            flag: "Le jaune et le rouge viennent des anciens royaumes de Castille et d’Aragon.",
            capital: "Construite au centre du pays, elle abrite le musée du Prado.",
            location: "Elle occupe la plus grande part de la péninsule Ibérique.",
          },
        },
        {
          code: "IT",
          name: "Italie",
          alternativeNames: [],
          capitals: [{ name: "Rome", alternativeNames: [] }],
          descriptions: {
            flag: "Le vert, le blanc et le rouge s’inspirent du drapeau tricolore français.",
            capital: "La Ville éternelle, avec son Colisée et ses fontaines.",
            location: "Une botte qui plonge dans la Méditerranée.",
          },
        },
        {
          code: "PT",
          name: "Portugal",
          alternativeNames: [],
          capitals: [{ name: "Lisbonne", alternativeNames: [] }],
          descriptions: {
            flag: "Le vert de l’espoir et le rouge des révolutionnaires portent ses armoiries.",
            capital: "Bâtie sur sept collines au bord du Tage.",
            location: "À l’extrême ouest de la péninsule Ibérique, face à l’Atlantique.",
          },
        },
      ],
    },
    {
      id: "americas",
      title: "Amériques",
      prerequisites: ["west", "south"],
      countries: [
        {
          code: "US",
          name: "États-Unis",
          alternativeNames: ["USA", "US", "États-Unis d’Amérique"],
          capitals: [{ name: "Washington", alternativeNames: ["Washington DC"] }],
          descriptions: {
            flag: "Ses treize bandes rappellent les treize colonies fondatrices, ses étoiles les États.",
            capital: "Le Capitole et la Maison-Blanche y siègent.",
            location: "Entre le Canada et le Mexique, d’un océan à l’autre.",
          },
        },
        {
          code: "BO",
          name: "Bolivie",
          alternativeNames: [],
          capitals: [
            { name: "Sucre", alternativeNames: [] },
            { name: "La Paz", alternativeNames: [] },
          ],
          descriptions: {
            flag: "Le rouge, le jaune et le vert disent le courage, les richesses et la nature.",
            capital: "Une ville coloniale blanche, où siège le pouvoir judiciaire.",
            location: "Au cœur de l’Amérique du Sud, sur les hauts plateaux des Andes.",
          },
        },
      ],
    },
  ],
};

/** The fixture Course's ID in the catalogue. */
export const fixtureCourseId = "flags-and-capitals";

/** The fixture Course, as the catalogue lists it. */
export const fixtureCatalogueCourse: Course = {
  id: fixtureCourseId,
  title: "Pays du monde",
  look: { icon: "globe", tags: [{ title: "Géographie", color: "sky" }] },
  ...countriesOfTheWorldCourse(fixtureCourse),
};

const fixtureCountries = fixtureCourse.lessons.flatMap((lesson) => lesson.countries);

export const fixtureNames = fixtureCountries.map((country) => country.name);

export const countryName = (code: string): string => {
  const country = fixtureCountries.find((candidate) => candidate.code === code);
  if (country === undefined) throw new Error(`No country ${code} in the fixture Course`);
  return country.name;
};

/** A Concept's Description in the fixture Course, e.g. `descriptionOf("FR/flag")`. */
export const descriptionOf = (conceptId: string): string => {
  const [code, kind] = conceptId.split("/") as [string, FactKind];
  const country = fixtureCountries.find((candidate) => candidate.code === code);
  if (country === undefined) throw new Error(`No country ${code} in the fixture Course`);
  return country.descriptions[kind];
};

const makeClient = HttpApiTest.groups(Api, [
  "sessions",
  "progress",
  "courses",
  "achievements",
  "leagues",
  "tips",
]);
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
  /** Lesson IDs of the fixture Course already Completed, per Learner ID. */
  readonly completed?: Record<string, ReadonlyArray<string>>;
  readonly seed?: string;
  /** Overrides some tuning numbers. */
  readonly tuning?: Partial<TuningShape>;
  /** The Course catalogue; only the fixture Course by default. */
  readonly courses?: ReadonlyArray<Course>;
}

/** The Account the fake {@link CurrentAccount} says every request is signed in to; none at first. */
class SignedIn extends Context.Service<SignedIn, Ref.Ref<Option.Option<string>>>()(
  "tests/SignedIn",
) {
  static readonly layer = Layer.effect(SignedIn, Ref.make(Option.none<string>()));
}

/** The fake current Account: whatever the scenario last signed in to, whatever the request. */
const CurrentAccountFake = Layer.effect(
  CurrentAccount,
  Effect.gen(function* () {
    const signedIn = yield* SignedIn;
    return CurrentAccount.of({ accountId: Ref.get(signedIn) });
  }),
);

/** The fake Account names: every Account goes by its ID, e.g. "ada". */
const AccountNamesFake = Layer.succeed(
  AccountNames,
  AccountNames.of({
    namesOf: (accountIds) => Effect.succeed(new Map(accountIds.map((id) => [id, id] as const))),
  }),
);

/** From now on, every request of the scenario is signed in to this Account (Better Auth's user ID). */
export const signInAs = Effect.fn("signInAs")(function* (accountId: string) {
  yield* Ref.set(yield* SignedIn, Option.some(accountId));
});

/** From now on, every request of the scenario is anonymous. */
export const signOut = Effect.gen(function* () {
  yield* Ref.set(yield* SignedIn, Option.none());
});

/**
 * Match pairs is off unless a scenario turns it on, so Sessions stay made of
 * Exercises about one Concept for the tests that read them one at a time.
 */
const harnessTuning: TuningShape = { ...defaultTuning, matchPairsShare: 0 };

/**
 * Runs a test program against the sessions, progress, courses and
 * achievements API, with a catalogue holding the fixture Course, in-memory
 * Progress, Session, XP, Achievement and Lesson Completed stores, a seeded Random and a `TestClock` set to
 * {@link scenarioStart}. The program may also read the same Progress store.
 * Requests are anonymous until the program calls {@link signInAs}.
 */
export const runScenario = <A, E>(
  program: (client: Client) => Effect.Effect<A, E, ProgressStore | SignedIn>,
  scenario: Scenario = {},
): Promise<A> =>
  Effect.andThen(TestClock.setTime(scenarioStart), Effect.flatMap(makeClient, program)).pipe(
    Effect.provide(
      Layer.mergeAll(
        SessionsLive,
        ProgressLive,
        CoursesLive,
        AchievementsLive,
        LeaguesLive,
        TipsLive,
        HttpServer.layerServices,
      ).pipe(
        Layer.provide(CurrentLearner.layer),
        Layer.provide(
          Layer.mergeAll(CurrentAccountFake, AccountStore.layerMemory, AccountNamesFake),
        ),
        Layer.provideMerge(
          Layer.mergeAll(
            Courses.layer(scenario.courses ?? [fixtureCatalogueCourse]),
            ProgressStore.layerMemory(scenario.mastery ?? {}),
            SessionStore.layerMemory,
            XpStore.layerMemory,
            AchievementStore.layerMemory,
            LessonCompletedStore.layerMemory(
              Object.fromEntries(
                Object.entries(scenario.completed ?? {}).map(([learnerId, lessonIds]) => [
                  learnerId,
                  lessonIds.map((lessonId) => ({ courseId: fixtureCourseId, lessonId })),
                ]),
              ),
            ),
            LeagueStore.layerMemory,
            TipStore.layerMemory,
            BestRumbleStore.layerMemory,
            SignedIn.layer,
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
  if (face._tag === "Flag") return face.countryCode;
  if (face._tag === "Map") return face.place;
  const text = textOf(face);
  const country = fixtureCountries.find(
    (candidate) => candidate.name === text || candidate.capitals.some(({ name }) => name === text),
  );
  if (country === undefined) throw new Error(`No country shows as ${text}`);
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

const kindOf: Record<Direction, string> = {
  "flag-to-name": "flag",
  "name-to-flag": "flag",
  "country-to-capital": "capital",
  "capital-to-country": "capital",
  "map-to-name": "location",
  "name-to-map": "location",
};

/** What an Exercise asks, read the way a Learner who knows the fixture Course would. */
export interface Reading {
  readonly conceptId: string;
  readonly country: string;
  readonly direction: Direction;
  readonly game: Game["_tag"];
}

/** The ID of each option of a multiple choice Exercise that answers it right. */
const rightOptionIds = (game: Game, country: string) => {
  if (game._tag !== "MultipleChoice") return [];
  return game.options
    .filter((option) => countryOf(option.face) === country)
    .map((option) => option.id);
};

export const read = (exercise: Exercise): Reading => {
  const { game } = exercise;
  // Match pairs asks about several Concepts: read it with `matchItems`.
  if (game._tag === "MatchPairs") throw new Error("Expected an Exercise about one Concept");
  const { prompt } = game;
  const firstOption = game._tag === "MultipleChoice" ? game.options[0]!.face : undefined;
  const direction: Direction =
    game._tag === "PickOnMap"
      ? "name-to-map"
      : prompt._tag === "Flag"
        ? "flag-to-name"
        : prompt._tag === "Map"
          ? "map-to-name"
          : firstOption?._tag === "Flag"
            ? "name-to-flag"
            : firstOption?._tag === "Map"
              ? "name-to-map"
              : fixtureNames.includes(textOf(prompt))
                ? "country-to-capital"
                : "capital-to-country";
  const country = countryOf(prompt);
  return { conceptId: `${country}/${kindOf[direction]}`, country, direction, game: game._tag };
};

/** The Concept an Exercise asks about. */
export const conceptOf = (exercise: Exercise): string => read(exercise).conceptId;

/** The Exercise's multiple choice data; fails on any other Game. */
export const multipleChoice = (exercise: Exercise) => {
  const { game } = exercise;
  if (game._tag !== "MultipleChoice") throw new Error(`Expected multiple choice, got ${game._tag}`);
  return game;
};

/** The ID of a multiple choice Exercise's right option; fails unless exactly one is right. */
export const rightOptionId = (exercise: Exercise): string => {
  const { country } = read(exercise);
  const right = rightOptionIds(exercise.game, country);
  if (right.length !== 1) throw new Error(`Expected one right option, got ${right.length}`);
  return right[0]!;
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
      const answers = right.filter((other) => countryOf(other.face) === country);
      if (answers.length !== 1) throw new Error(`${answers.length} items pair with ${country}`);
      return [country, { prompt: item.id, answer: answers[0]!.id }];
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
      return { _tag: "PickOnMap", place: correct ? country : other.code };
    }
    case "PlaceInPeriodicTable":
      throw new Error("Pays du monde has no periodic table");
    case "MatchPairs": {
      const items = Object.values(matchItems(exercise));
      const attempts = items.map((item) => ({ first: item.prompt, second: item.answer }));
      if (!correct) attempts.unshift({ first: items[0]!.prompt, second: items[1]!.answer });
      return { _tag: "MatchPairs", attempts };
    }
    case "PlaceOnTimeline":
      throw new Error("Pays du monde has no timeline");
    case "PlaceOnDiagram":
      throw new Error("Pays du monde has no diagram");
  }
};

export interface Turn {
  readonly exercise: Exercise;
  readonly answered: AnsweredExercise;
}

/**
 * Starts a Session of `options.kind` (Regular by default) and answers every
 * Exercise until it finishes, picking with what `pick` returns (the right
 * answer by default), in the fixture Course. A Regular Session is played in
 * `options.lessonId`, the first Lesson ("west") by default. Sends
 * `options.timeZone` when given.
 */
export const playSession = (
  client: Client,
  learnerId: string,
  pick: (exercise: Exercise) => Answer = (exercise) => choose(exercise, true),
  options: {
    readonly kind?: SessionKind;
    readonly lessonId?: string;
    readonly timeZone?: string | undefined;
  } = {},
) =>
  Effect.gen(function* () {
    const { kind = "Regular", lessonId = "west", timeZone } = options;
    const zone = timeZone === undefined ? {} : { timeZone };
    const lesson = kind === "Regular" ? { lessonId } : {};
    const started = yield* client.sessions.start({
      payload: { learnerId, courseId: fixtureCourseId, kind, ...lesson, ...zone },
    });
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
