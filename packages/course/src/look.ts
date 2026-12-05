/**
 * How each Course looks in the web app: a colour and an icon, each picked
 * from a fixed set so every Course stays within the accessible palette. Each
 * Course takes the look of its Subject, declared here.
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

/**
 * A field of school knowledge that groups Courses under one heading on the Course
 * list, every one of its Courses with its look.
 */
export interface Subject {
  /** As the Learner reads it, e.g. "Histoire". */
  readonly title: string;
  readonly look: CourseLook;
}

/** Géographie, such as Pays du monde: sky blue, with a globe. */
export const geographySubject: Subject = {
  title: "Géographie",
  look: { color: "sky", icon: "globe" },
};

/** Histoire, one Course per period: amber, with an hourglass. */
export const historySubject: Subject = {
  title: "Histoire",
  look: { color: "amber", icon: "hourglass" },
};

/** Sciences, such as the chemical elements: violet, with a flask. */
export const sciencesSubject: Subject = {
  title: "Sciences",
  look: { color: "violet", icon: "flask" },
};
