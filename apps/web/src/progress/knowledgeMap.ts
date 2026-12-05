import type { LessonProgress } from "@vca2/contracts";
import { countryOfFact } from "@vca2/course";
import { placeOfAtlasFact } from "@vca2/course/atlas";
import type { MapId } from "@vca2/course/map";

/**
 * How a Place is coloured on the Knowledge map: grey while its Facts are all
 * Unseen, a warm tint once one is In progress, deeper with each Fact
 * Mastered, gold when all are. A Place in a Locked Lesson stays grey.
 */
export type PlaceShade = "unseen" | "started" | "mastered-1" | "mastered-2" | "gold";

/** Every shade, palest first: the legend's order. */
export const placeShades: ReadonlyArray<PlaceShade> = [
  "unseen",
  "started",
  "mastered-1",
  "mastered-2",
  "gold",
];

export interface KnowledgeMap {
  /** The map the Course's Places are on. */
  readonly map: MapId;
  /** Every Place of the Course, in Course order. */
  readonly places: ReadonlyArray<{ readonly code: string; readonly shade: PlaceShade }>;
  /** How many Places have all their Facts Mastered, Locked or not. */
  readonly mastered: number;
  readonly total: number;
}

/** The Place a Fact Concept is about, on its map: a country, a département, a river… */
const placeOf = (conceptId: string): { readonly map: MapId; readonly code: string } | undefined => {
  const country = countryOfFact(conceptId);
  return country === undefined ? placeOfAtlasFact(conceptId) : { map: "world", code: country };
};

/** Whether the Lessons' Concepts are about Places, so a Knowledge map means something. */
export const hasKnowledgeMap = (lessons: ReadonlyArray<LessonProgress>): boolean =>
  lessons.some((lesson) =>
    lesson.concepts.some(({ conceptId }) => placeOf(conceptId) !== undefined),
  );

const shadeOf = (mastered: number, seen: number, facts: number): PlaceShade => {
  if (mastered === facts) return "gold";
  if (mastered >= 2) return "mastered-2";
  if (mastered === 1) return "mastered-1";
  return seen > 0 ? "started" : "unseen";
};

/** The Knowledge map of a Course about Places, from its Lessons' Concept statuses. */
export const knowledgeMapOf = (lessons: ReadonlyArray<LessonProgress>): KnowledgeMap => {
  let map: MapId = "world";
  const places = lessons.flatMap((lesson) => {
    const byPlace = new Map<string, { facts: number; seen: number; mastered: number }>();
    for (const { conceptId, status } of lesson.concepts) {
      const place = placeOf(conceptId);
      if (place === undefined) continue;
      map = place.map;
      const counts = byPlace.get(place.code) ?? { facts: 0, seen: 0, mastered: 0 };
      counts.facts++;
      if (status !== "Unseen") counts.seen++;
      if (status === "Mastered") counts.mastered++;
      byPlace.set(place.code, counts);
    }
    return [...byPlace].map(([code, { facts, seen, mastered }]) => ({
      code,
      shade: lesson.locked ? ("unseen" as const) : shadeOf(mastered, seen, facts),
      allMastered: mastered === facts,
    }));
  });
  return {
    map,
    places: places.map(({ code, shade }) => ({ code, shade })),
    mastered: places.filter(({ allMastered }) => allMastered).length,
    total: places.length,
  };
};
