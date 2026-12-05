import type { AtlasFactKind, Noun, Place, Seat } from "../../atlas.ts";

/** The words and helpers the Atlas Courses are written with. */

const noun = (word: string, feminine: boolean, elided = false): Noun => ({
  word,
  feminine,
  elided,
});

/** The kinds of Place, and of capital, the Atlas Courses name. */
export const nouns = {
  departement: noun("département", false),
  region: noun("région", true),
  state: noun("État", false, true),
  province: noun("province", true),
  territory: noun("territoire", false),
  land: noun("Land", false),
  community: noun("communauté autonome", true),
  canton: noun("canton", false),
  federalDistrict: noun("district fédéral", false),
  city: noun("ville", true),
  ocean: noun("océan", false, true),
  sea: noun("mer", true),
  gulf: noun("golfe", false),
  bay: noun("baie", true),
  river: noun("fleuve", false),
  range: noun("chaîne de montagnes", true),
  place: noun("lieu", false),
  capital: noun("capitale", true),
  prefecture: noun("préfecture", true),
  chefLieu: noun("chef-lieu", false),
} as const satisfies Record<string, Noun>;

/** A capital, with the other names a Learner may type for it. */
export const seat = (name: string, ...alternativeNames: ReadonlyArray<string>): Seat => ({
  name,
  alternativeNames,
});

/** A Place. Its capital is given as a name, or as a Seat with other spellings. */
export const place = (
  code: string,
  name: string,
  noun: Noun,
  more: {
    readonly alternativeNames?: ReadonlyArray<string>;
    readonly number?: string;
    readonly capital?: string | Seat;
    readonly descriptions: Readonly<Partial<Record<AtlasFactKind, string>>>;
  },
): Place => ({
  code,
  name,
  noun,
  alternativeNames: more.alternativeNames ?? [],
  ...(more.number === undefined ? {} : { number: more.number }),
  ...(more.capital === undefined
    ? {}
    : { capital: typeof more.capital === "string" ? seat(more.capital) : more.capital }),
  descriptions: more.descriptions,
});
