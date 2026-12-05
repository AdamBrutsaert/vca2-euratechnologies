import type { LessonProgress } from "@vca2/contracts";
import type { CountryCode } from "@vca2/course";

/**
 * How a country is coloured on the Knowledge map: grey while its Facts are
 * all Unseen, a warm tint once one is In progress, deeper with each Fact
 * Mastered, gold when all are. A country in a Locked Lesson stays grey.
 */
export type CountryShade =
  | "unseen"
  | "started"
  | "mastered-1"
  | "mastered-2"
  | "mastered-3"
  | "gold";

/** Every shade, palest first: the legend's order. */
export const countryShades: ReadonlyArray<CountryShade> = [
  "unseen",
  "started",
  "mastered-1",
  "mastered-2",
  "mastered-3",
  "gold",
];

export interface KnowledgeMap {
  /** Every country of the Course, in Course order. */
  readonly countries: ReadonlyArray<{
    readonly countryCode: CountryCode;
    readonly shade: CountryShade;
  }>;
  /** How many countries are gold. */
  readonly mastered: number;
  readonly total: number;
}

/** A Fact Concept ID names its country first, e.g. "FR/capital". */
const countryOf = (conceptId: string): CountryCode => conceptId.split("/")[0]!;

const shadeOf = (mastered: number, seen: number, facts: number): CountryShade => {
  if (mastered === facts) return "gold";
  if (mastered >= 3) return "mastered-3";
  if (mastered === 2) return "mastered-2";
  if (mastered === 1) return "mastered-1";
  return seen > 0 ? "started" : "unseen";
};

/** The Knowledge map of a Flags & capitals Course, from its Lessons' Concept statuses. */
export const knowledgeMapOf = (lessons: ReadonlyArray<LessonProgress>): KnowledgeMap => {
  const countries = lessons.flatMap((lesson) => {
    const byCountry = new Map<CountryCode, { facts: number; seen: number; mastered: number }>();
    for (const { conceptId, status } of lesson.concepts) {
      const code = countryOf(conceptId);
      const counts = byCountry.get(code) ?? { facts: 0, seen: 0, mastered: 0 };
      counts.facts++;
      if (status !== "Unseen") counts.seen++;
      if (status === "Mastered") counts.mastered++;
      byCountry.set(code, counts);
    }
    return [...byCountry].map(([countryCode, { facts, seen, mastered }]) => ({
      countryCode,
      shade: lesson.locked ? ("unseen" as const) : shadeOf(mastered, seen, facts),
    }));
  });
  return {
    countries,
    mastered: countries.filter(({ shade }) => shade === "gold").length,
    total: countries.length,
  };
};
