import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";
import { atlasCourses } from "../src/atlas.ts";
import { maps } from "../src/map.ts";

const placesOf = (courseId: string) =>
  atlasCourses.find((course) => course.id === courseId)!.lessons.flatMap((lesson) => lesson.places);

describe("the Atlas Courses", () => {
  it("have every Place of their scope once", () => {
    const counts = Object.fromEntries(
      atlasCourses.map((course) => [course.id, placesOf(course.id).length]),
    );
    expect(counts).toEqual({
      "fr-departements": 101,
      "fr-regions": 18,
      physical: 50,
      "us-states": 50,
      canada: 13,
      germany: 16,
      spain: 17,
      italy: 20,
      switzerland: 26,
      australia: 8,
      brazil: 27,
      mexico: 32,
    });
    const codes = atlasCourses.flatMap((course) => placesOf(course.id).map((place) => place.code));
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("give every Place the Facts its Course asks for, and a shape on the Course's map", () => {
    for (const course of atlasCourses) {
      const map = maps[course.map];
      const sprite = readFileSync(new URL(`../map/${course.map}.svg`, import.meta.url), "utf8");
      const lessonIds = course.lessons.map((lesson) => lesson.id);
      expect(new Set(lessonIds).size, course.id).toBe(lessonIds.length);
      for (const place of placesOf(course.id)) {
        expect(place.name.trim(), place.code).not.toBe("");
        if (course.factKinds.includes("number")) expect(place.number, place.code).toBeDefined();
        if (course.factKinds.includes("capital")) expect(place.capital, place.code).toBeDefined();
        expect(sprite, `shape of ${place.code}`).toMatch(
          new RegExp(`<path id="${place.code}" d="m`),
        );
        const [x0, y0, x1, y1] = map.places[place.code]?.box ?? [1, 1, 0, 0];
        const inMap = 0 <= x0 && x0 <= x1 && x1 <= map.width && 0 <= y0 && y0 <= y1;
        expect(inMap && y1 <= map.height, `box of ${place.code}`).toBe(true);
      }
      // Every shape on the map is a Place of the Course.
      expect(Object.keys(map.places).length, course.map).toBe(placesOf(course.id).length);
    }
  });
});
