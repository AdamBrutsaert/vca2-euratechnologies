/**
 * The Flags & capitals Course as static, type-checked data.
 *
 * Each country gives one Fact Concept per Fact kind. Lessons are regions,
 * listed in Course order: well-known regions first. The countries of each
 * group of regions live in their own file under `content/`.
 */

import {
  africa,
  africaLanguages,
  middleEast,
  middleEastLanguages,
} from "./content/africaAndMiddleEast.ts";
import {
  americas,
  americasLanguages,
  asia,
  asiaLanguages,
  oceania,
  oceaniaLanguages,
} from "./content/americasAsiaOceania.ts";
import { europe, europeLanguages } from "./content/europe.ts";

/** ISO 3166-1 alpha-2 code, upper case, such as `"FR"`. */
export type CountryCode = string;

/** The kinds of Fact a country has. */
export type FactKind = "flag" | "capital" | "location" | "language";

export interface Capital {
  /** French name, as shown to the Learner. */
  readonly name: string;
  /** Other names a Learner may type for it, such as `"Washington DC"`. */
  readonly alternativeNames: ReadonlyArray<string>;
}

export interface Language {
  /** French name, lower case as in running text, such as `"portugais"`. */
  readonly name: string;
  /** Other names a Learner may type for it, such as `"castillan"`. */
  readonly alternativeNames: ReadonlyArray<string>;
}

export interface Country {
  readonly code: CountryCode;
  /** French name, as shown to the Learner. */
  readonly name: string;
  /** Other names a Learner may type for it, such as `"USA"`. */
  readonly alternativeNames: ReadonlyArray<string>;
  /** Every official capital; the first is the one shown to the Learner. */
  readonly capitals: readonly [Capital, ...Array<Capital>];
  /**
   * Its official languages, the one shown first leading. A country without
   * any yet has no language Fact.
   */
  readonly languages?: readonly [Language, ...Array<Language>];
}

/** The official languages of some countries, by country code. */
export type OfficialLanguages = Readonly<
  Record<CountryCode, readonly [Language, ...Array<Language>]>
>;

export interface Lesson {
  readonly id: string;
  /** French title of the region. */
  readonly title: string;
  /** In the order their Concepts are introduced. */
  readonly countries: ReadonlyArray<Country>;
}

export interface FlagsAndCapitals {
  /** In Course order. */
  readonly lessons: ReadonlyArray<Lesson>;
}

/** Languages are filled in region by region; a country not listed yet has no language Fact. */
const officialLanguages: OfficialLanguages = {
  ...europeLanguages,
  ...americasLanguages,
  ...asiaLanguages,
  ...middleEastLanguages,
  ...africaLanguages,
  ...oceaniaLanguages,
};

const withLanguages = (lesson: Lesson): Lesson => ({
  ...lesson,
  countries: lesson.countries.map((country) => {
    const languages = officialLanguages[country.code];
    return languages === undefined ? country : { ...country, languages };
  }),
});

export const flagsAndCapitals: FlagsAndCapitals = {
  lessons: [...europe, ...americas, ...asia, ...middleEast, ...africa, ...oceania].map(
    withLanguages,
  ),
};
