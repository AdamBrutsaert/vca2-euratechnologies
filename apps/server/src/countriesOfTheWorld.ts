import type { Introduction } from "@vca2/contracts";
import type { Capital, CountriesOfTheWorld, Country, FactKind } from "@vca2/course";
import type { CourseShape, ExerciseTemplate } from "./Course.ts";

/**
 * The Pays du monde adapter: turns countries into Fact Concepts and knows
 * how each Fact kind is introduced and asked.
 */

const conceptId = (country: Country, kind: FactKind): string => `${country.code}/${kind}`;

/** The Facts of each country, in the order they are introduced. */
const factKinds: ReadonlyArray<FactKind> = ["flag", "capital", "location"];

interface FactKindAdapter {
  /** How the Fact kind is named after the country, as in "France (drapeau)". */
  readonly name: (country: Country) => string;
  readonly introduction: (country: Country) => Omit<Introduction, "conceptId">;
  readonly exerciseTemplates: (country: Country) => ReadonlyArray<ExerciseTemplate>;
}

const flag = (country: Country) => ({ _tag: "Flag", countryCode: country.code }) as const;
const map = (country: Country) => ({ _tag: "Map", countryCode: country.code }) as const;
const countryName = (country: Country) => ({ _tag: "Text", text: country.name }) as const;
/** The capital shown to the Learner: the first official one. */
const capitalName = (country: Country) =>
  ({ _tag: "Text", text: country.capitals[0].name }) as const;

/** Every name the Learner may type for the country. */
const countryNames = (country: Country) => [country.name, ...country.alternativeNames] as const;
/** Every name the Learner may type for one of the capitals: the first's name and alternatives lead. */
const capitalNames = (capitals: readonly [Capital, ...Array<Capital>]) => {
  const [first, ...others] = capitals;
  return [
    first.name,
    ...first.alternativeNames,
    ...others.flatMap((other) => [other.name, ...other.alternativeNames]),
  ] as const;
};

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
        accepted: capitalNames(country.capitals),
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
};

export const countriesOfTheWorldCourse = (content: CountriesOfTheWorld): CourseShape => {
  const facts = new Map<string, { readonly country: Country; readonly kind: FactKind }>();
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
      return adapters[kind].exerciseTemplates(country);
    },
  };
};
