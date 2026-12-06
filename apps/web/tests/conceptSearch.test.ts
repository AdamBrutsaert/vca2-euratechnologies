import type { CourseListing, MetConcept } from "@vca2/contracts";
import { expect, test } from "vite-plus/test";
import { searchConcepts } from "../src/search/conceptSearch.ts";

const countries: CourseListing = {
  courseId: "countries",
  title: "Pays du monde",
  tags: [{ title: "Géographie", color: "sky" }],
  color: "sky",
  icon: "globe",
};

const antiquity: CourseListing = {
  courseId: "antiquity",
  title: "Antiquité",
  tags: [{ title: "Histoire", color: "amber" }],
  color: "amber",
  icon: "column",
};

const met = (courseId: string, lessonId: string, conceptId: string, name: string): MetConcept => ({
  courseId,
  lessonId,
  lessonTitle: lessonId,
  concept: {
    conceptId,
    status: "InProgress",
    name,
    fact: { _tag: "Text", text: name },
    description: `À propos de ${name}.`,
  },
});

const concepts: ReadonlyArray<MetConcept> = [
  met("countries", "europe", "FR/flag", "France (drapeau)"),
  met("countries", "europe", "FR/capital", "France (capitale)"),
  met("countries", "europe", "FR/location", "France (localisation)"),
  met("countries", "americas", "US/flag", "États-Unis (drapeau)"),
  met("antiquity", "antiquity", "hammurabi", "Code de Hammurabi"),
];

const courses = [countries, antiquity];

const names = (query: string, tags: ReadonlyArray<string> = []) =>
  searchConcepts(courses, concepts, query, tags).map(({ concept }) => concept.name);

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
  expect(searchConcepts(courses, concepts, "hammurabi")).toEqual([
    {
      course: antiquity,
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

test("a blank query offers nothing", () => {
  expect(names("   ")).toEqual([]);
});

test("a Concept is found whatever the Courses' titles, and the Tags picked keep only their Courses' Concepts", () => {
  expect(names("ham")).toEqual(["Code de Hammurabi"]);
  expect(names("ham", ["Histoire"])).toEqual(["Code de Hammurabi"]);
  expect(names("ham", ["Géographie"])).toEqual([]);
});
