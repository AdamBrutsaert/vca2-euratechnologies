/**
 * The History Courses as static, type-checked data: one Course per period,
 * its historical events and their dates in themed Lessons. Events within a
 * Lesson are in date order. Each event has a Description. Drafted for human
 * review. Each Course's content lives in `content/history`.
 */

import type { CourseIcon } from "./look.ts";
import { antiquity } from "./content/history/antiquity.ts";
import { contemporary } from "./content/history/contemporary.ts";
import { earlyModern } from "./content/history/early-modern.ts";
import { middleAges } from "./content/history/middle-ages.ts";

/**
 * When an event happened: a year, or a century for older ones whose year is
 * not known precisely. Negative numbers are before Christ; there is no year
 * or century 0.
 */
export type HistoricalDate = { readonly year: number } | { readonly century: number };

export interface HistoricalEvent {
  /** Stable, unique across every History Course, such as `"storming-of-the-bastille"`. */
  readonly id: string;
  /** French name, as shown to the Learner, without its date. */
  readonly name: string;
  readonly date: HistoricalDate;
  /**
   * French, one or two sentences of about 200 characters at most: what
   * happened and why it mattered, without giving its date away.
   */
  readonly description: string;
}

export interface HistoryLesson {
  readonly id: string;
  /** French title of the period. */
  readonly title: string;
  /** As `Lesson.prerequisites` in `index.ts`. */
  readonly prerequisites?: ReadonlyArray<string>;
  /** In the order their Concepts are introduced: date order. */
  readonly events: ReadonlyArray<HistoricalEvent>;
}

/** A History Course's Lessons. */
export interface History {
  /** In Course order. */
  readonly lessons: ReadonlyArray<HistoryLesson>;
}

/** One period of history, such as the Antiquité, as a Course tagged Histoire. */
export interface HistoryCourse extends History {
  /** The Course ID, stable, such as `"antiquity"`. */
  readonly id: string;
  /** French, as the Learner reads it, such as "Antiquité". */
  readonly title: string;
  /** What the Course is recognised by, such as a column for the Antiquité. */
  readonly icon: CourseIcon;
}

const romanNumerals: ReadonlyArray<readonly [number, string]> = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

const roman = (value: number): string => {
  let left = value;
  let numeral = "";
  for (const [step, letters] of romanNumerals) {
    while (left >= step) {
      numeral += letters;
      left -= step;
    }
  }
  return numeral;
};

const beforeChrist = " av. J.-C.";

/** The date as the Learner reads it, such as `"1789"`, `"52 av. J.-C."` or `"XVe siècle"`. */
export const dateLabel = (date: HistoricalDate): string => {
  if ("year" in date) {
    return date.year > 0 ? `${date.year}` : `${-date.year}${beforeChrist}`;
  }
  const century = Math.abs(date.century);
  const ordinal = century === 1 ? `${roman(century)}er` : `${roman(century)}e`;
  return `${ordinal} siècle${date.century > 0 ? "" : beforeChrist}`;
};

/**
 * Every way the Learner may type the date, the label first. A date before
 * Christ must say so, as in "52 avant J.-C.": "52" alone is another date.
 */
export const dateSpellings = (date: HistoricalDate): readonly [string, ...Array<string>] => {
  const label = dateLabel(date);
  const bc = ("year" in date ? date.year : date.century) < 0;
  const suffixes = bc ? [" av. J.-C.", " avant J.-C.", " avant Jésus-Christ"] : [""];
  if ("year" in date) {
    const year = Math.abs(date.year);
    return [label, ...suffixes.map((suffix) => `${year}${suffix}`)];
  }
  const century = Math.abs(date.century);
  const ordinals =
    century === 1
      ? ["Ier", "1er", "premier", "I", "1"]
      : [`${roman(century)}e`, `${century}e`, `${century}ème`, roman(century), `${century}`];
  return [
    label,
    ...ordinals.flatMap((ordinal) =>
      suffixes.flatMap((suffix) => [`${ordinal} siècle${suffix}`, `${ordinal}${suffix}`]),
    ),
  ];
};

/** The History Courses, one per period, in date order. */
export const historyCourses: ReadonlyArray<HistoryCourse> = [
  antiquity,
  middleAges,
  earlyModern,
  contemporary,
];
