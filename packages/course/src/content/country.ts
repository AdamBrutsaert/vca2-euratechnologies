import type { Capital, Country, CountryCode, FactKind } from "../index.ts";

/** A capital, with the other names a Learner may type for it. */
export const capital = (name: string, ...alternativeNames: ReadonlyArray<string>): Capital => ({
  name,
  alternativeNames,
});

/**
 * A country. Its capitals are given as a name, a capital, or every official
 * capital with the one shown to the Learner first.
 */
export const country = (
  code: CountryCode,
  name: string,
  capitals: string | Capital | readonly [Capital, ...Array<Capital>],
  more: {
    /** Other names a Learner may type for it, such as `"USA"`. */
    readonly alternativeNames?: ReadonlyArray<string>;
    /** The Description of its flag, its capital and its location. */
    readonly descriptions?: Readonly<Record<FactKind, string>>;
  } = {},
): Country => ({
  code,
  name,
  alternativeNames: more.alternativeNames ?? [],
  capitals:
    typeof capitals === "string" ? [capital(capitals)] : "name" in capitals ? [capitals] : capitals,
  ...(more.descriptions === undefined ? {} : { descriptions: more.descriptions }),
});
