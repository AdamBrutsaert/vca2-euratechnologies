import type { Introduction } from "@vca2/contracts";
import {
  dateLabel,
  dateSpellings,
  type HistoricalDate,
  type HistoricalEvent,
  type History,
  historyCourses,
} from "@vca2/course/history";
import { datesTag, historyTag } from "@vca2/course/look";
import type { Course, CourseShape, ExerciseTemplate, Years } from "./Course.ts";

/**
 * The History adapter: one Concept per historical event, asking for its date
 * (a year, or a century for older ones) or the event of a date. Every History
 * Course, one per period, goes through it.
 */

const conceptId = (event: HistoricalEvent): string => `history/${event.id}`;

const eventName = (event: HistoricalEvent) => ({ _tag: "Text", text: event.name }) as const;
const eventDate = (event: HistoricalEvent) =>
  ({ _tag: "Text", text: dateLabel(event.date) }) as const;

/** The years a date covers: one year, or every year of a century. There is no year 0. */
const yearsOf = (date: HistoricalDate): Years => {
  if ("year" in date) return { from: date.year, to: date.year };
  return date.century > 0
    ? { from: (date.century - 1) * 100 + 1, to: date.century * 100 }
    : { from: date.century * 100, to: (date.century + 1) * 100 - 1 };
};

const whenInstruction = "Quand cet événement a-t-il eu lieu ?";

const introduction = (event: HistoricalEvent): Introduction => ({
  conceptId: conceptId(event),
  heading: "Nouvel événement",
  fact: eventDate(event),
  subject: eventName(event),
  description: event.description,
});

const exerciseTemplates = (event: HistoricalEvent): ReadonlyArray<ExerciseTemplate> => [
  {
    game: "MultipleChoice",
    key: "event-to-date",
    instruction: whenInstruction,
    prompt: eventName(event),
    answer: eventDate(event),
  },
  {
    game: "MultipleChoice",
    key: "date-to-event",
    instruction: "Quel événement a eu lieu à cette date ?",
    prompt: eventDate(event),
    answer: eventName(event),
  },
  {
    game: "MatchPairs",
    key: "event-date-pairs",
    instruction: "Associe chaque événement à sa date",
    prompt: eventName(event),
    answer: eventDate(event),
  },
  {
    game: "TypeAnswer",
    key: "event-to-typed-date",
    instruction:
      "year" in event.date
        ? "En quelle année cet événement a-t-il eu lieu ?"
        : "En quel siècle cet événement a-t-il eu lieu ?",
    prompt: eventName(event),
    answer: eventDate(event),
    accepted: dateSpellings(event.date),
    // A date one digit or numeral off is another date.
    exact: true,
  },
  {
    game: "PlaceOnTimeline",
    key: "event-on-timeline",
    instruction: "Place cet événement sur la frise chronologique",
    prompt: eventName(event),
    answer: eventDate(event),
    years: yearsOf(event.date),
  },
];

export const historyCourse = (content: History): CourseShape => {
  const events = new Map<string, HistoricalEvent>();
  const lessons = content.lessons.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    prerequisites: lesson.prerequisites ?? [],
    conceptIds: lesson.events.map((event) => {
      const id = conceptId(event);
      events.set(id, event);
      return id;
    }),
  }));
  const eventOf = (id: string) => {
    const event = events.get(id);
    if (event === undefined) throw new Error(`Unknown Concept ${id}`);
    return event;
  };
  return {
    lessons,
    name: (id) => eventOf(id).name,
    // Each event is about itself.
    about: (id) => id,
    introduction: (id) => introduction(eventOf(id)),
    exerciseTemplates: (id) => exerciseTemplates(eventOf(id)),
  };
};

/**
 * The real History Courses, one per period, all tagged Histoire and Dates. Their
 * Concept IDs don't name the Course, so progress stays with an event that
 * moves to another Course.
 */
export const historyInCatalogue: ReadonlyArray<Course> = historyCourses.map((course) => ({
  id: course.id,
  title: course.title,
  look: { icon: course.icon, tags: [historyTag, datesTag] },
  ...historyCourse(course),
}));
