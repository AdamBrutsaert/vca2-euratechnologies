/**
 * The Atlas Courses as static, type-checked data: Courses about the Places
 * of one map, such as the départements of France, the states of the United
 * States or the world's rivers.
 *
 * Each Place gives one Fact Concept per Fact kind of its Course: where it
 * is, its number, or its capital (a préfecture, a chef-lieu…). Lessons are
 * groups of neighbouring Places, listed in Course order. Each Course lives
 * in its own file under `content/atlas/`.
 */

import type { CourseLook } from "./look.ts";
import { departements } from "./content/atlas/departements.ts";
import { australia } from "./content/atlas/australia.ts";
import { brazil } from "./content/atlas/brazil.ts";
import { canada } from "./content/atlas/canada.ts";
import { frenchRegions } from "./content/atlas/frenchRegions.ts";
import { germany } from "./content/atlas/germany.ts";
import { italy } from "./content/atlas/italy.ts";
import { mexico } from "./content/atlas/mexico.ts";
import { physical } from "./content/atlas/physical.ts";
import { spain } from "./content/atlas/spain.ts";
import { switzerland } from "./content/atlas/switzerland.ts";
import { unitedStates } from "./content/atlas/unitedStates.ts";
import type { MapId } from "./map.ts";

export { nouns } from "./content/atlas/place.ts";

/** The kinds of Fact a Place can have. */
export type AtlasFactKind = "location" | "number" | "capital";

/** The Concept ID of a Place's Fact, such as `"FR-59/number"`. */
export const atlasConceptId = (code: string, kind: AtlasFactKind): string => `${code}/${kind}`;

/**
 * How French names a kind of thing, so instructions can be written for any:
 * "ce département", "cet État", "cette province".
 */
export interface Noun {
  /** In the singular, e.g. "département". */
  readonly word: string;
  readonly feminine: boolean;
  /** Starts with a vowel sound, so "cet État", "l’océan". */
  readonly elided: boolean;
}

/** "ce département", "cet État", "cette province". */
export const thisOne = ({ word, feminine, elided }: Noun) =>
  `${feminine ? "cette" : elided ? "cet" : "ce"} ${word}`;
/** "quel département", "quelle province". */
export const which = ({ word, feminine }: Noun) => `${feminine ? "quelle" : "quel"} ${word}`;
/** "Quel est", "Quelle est": the start of a question about a noun. */
export const whatIs = ({ feminine }: Noun) => (feminine ? "Quelle est" : "Quel est");
/** "le chef-lieu", "la préfecture", "l’océan". */
export const the = ({ word, feminine, elided }: Noun) =>
  `${elided ? "l’" : feminine ? "la " : "le "}${word}`;
/** "son numéro", "sa préfecture", "son État". */
export const its = ({ word, feminine, elided }: Noun) =>
  `${feminine && !elided ? "sa" : "son"} ${word}`;
/** "Nouveau département", "Nouvel État", "Nouvelle province". */
export const newOne = ({ word, feminine, elided }: Noun) =>
  `${feminine ? "Nouvelle" : elided ? "Nouvel" : "Nouveau"} ${word}`;

/** A capital, a préfecture or a chef-lieu: a town, with the other names a Learner may type for it. */
export interface Seat {
  readonly name: string;
  readonly alternativeNames: ReadonlyArray<string>;
}

export interface Place {
  /**
   * Unique across Courses, since it makes the Concept IDs: an ISO 3166-2
   * code such as `"FR-59"` or `"US-TX"`, or a name such as `"river-nile"`.
   * It is also the Place's `id` on its map.
   */
  readonly code: string;
  /** French name, as shown to the Learner. */
  readonly name: string;
  /** Other names a Learner may type for it, such as `"Québec"` without its accent. */
  readonly alternativeNames: ReadonlyArray<string>;
  /** What kind of Place it is, for the instructions: "ce département". */
  readonly noun: Noun;
  /** Its number, such as `"59"` or `"2A"`, in a Course that asks for it. */
  readonly number?: string;
  /** Its capital, in a Course that asks for it. */
  readonly capital?: Seat;
  /** The Description of each of its Facts. */
  readonly descriptions: Readonly<Partial<Record<AtlasFactKind, string>>>;
}

export interface AtlasLesson {
  readonly id: string;
  /** French title, such as "Bretagne". */
  readonly title: string;
  /** As `Lesson.prerequisites`: none, or left out, means open from the start. */
  readonly prerequisites?: ReadonlyArray<string>;
  /** In the order their Concepts are introduced. */
  readonly places: ReadonlyArray<Place>;
}

export interface AtlasCourse {
  /** Stable: stored with live Sessions and sent by the web app. */
  readonly id: string;
  /** As the Learner reads it, e.g. "Départements français". */
  readonly title: string;
  /** Its icon and Tags, Géographie first. */
  readonly look: CourseLook;
  readonly map: MapId;
  /** The Facts each Place has, in the order they are introduced. */
  readonly factKinds: ReadonlyArray<AtlasFactKind>;
  /** What its capitals are called: a capitale, a préfecture, a chef-lieu. */
  readonly capitalNoun?: Noun;
  /** Every Place, as match pairs names them all: "département", "province ou territoire". */
  readonly placesNoun: Noun;
  /** In Course order. */
  readonly lessons: ReadonlyArray<AtlasLesson>;
}

/** Every Atlas Course, in the order the Course list shows them. */
export const atlasCourses: ReadonlyArray<AtlasCourse> = [
  departements,
  frenchRegions,
  physical,
  unitedStates,
  canada,
  germany,
  spain,
  italy,
  switzerland,
  australia,
  brazil,
  mexico,
];

const placeByConcept: ReadonlyMap<string, { readonly map: MapId; readonly code: string }> = new Map(
  atlasCourses.flatMap((course) =>
    course.lessons.flatMap((lesson) =>
      lesson.places.flatMap((place) =>
        course.factKinds.map(
          (kind) =>
            [atlasConceptId(place.code, kind), { map: course.map, code: place.code }] as const,
        ),
      ),
    ),
  ),
);

/** The Place an Atlas Fact Concept is about, and its map; undefined for a Concept of another Course. */
export const placeOfAtlasFact = (
  conceptId: string,
): { readonly map: MapId; readonly code: string } | undefined => placeByConcept.get(conceptId);
