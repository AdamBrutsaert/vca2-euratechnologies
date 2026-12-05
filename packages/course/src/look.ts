/**
 * How Courses look in the web app and how the Learner filters them: each
 * Course has its own icon and one or more Tags, each Tag a colour. Colours and
 * icons are picked from fixed sets so every Course stays within the accessible
 * palette. The Tags are declared here.
 */

/**
 * The named colours. None is green, red or coral, so a Course or a Tag never
 * reads as feedback or brand. The contract's `CourseColor` is built from this list.
 */
export const courseColors = ["sky", "amber", "violet", "teal", "magenta", "brown"] as const;
export type CourseColor = (typeof courseColors)[number];

/** The Course icons. The contract's `CourseIcon` is built from this list. */
export const courseIcons = [
  "globe",
  "map",
  "waves",
  "flask",
  "heart",
  "bulb",
  "planet",
  "mountain",
  "leaf",
  "column",
  "castle",
  "ship",
  "factory",
] as const;
export type CourseIcon = (typeof courseIcons)[number];

/**
 * A label that groups Courses across the catalogue, so the Learner can filter
 * them. Several Tags may share a colour, ideally ones rarely on the same Course.
 */
export interface Tag {
  /** As the Learner reads it, e.g. "Histoire". Unique among Tags. */
  readonly title: string;
  readonly color: CourseColor;
}

export const geographyTag: Tag = { title: "Géographie", color: "sky" };
export const historyTag: Tag = { title: "Histoire", color: "amber" };
export const sciencesTag: Tag = { title: "Sciences", color: "violet" };
/** Courses played on a map. */
export const mapsTag: Tag = { title: "Cartes", color: "teal" };
/** Courses whose Concepts are dated, played on a timeline. */
export const datesTag: Tag = { title: "Dates", color: "brown" };
export const flagsTag: Tag = { title: "Drapeaux", color: "magenta" };
export const chemistryTag: Tag = { title: "Chimie", color: "magenta" };
export const biologyTag: Tag = { title: "Biologie", color: "teal" };
export const spaceTag: Tag = { title: "Espace", color: "sky" };
export const franceTag: Tag = { title: "France", color: "violet" };
export const europeTag: Tag = { title: "Europe", color: "amber" };
export const americasTag: Tag = { title: "Amériques", color: "magenta" };
export const oceaniaTag: Tag = { title: "Océanie", color: "brown" };

/**
 * A Course's look and Tags: its own icon, and its Tags, the first being its
 * main Tag, which gives the Course its colour.
 */
export interface CourseLook {
  readonly icon: CourseIcon;
  readonly tags: readonly [Tag, ...Array<Tag>];
}
