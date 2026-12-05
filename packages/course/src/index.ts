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

/** The Facts of each country, in the order they are introduced. */
export const factKinds: ReadonlyArray<FactKind> = ["flag", "capital", "location", "language"];

/** The Concept ID of a country's Fact, such as `"FR/capital"`. */
export const factConceptId = (code: CountryCode, kind: FactKind): string => `${code}/${kind}`;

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
  /** Its official languages, the one shown first leading. */
  readonly languages: readonly [Language, ...Array<Language>];
}

/** A country as its region's Lessons list it, before its languages are merged in. */
export type CountryDraft = Omit<Country, "languages">;

/** A Lesson as its region lists it: its countries without their languages. */
export interface LessonDraft extends Omit<Lesson, "countries"> {
  readonly countries: ReadonlyArray<CountryDraft>;
}

/** The official languages of a region's countries, by country code. */
export type OfficialLanguages = Readonly<
  Record<CountryCode, readonly [Language, ...Array<Language>]>
>;

export interface Lesson {
  readonly id: string;
  /** French title of the region. */
  readonly title: string;
  /**
   * The Lesson IDs of its Prerequisites: Lessons of the same Course that must
   * be Completed before it opens. None, or left out, means open from the start.
   */
  readonly prerequisites?: ReadonlyArray<string>;
  /** In the order their Concepts are introduced. */
  readonly countries: ReadonlyArray<Country>;
}

export interface FlagsAndCapitals {
  /** In Course order. */
  readonly lessons: ReadonlyArray<Lesson>;
}

/** Every country's official languages, listed region by region next to its Lessons. */
const officialLanguages: OfficialLanguages = {
  ...europeLanguages,
  ...americasLanguages,
  ...asiaLanguages,
  ...middleEastLanguages,
  ...africaLanguages,
  ...oceaniaLanguages,
};

/** Gives every country of a Lesson its languages: a country without any is a content error. */
const withLanguages = (lesson: LessonDraft): Lesson => ({
  ...lesson,
  countries: lesson.countries.map((country) => {
    const languages = officialLanguages[country.code];
    if (languages === undefined) throw new Error(`${country.code} has no official languages`);
    return { ...country, languages };
  }),
});

export const flagsAndCapitals: FlagsAndCapitals = {
  lessons: [...europe, ...americas, ...asia, ...middleEast, ...africa, ...oceania].map(
    withLanguages,
  ),
};

const countryByFact: ReadonlyMap<string, CountryCode> = new Map(
  flagsAndCapitals.lessons.flatMap((lesson) =>
    lesson.countries.flatMap((country) =>
      factKinds.map((kind) => [factConceptId(country.code, kind), country.code] as const),
    ),
  ),
);

/** The country a Fact Concept is about; undefined for a Concept of another Course. */
export const countryOfFact = (conceptId: string): CountryCode | undefined =>
  countryByFact.get(conceptId);
