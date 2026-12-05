import type { CourseListing, CourseTag } from "@vca2/contracts";
import { expect, test } from "vite-plus/test";
import { courseTags, filterCourses } from "../src/courses/courseFilter.ts";

const geography: CourseTag = { title: "Géographie", color: "sky" };
const history: CourseTag = { title: "Histoire", color: "amber" };
const dates: CourseTag = { title: "Dates", color: "brown" };
const sciences: CourseTag = { title: "Sciences", color: "violet" };

const course = (
  courseId: string,
  title: string,
  tags: readonly [CourseTag, ...Array<CourseTag>],
): CourseListing => ({ courseId, title, tags, color: tags[0].color, icon: "globe" });

const courses: ReadonlyArray<CourseListing> = [
  course("countries", "Pays du monde", [geography]),
  course("middle-ages", "Moyen Âge", [history, dates]),
  course("contemporary", "Époque contemporaine", [history, dates]),
  course("scientists", "Savants et découvertes", [sciences, history, dates]),
  course("antiquity", "Antiquité", [history, dates]),
];

const titles = (query: string, tags: ReadonlyArray<string> = []) =>
  filterCourses(courses, { query, tags }).map(({ title }) => title);

test("with no query and no Tag, every Course shows, in French alphabetical order", () => {
  expect(titles("")).toEqual([
    "Antiquité",
    "Époque contemporaine",
    "Moyen Âge",
    "Pays du monde",
    "Savants et découvertes",
  ]);
});

test("the query finds Courses by title or Tag, ignoring accents and case", () => {
  expect(titles("epoque")).toEqual(["Époque contemporaine"]);
  expect(titles("SCIENCES")).toEqual(["Savants et découvertes"]);
});

test("each Tag picked narrows the Courses to those that have all of them, and the query narrows further", () => {
  expect(titles("", ["Histoire"])).toEqual([
    "Antiquité",
    "Époque contemporaine",
    "Moyen Âge",
    "Savants et découvertes",
  ]);
  expect(titles("", ["Histoire", "Sciences"])).toEqual(["Savants et découvertes"]);
  expect(titles("moyen", ["Histoire"])).toEqual(["Moyen Âge"]);
  expect(titles("", ["Géographie", "Dates"])).toEqual([]);
});

test("the Tags to filter by are every Course's, once each, in alphabetical order", () => {
  expect(courseTags(courses)).toEqual([dates, geography, history, sciences]);
});
