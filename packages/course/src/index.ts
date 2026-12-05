/**
 * The Flags & capitals Course as static, type-checked data.
 *
 * Each country gives one Fact Concept per Fact kind. Lessons are regions,
 * listed in Course order: well-known regions first.
 */

/** ISO 3166-1 alpha-2 code, upper case, such as `"FR"`. */
export type CountryCode = string;

/** The kinds of Fact a country has. Capital and location come later. */
export type FactKind = "flag";

export interface Country {
  readonly code: CountryCode;
  /** French name, as shown to the Learner. */
  readonly name: string;
}

export interface Lesson {
  readonly id: string;
  /** French title. */
  readonly title: string;
  /** In the order their Concepts are introduced. */
  readonly countries: ReadonlyArray<Country>;
}

export interface FlagsAndCapitals {
  /** In Course order. */
  readonly lessons: ReadonlyArray<Lesson>;
}

export const westernEurope: Lesson = {
  id: "western-europe",
  title: "Europe de l’Ouest",
  countries: [
    { code: "FR", name: "France" },
    { code: "DE", name: "Allemagne" },
    { code: "BE", name: "Belgique" },
    { code: "CH", name: "Suisse" },
    { code: "NL", name: "Pays-Bas" },
    { code: "AT", name: "Autriche" },
    { code: "LU", name: "Luxembourg" },
    { code: "MC", name: "Monaco" },
    { code: "LI", name: "Liechtenstein" },
  ],
};

export const flagsAndCapitals: FlagsAndCapitals = {
  lessons: [westernEurope],
};
