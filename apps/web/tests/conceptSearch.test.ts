import type { ConceptProgress, CourseProgress, LessonProgress } from "@vca2/contracts";
import { expect, test } from "vite-plus/test";
import { type CourseWithProgress, searchConcepts } from "../src/search/conceptSearch.ts";

const introduced = (conceptId: string, name: string): ConceptProgress => ({
  conceptId,
  status: "InProgress",
  name,
  fact: { _tag: "Text", text: name },
  description: `À propos de ${name}.`,
});

const lesson = (lessonId: string, concepts: ReadonlyArray<ConceptProgress>): LessonProgress => ({
  lessonId,
  title: lessonId,
  mastered: 0,
  inProgress: 0,
  unseen: 0,
  prerequisites: [],
  locked: false,
  completed: false,
  concepts,
});

const progress = (lessons: ReadonlyArray<LessonProgress>): CourseProgress => ({
  mastered: 0,
  inProgress: 0,
  unseen: 0,
  lessons,
  dailyGoal: { finishedToday: 0, goal: 1, streak: 0 },
  xp: 0,
});

const courses: ReadonlyArray<CourseWithProgress> = [
  {
    course: {
      courseId: "countries",
      title: "Pays du monde",
      tags: [{ title: "Géographie", color: "sky" }],
      color: "sky",
      icon: "globe",
    },
    progress: progress([
      lesson("europe", [
        introduced("FR/flag", "France (drapeau)"),
        introduced("FR/capital", "France (capitale)"),
        introduced("FR/location", "France (localisation)"),
        { conceptId: "DE/flag", status: "Unseen" },
      ]),
      lesson("americas", [
        introduced("US/flag", "États-Unis (drapeau)"),
        { conceptId: "BO/flag", status: "Unseen" },
      ]),
    ]),
  },
  {
    course: {
      courseId: "antiquity",
      title: "Antiquité",
      tags: [{ title: "Histoire", color: "amber" }],
      color: "amber",
      icon: "column",
    },
    progress: progress([
      lesson("antiquity", [
        introduced("hammurabi", "Code de Hammurabi"),
        { conceptId: "rome", status: "Unseen" },
      ]),
    ]),
  },
];

const names = (query: string) => searchConcepts(courses, query).map(({ concept }) => concept.name);

test("a country's name finds all its Facts, whatever the case", () => {
  expect(names("FRANCE")).toEqual([
    "France (drapeau)",
    "France (capitale)",
    "France (localisation)",
  ]);
});

test("accents are ignored, in the query and in the name", () => {
  expect(names("etats-unis")).toEqual(["États-Unis (drapeau)"]);
  expect(names("hammurabî")).toEqual(["Code de Hammurabi"]);
});

test("each result says its Course, Lesson, status and Description", () => {
  expect(searchConcepts(courses, "hammurabi")).toEqual([
    {
      course: {
        courseId: "antiquity",
        title: "Antiquité",
        tags: [{ title: "Histoire", color: "amber" }],
        color: "amber",
        icon: "column",
      },
      lessonId: "antiquity",
      lessonTitle: "antiquity",
      concept: {
        conceptId: "hammurabi",
        status: "InProgress",
        name: "Code de Hammurabi",
        fact: { _tag: "Text", text: "Code de Hammurabi" },
        description: "À propos de Code de Hammurabi.",
      },
    },
  ]);
});

test("Unseen Concepts are never offered, and a blank query offers nothing", () => {
  expect(names("de")).toEqual(["Code de Hammurabi"]);
  expect(searchConcepts(courses, "DE/flag")).toEqual([]);
  expect(searchConcepts(courses, "   ")).toEqual([]);
});

test("a Concept is found whatever the Courses' titles, and the Tags picked keep only their Courses' Concepts", () => {
  const found = (tags: ReadonlyArray<string>) =>
    searchConcepts(courses, "ham", tags).map(({ concept }) => concept.name);
  expect(found([])).toEqual(["Code de Hammurabi"]);
  expect(found(["Histoire"])).toEqual(["Code de Hammurabi"]);
  expect(found(["Géographie"])).toEqual([]);
});
