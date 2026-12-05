import type { Introduction } from "@vca2/contracts";
import type { Capital, Country, FactKind, FlagsAndCapitals, Language } from "@vca2/course";
import type { CourseShape, ExerciseTemplate } from "./Course.ts";

/**
 * The Flags & capitals adapter: turns countries into Fact Concepts and knows
 * how each Fact kind is introduced and asked.
 */

const conceptId = (country: Country, kind: FactKind): string => `${country.code}/${kind}`;

/** The Facts of each country, in the order they are introduced. */
const factKinds: ReadonlyArray<FactKind> = ["flag", "capital", "location", "language"];

/** What a Fact kind may know about the rest of the Course. */
interface Content {
  /** The countries where a language is official. */
  readonly officialIn: (language: Language) => ReadonlyArray<Country>;
}

interface FactKindAdapter {
  /** How the Fact kind is named after the country, as in "France (drapeau)". */
  readonly name: (country: Country) => string;
  readonly introduction: (country: Country) => Omit<Introduction, "conceptId">;
  readonly exerciseTemplates: (
    country: Country,
    content: Content,
  ) => ReadonlyArray<ExerciseTemplate>;
}

const flag = (country: Country) => ({ _tag: "Flag", countryCode: country.code }) as const;
const map = (country: Country) => ({ _tag: "Map", countryCode: country.code }) as const;
const countryName = (country: Country) => ({ _tag: "Text", text: country.name }) as const;
/** The capital shown to the Learner: the first official one. */
const capitalName = (country: Country) =>
  ({ _tag: "Text", text: country.capitals[0].name }) as const;

/** Every name the Learner may type for the country. */
const countryNames = (country: Country) => [country.name, ...country.alternativeNames] as const;
/** Every name the Learner may type for one of `named`: the first's name and alternatives lead. */
const typedNames = (named: readonly [Capital | Language, ...Array<Capital | Language>]) => {
  const [first, ...others] = named;
  return [
    first.name,
    ...first.alternativeNames,
    ...others.flatMap((other) => [other.name, ...other.alternativeNames]),
  ] as const;
};

const languageName = (language: Language) => ({ _tag: "Text", text: language.name }) as const;
const languageNames = (country: Country) =>
  ({ _tag: "Languages", names: country.languages.map((language) => language.name) }) as const;
/** How the language Fact is worded: plural when the country has several. */
const languagesWording = (country: Country) =>
  country.languages.length > 1
    ? { name: "langues officielles", heading: "Nouvelles langues officielles" }
    : { name: "langue officielle", heading: "Nouvelle langue officielle" };

const adapters: Record<FactKind, FactKindAdapter> = {
  flag: {
    name: () => "drapeau",
    introduction: (country) => ({
      heading: "Nouveau drapeau",
      fact: flag(country),
      subject: countryName(country),
    }),
    exerciseTemplates: (country) => [
      {
        game: "MultipleChoice",
        key: "flag-to-name",
        instruction: "À quel pays appartient ce drapeau\u202f?",
        prompt: flag(country),
        answer: countryName(country),
      },
      {
        game: "MultipleChoice",
        key: "name-to-flag",
        instruction: "Quel est le drapeau de ce pays\u202f?",
        prompt: countryName(country),
        answer: flag(country),
      },
      {
        game: "MatchPairs",
        key: "flag-pairs",
        instruction: "Associe chaque drapeau à son pays",
        prompt: flag(country),
        answer: countryName(country),
      },
      {
        game: "TypeAnswer",
        key: "flag-to-typed-name",
        instruction: "À quel pays appartient ce drapeau\u202f?",
        prompt: flag(country),
        answer: countryName(country),
        accepted: countryNames(country),
      },
    ],
  },
  capital: {
    name: () => "capitale",
    introduction: (country) => ({
      heading: "Nouvelle capitale",
      fact: capitalName(country),
      subject: countryName(country),
      context: flag(country),
    }),
    exerciseTemplates: (country) => [
      {
        game: "MultipleChoice",
        key: "country-to-capital",
        instruction: "Quelle est la capitale de ce pays\u202f?",
        prompt: countryName(country),
        answer: capitalName(country),
      },
      {
        game: "MultipleChoice",
        key: "capital-to-country",
        instruction: "Cette ville est la capitale de quel pays\u202f?",
        prompt: capitalName(country),
        answer: countryName(country),
      },
      {
        game: "MatchPairs",
        key: "capital-pairs",
        instruction: "Associe chaque pays à sa capitale",
        prompt: countryName(country),
        answer: capitalName(country),
      },
      {
        game: "TypeAnswer",
        key: "country-to-typed-capital",
        instruction: "Quelle est la capitale de ce pays\u202f?",
        prompt: countryName(country),
        answer: capitalName(country),
        // Any official capital counts.
        accepted: typedNames(country.capitals),
      },
      {
        game: "TypeAnswer",
        key: "capital-to-typed-country",
        instruction: "Cette ville est la capitale de quel pays\u202f?",
        prompt: capitalName(country),
        answer: countryName(country),
        accepted: countryNames(country),
      },
    ],
  },
  location: {
    name: () => "carte",
    introduction: (country) => ({
      heading: "Nouveau pays sur la carte",
      fact: map(country),
      subject: countryName(country),
      context: flag(country),
    }),
    exerciseTemplates: (country) => [
      {
        game: "MultipleChoice",
        key: "map-to-name",
        instruction: "Quel est ce pays\u202f?",
        prompt: map(country),
        answer: countryName(country),
      },
      {
        game: "MultipleChoice",
        key: "name-to-map",
        instruction: "Où se trouve ce pays\u202f?",
        prompt: countryName(country),
        answer: map(country),
      },
      {
        game: "PickOnMap",
        key: "name-to-picked-map",
        instruction: "Où se trouve ce pays\u202f?",
        prompt: countryName(country),
        answer: map(country),
      },
    ],
  },
  language: {
    name: (country) => languagesWording(country).name,
    introduction: (country) => ({
      heading: languagesWording(country).heading,
      fact: languageNames(country),
      subject: countryName(country),
      context: flag(country),
    }),
    // Pick on a map is never used: a language may be official in many countries.
    exerciseTemplates: (country, content) => {
      const languages = country.languages;
      const ownLanguages = languages.map(languageName);
      return [
        // One variant per language: any of them may be the right option.
        ...languages.map((language): ExerciseTemplate => ({
          game: "MultipleChoice",
          key: "country-to-language",
          instruction: "Quelle est une langue officielle de ce pays\u202f?",
          prompt: countryName(country),
          answer: languageName(language),
          rightAnswers: ownLanguages,
        })),
        ...languages.map((language): ExerciseTemplate => ({
          game: "MultipleChoice",
          key: "language-to-country",
          instruction: "Dans quel pays cette langue est-elle officielle\u202f?",
          prompt: languageName(language),
          answer: countryName(country),
          rightAnswers: content.officialIn(language).map(countryName),
        })),
        {
          game: "MatchPairs",
          key: "language-pairs",
          instruction: "Associe chaque pays à une de ses langues officielles",
          prompt: countryName(country),
          answer: languageName(languages[0]),
          rightAnswers: ownLanguages,
        },
        {
          game: "TypeAnswer",
          key: "country-to-typed-language",
          instruction: "Cite une langue officielle de ce pays",
          prompt: countryName(country),
          answer: languageNames(country),
          // Any official language counts.
          accepted: typedNames(country.languages),
        },
      ];
    },
  },
};

export const flagsAndCapitalsCourse = (content: FlagsAndCapitals): CourseShape => {
  const facts = new Map<string, { readonly country: Country; readonly kind: FactKind }>();
  const countries = content.lessons.flatMap((lesson) => lesson.countries);
  const officialIn = (language: Language) =>
    countries.filter((country) =>
      country.languages.some((official) => official.name === language.name),
    );
  const lessons = content.lessons.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    prerequisites: lesson.prerequisites ?? [],
    conceptIds: lesson.countries.flatMap((country) =>
      factKinds.map((kind) => {
        const id = conceptId(country, kind);
        facts.set(id, { country, kind });
        return id;
      }),
    ),
  }));

  const factOf = (id: string) => {
    const fact = facts.get(id);
    if (fact === undefined) throw new Error(`Unknown Concept ${id}`);
    return fact;
  };

  return {
    lessons,
    name: (id) => {
      const { country, kind } = factOf(id);
      return `${country.name} (${adapters[kind].name(country)})`;
    },
    subject: (id) => factOf(id).country.code,
    introduction: (id) => {
      const { country, kind } = factOf(id);
      return { conceptId: id, ...adapters[kind].introduction(country) };
    },
    exerciseTemplates: (id) => {
      const { country, kind } = factOf(id);
      return adapters[kind].exerciseTemplates(country, { officialIn });
    },
  };
};
