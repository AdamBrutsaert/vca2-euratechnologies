import { existsSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";
import { flagsAndCapitals } from "../src/index.ts";

const countries = flagsAndCapitals.lessons.flatMap((lesson) => lesson.countries);

describe("the Flags & capitals Course", () => {
  it("has each country once, in at most 195 countries", () => {
    const codes = countries.map((country) => country.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes.length).toBeLessThanOrEqual(195);
  });

  it("has unique Lesson IDs, each with countries", () => {
    const ids = flagsAndCapitals.lessons.map((lesson) => lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const lesson of flagsAndCapitals.lessons) {
      expect(lesson.title, lesson.id).not.toBe("");
      expect(lesson.countries.length, lesson.id).toBeGreaterThan(0);
    }
  });

  it("gives every country a French name, a capital and a flag", () => {
    for (const country of countries) {
      expect(country.code, country.name).toMatch(/^[A-Z]{2}$/);
      expect(country.name.trim(), country.code).not.toBe("");
      for (const capital of country.capitals) {
        expect(capital.name.trim(), country.code).not.toBe("");
      }
      const flag = new URL(`../flags/${country.code.toLowerCase()}.svg`, import.meta.url);
      expect(existsSync(flag), `flag of ${country.code}`).toBe(true);
    }
  });
});
