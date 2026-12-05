/**
 * The Pays du monde Course as static, type-checked data.
 *
 * Each country gives one Fact Concept per Fact kind. Lessons are regions,
 * listed in Course order: well-known regions first. The countries of each
 * group of regions live in their own file under `content/`.
 */

import { africa, middleEast } from "./content/africaAndMiddleEast.ts";
import { americas, asia, oceania } from "./content/americasAsiaOceania.ts";
import { europe } from "./content/europe.ts";

/** ISO 3166-1 alpha-2 code, upper case, such as `"FR"`. */
export type CountryCode = string;

/** The kinds of Fact a country has. */
export type FactKind = "flag" | "capital" | "location";

/** The Facts of each country, in the order they are introduced. */
export const factKinds: ReadonlyArray<FactKind> = ["flag", "capital", "location"];

/** The Concept ID of a country's Fact, such as `"FR/capital"`. */
export const factConceptId = (code: CountryCode, kind: FactKind): string => `${code}/${kind}`;

export interface Capital {
  /** French name, as shown to the Learner. */
  readonly name: string;
  /** Other names a Learner may type for it, such as `"Washington DC"`. */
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
}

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

export interface CountriesOfTheWorld {
  /** In Course order. */
  readonly lessons: ReadonlyArray<Lesson>;
}

export const countriesOfTheWorld: CountriesOfTheWorld = {
  lessons: [...europe, ...americas, ...asia, ...middleEast, ...africa, ...oceania],
};

const countryByFact: ReadonlyMap<string, CountryCode> = new Map(
  countriesOfTheWorld.lessons.flatMap((lesson) =>
    lesson.countries.flatMap((country) =>
      factKinds.map((kind) => [factConceptId(country.code, kind), country.code] as const),
    ),
  ),
);

/** The country a Fact Concept is about; undefined for a Concept of another Course. */
export const countryOfFact = (conceptId: string): CountryCode | undefined =>
  countryByFact.get(conceptId);
