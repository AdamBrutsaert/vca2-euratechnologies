import type { Introduction } from "@vca2/contracts";
import {
  type AtlasCourse,
  type AtlasFactKind,
  atlasConceptId,
  atlasCourses,
  its,
  newOne,
  type Noun,
  nouns,
  type Place,
  the,
  thisOne,
  whatIs,
  which,
} from "@vca2/course/atlas";
import { geographySubject } from "@vca2/course/look";
import type { Course, CourseShape, ExerciseTemplate } from "./Course.ts";

/**
 * The Atlas adapter: turns the Places of an Atlas Course into Fact Concepts,
 * one per Fact kind of the Course, and knows how each kind is introduced and
 * asked. Every Atlas Course, from the départements to the rivers, goes through it.
 */

interface FactKindAdapter {
  /** How the Fact kind is named after the Place, as in "Nord (numéro)". */
  readonly name: string;
  readonly introduction: (place: Place) => Omit<Introduction, "conceptId" | "description">;
  readonly exerciseTemplates: (place: Place) => ReadonlyArray<ExerciseTemplate>;
}

const text = (value: string) => ({ _tag: "Text", text: value }) as const;
const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
/** "Quel est ce département ?", "Quelle est cette province ?". */
const whichOne = (noun: Noun) => `${whatIs(noun)} ${thisOne(noun)}\u202f?`;

const adaptersFor = (course: AtlasCourse): Record<AtlasFactKind, FactKindAdapter> => {
  const map = (place: Place) => ({ _tag: "Map", map: course.map, place: place.code }) as const;
  const placeName = (place: Place) => text(place.name);
  const placeNames = (place: Place) => [place.name, ...place.alternativeNames] as const;
  const every = course.placesNoun;
  const capitalNoun: Noun = course.capitalNoun ?? nouns.capital;
  const capitalOf = (place: Place) => {
    if (place.capital === undefined) throw new Error(`${place.code} has no ${capitalNoun.word}`);
    return place.capital;
  };
  const numberOf = (place: Place) => {
    if (place.number === undefined) throw new Error(`${place.code} has no number`);
    return place.number;
  };

  return {
    location: {
      name: "carte",
      introduction: (place) => ({
        heading: `${newOne(place.noun)} sur la carte`,
        fact: map(place),
        subject: placeName(place),
      }),
      exerciseTemplates: (place) => [
        {
          game: "MultipleChoice",
          key: "map-to-name",
          instruction: whichOne(place.noun),
          prompt: map(place),
          answer: placeName(place),
        },
        {
          game: "MultipleChoice",
          key: "name-to-map",
          instruction: `Où se trouve ${thisOne(place.noun)}\u202f?`,
          prompt: placeName(place),
          answer: map(place),
        },
        {
          game: "PickOnMap",
          key: "name-to-picked-map",
          instruction: `Où se trouve ${thisOne(place.noun)}\u202f?`,
          prompt: placeName(place),
          answer: map(place),
        },
        {
          game: "TypeAnswer",
          key: "map-to-typed-name",
          instruction: whichOne(place.noun),
          prompt: map(place),
          answer: placeName(place),
          accepted: placeNames(place),
        },
      ],
    },
    number: {
      name: "numéro",
      introduction: (place) => ({
        heading: "Nouveau numéro",
        fact: text(numberOf(place)),
        subject: placeName(place),
        context: map(place),
      }),
      exerciseTemplates: (place) => {
        const number = text(numberOf(place));
        // "01" may be typed "1".
        const shown = numberOf(place);
        const short = shown.replace(/^0+(?=.)/, "");
        const spellings: readonly [string, ...Array<string>] =
          short === shown ? [shown] : [shown, short];
        return [
          {
            game: "MultipleChoice",
            key: "name-to-number",
            instruction: `Quel est le numéro de ${thisOne(place.noun)}\u202f?`,
            prompt: placeName(place),
            answer: number,
          },
          {
            game: "MultipleChoice",
            key: "number-to-name",
            instruction: `${capitalize(which(place.noun))} porte ce numéro\u202f?`,
            prompt: number,
            answer: placeName(place),
          },
          {
            game: "MatchPairs",
            key: "number-pairs",
            instruction: `Associe chaque ${every.word} à son numéro`,
            prompt: placeName(place),
            answer: number,
          },
          {
            game: "TypeAnswer",
            key: "name-to-typed-number",
            instruction: `Quel est le numéro de ${thisOne(place.noun)}\u202f?`,
            prompt: placeName(place),
            answer: number,
            accepted: spellings,
            // One digit off is another département.
            exact: true,
          },
          {
            game: "TypeAnswer",
            key: "number-to-typed-name",
            instruction: `${capitalize(which(place.noun))} porte ce numéro\u202f?`,
            prompt: number,
            answer: placeName(place),
            accepted: placeNames(place),
          },
        ];
      },
    },
    capital: {
      name: capitalNoun.word,
      introduction: (place) => ({
        heading: newOne(capitalNoun),
        fact: text(capitalOf(place).name),
        subject: placeName(place),
        context: map(place),
      }),
      exerciseTemplates: (place) => {
        const capital = text(capitalOf(place).name);
        const capitalNames = [capitalOf(place).name, ...capitalOf(place).alternativeNames] as const;
        const askCapital = `${whatIs(capitalNoun)} ${the(capitalNoun)} de ${thisOne(place.noun)}\u202f?`;
        const askPlace = `Cette ville est ${the(capitalNoun)} de ${which(place.noun)}\u202f?`;
        return [
          {
            game: "MultipleChoice",
            key: "place-to-capital",
            instruction: askCapital,
            prompt: placeName(place),
            answer: capital,
          },
          {
            game: "MultipleChoice",
            key: "capital-to-place",
            instruction: askPlace,
            prompt: capital,
            answer: placeName(place),
          },
          {
            game: "MatchPairs",
            key: "capital-pairs",
            instruction: `Associe chaque ${every.word} à ${its(capitalNoun)}`,
            prompt: placeName(place),
            answer: capital,
          },
          {
            game: "TypeAnswer",
            key: "place-to-typed-capital",
            instruction: askCapital,
            prompt: placeName(place),
            answer: capital,
            accepted: capitalNames,
          },
          {
            game: "TypeAnswer",
            key: "capital-to-typed-place",
            instruction: askPlace,
            prompt: capital,
            answer: placeName(place),
            accepted: placeNames(place),
          },
        ];
      },
    },
  };
};

export const atlasCourse = (course: AtlasCourse): CourseShape => {
  const adapters = adaptersFor(course);
  const facts = new Map<string, { readonly place: Place; readonly kind: AtlasFactKind }>();
  const lessons = course.lessons.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    prerequisites: lesson.prerequisites ?? [],
    conceptIds: lesson.places.flatMap((place) =>
      course.factKinds.map((kind) => {
        const id = atlasConceptId(place.code, kind);
        facts.set(id, { place, kind });
        return id;
      }),
    ),
  }));

  const factOf = (id: string) => {
    const fact = facts.get(id);
    if (fact === undefined) throw new Error(`Unknown Concept ${id}`);
    return fact;
  };

  return {
    lessons,
    name: (id) => {
      const { place, kind } = factOf(id);
      return `${place.name} (${adapters[kind].name})`;
    },
    about: (id) => factOf(id).place.code,
    introduction: (id) => {
      const { place, kind } = factOf(id);
      const description = place.descriptions[kind];
      if (description === undefined) throw new Error(`No Description for ${id}`);
      return { conceptId: id, ...adapters[kind].introduction(place), description };
    },
    exerciseTemplates: (id) => {
      const { place, kind } = factOf(id);
      return adapters[kind].exerciseTemplates(place);
    },
  };
};

/** Every Atlas Course of the catalogue, all of them in Géographie. */
export const atlasInCatalogue: ReadonlyArray<Course> = atlasCourses.map((course) => ({
  id: course.id,
  title: course.title,
  subject: geographySubject,
  ...atlasCourse(course),
}));
