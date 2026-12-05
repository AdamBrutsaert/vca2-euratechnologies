/**
 * How each Course looks in the web app: a colour and an icon, each picked
 * from a fixed set so every Course stays within the accessible palette. A new
 * Course declares its look here, next to its content.
 */

/** The named Course colours. None is green, red or coral, so a Course never reads as feedback or brand. */
export type CourseColor = "sky" | "amber" | "violet";

/** The Course icons. */
export type CourseIcon = "globe" | "hourglass" | "flask";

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
