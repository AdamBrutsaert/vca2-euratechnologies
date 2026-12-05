import { describe, expect, it } from "vite-plus/test";
import { dateLabel, dateSpellings, historyCourses } from "../src/history.ts";

const lessons = historyCourses.flatMap((course) => course.lessons);
const events = lessons.flatMap((lesson) => lesson.events);

describe("the History Courses", () => {
  it("are the four school periods, in date order", () => {
    expect(historyCourses.map((course) => course.title)).toEqual([
      "Antiquité",
      "Moyen Âge",
      "Temps modernes",
      "Époque contemporaine",
    ]);
  });

  it("have unique Lesson IDs in each Course, event IDs unique across them, and several events in each Lesson", () => {
    for (const course of historyCourses) {
      const lessonIds = course.lessons.map((lesson) => lesson.id);
      expect(new Set(lessonIds).size, course.id).toBe(lessonIds.length);
      expect(course.lessons.length, course.id).toBeGreaterThan(1);
    }
    for (const lesson of lessons) {
      expect(lesson.title.trim(), lesson.id).not.toBe("");
      expect(lesson.events.length, lesson.id).toBeGreaterThanOrEqual(6);
    }
    const eventIds = events.map((event) => event.id);
    expect(new Set(eventIds).size).toBe(eventIds.length);
    for (const id of eventIds) expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it("names every event in French, without giving its year away", () => {
    for (const { id, name, date } of events) {
      expect(name.trim(), id).not.toBe("");
      if ("year" in date) expect(name, id).not.toContain(`${Math.abs(date.year)}`);
    }
  });

  it("describes every event without giving its date away", () => {
    for (const { id, description, date } of events) {
      const value = Math.abs("year" in date ? date.year : date.century);
      // The number alone, so "1789" and "XVIIIe siècle" are both caught, as are "18e" and "XVIIIe".
      expect(description, id).not.toMatch(new RegExp(`(?<![0-9])${value}(?![0-9])`));
      expect(description, id).not.toContain(dateLabel(date));
      if ("century" in date) {
        expect(description, id).not.toMatch(/siècle/i);
      }
    }
  });

  it("dates every event with a past year, or a century, never 0", () => {
    for (const { id, date } of events) {
      const value = "year" in date ? date.year : date.century;
      expect(Number.isInteger(value) && value !== 0, id).toBe(true);
      if ("year" in date) expect(date.year, id).toBeLessThanOrEqual(2026);
      else expect(Math.abs(date.century), id).toBeLessThanOrEqual(35);
    }
  });

  it("give every event of a Course its own date, so a date points to one event", () => {
    for (const course of historyCourses) {
      const labels = course.lessons.flatMap((lesson) =>
        lesson.events.map((e) => dateLabel(e.date)),
      );
      expect(new Set(labels).size, course.id).toBe(labels.length);
    }
  });

  it("introduce the events of a Lesson in date order", () => {
    // A century sorts as its middle year.
    const when = ({ date }: (typeof events)[number]) =>
      "year" in date ? date.year : date.century * 100 - Math.sign(date.century) * 50;
    for (const lesson of lessons) {
      const dates = lesson.events.map(when);
      expect(dates, lesson.id).toEqual(dates.toSorted((a, b) => a - b));
    }
  });
});

describe("dates", () => {
  it("read as years, years before Christ, and centuries in Roman numerals", () => {
    expect(dateLabel({ year: 1789 })).toBe("1789");
    expect(dateLabel({ year: -52 })).toBe("52 av. J.-C.");
    expect(dateLabel({ century: 15 })).toBe("XVe siècle");
    expect(dateLabel({ century: 1 })).toBe("Ier siècle");
    expect(dateLabel({ century: -26 })).toBe("XXVIe siècle av. J.-C.");
  });

  it("may be typed in Arabic or Roman numerals, but before Christ only when said so", () => {
    expect(dateSpellings({ century: 15 })).toEqual(
      expect.arrayContaining(["XVe siècle", "15e siècle", "15ème siècle", "XV", "15"]),
    );
    expect(dateSpellings({ year: -52 })).toEqual(
      expect.arrayContaining(["52 av. J.-C.", "52 avant J.-C.", "52 avant Jésus-Christ"]),
    );
    expect(dateSpellings({ year: -52 })).not.toContain("52");
  });
});
