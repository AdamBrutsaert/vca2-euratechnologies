import type { Country, Lesson } from "../index.ts";

const country = (
  code: string,
  name: string,
  capital: string,
  alternativeNames: ReadonlyArray<string> = [],
): Country => ({
  code,
  name,
  alternativeNames,
  capitals: [{ name: capital, alternativeNames: [] }],
});

/** Europe's Lessons, in Course order. Filled in by ticket #10. */
export const europe: ReadonlyArray<Lesson> = [
  {
    id: "western-europe",
    title: "Europe de l’Ouest",
    countries: [
      country("FR", "France", "Paris"),
      country("DE", "Allemagne", "Berlin"),
      country("BE", "Belgique", "Bruxelles"),
      country("CH", "Suisse", "Berne"),
      country("NL", "Pays-Bas", "Amsterdam", ["Hollande"]),
      country("AT", "Autriche", "Vienne"),
      country("LU", "Luxembourg", "Luxembourg"),
      country("MC", "Monaco", "Monaco"),
      country("LI", "Liechtenstein", "Vaduz"),
    ],
  },
];
