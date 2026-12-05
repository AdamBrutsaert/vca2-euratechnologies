/**
 * How each Course looks in the web app: a colour and an icon, each picked
 * from a fixed set so every Course stays within the accessible palette. A new
 * Course declares its look here, next to its content.
 */

/**
 * The named Course colours. None is green, red or coral, so a Course never
 * reads as feedback or brand. The contract's `CourseColor` is built from this list.
 */
export const courseColors = ["sky", "amber", "violet"] as const;
export type CourseColor = (typeof courseColors)[number];

/** The Course icons. The contract's `CourseIcon` is built from this list. */
export const courseIcons = ["globe", "hourglass", "flask"] as const;
export type CourseIcon = (typeof courseIcons)[number];

/** A Course's colour and icon. */
export interface CourseLook {
  readonly color: CourseColor;
  readonly icon: CourseIcon;
}

/** Pays du monde: sky blue, with a globe. */
export const countriesOfTheWorldLook: CourseLook = { color: "sky", icon: "globe" };

/** History: amber, with an hourglass. */
export const historyLook: CourseLook = { color: "amber", icon: "hourglass" };

/** The chemical elements: violet, with a flask. */
export const elementsLook: CourseLook = { color: "violet", icon: "flask" };
