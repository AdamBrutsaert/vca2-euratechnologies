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

describe("Africa and the Middle East", () => {
  const byCode = new Map(countries.map((country) => [country.code, country]));

  it("has every country in scope, Palestine included", () => {
    // The 54 African UN members and the Middle East from Iran to Egypt's east,
    // with Turkey, Cyprus and the Caucasus (UN M49 Western Asia), plus Palestine.
    const inScope = [
      "SA",
      "AE",
      "QA",
      "KW",
      "BH",
      "OM",
      "YE",
      "IQ",
      "IR",
      "IL",
      "PS",
      "JO",
      "LB",
      "SY",
      "TR",
      "CY",
      "GE",
      "AM",
      "AZ",
      "MA",
      "DZ",
      "TN",
      "LY",
      "EG",
      "SD",
      "SN",
      "CI",
      "ML",
      "BF",
      "NE",
      "GH",
      "NG",
      "GN",
      "GW",
      "SL",
      "LR",
      "TG",
      "BJ",
      "MR",
      "CV",
      "GM",
      "CM",
      "GA",
      "CG",
      "CD",
      "CF",
      "TD",
      "GQ",
      "ST",
      "KE",
      "ET",
      "TZ",
      "UG",
      "RW",
      "BI",
      "SO",
      "DJ",
      "ER",
      "SS",
      "ZA",
      "NA",
      "BW",
      "ZW",
      "ZM",
      "MZ",
      "AO",
      "MW",
      "LS",
      "SZ",
      "MG",
      "MU",
      "SC",
      "KM",
    ];
    expect(inScope).toHaveLength(73);
    expect(inScope.filter((code) => !byCode.has(code))).toEqual([]);
  });

  it("lists every official capital of countries with several", () => {
    const capitals = (code: string) => byCode.get(code)?.capitals.map((capital) => capital.name);
    expect(capitals("ZA")).toEqual(["Pretoria", "Le Cap", "Bloemfontein"]);
    expect(capitals("SZ")).toEqual(["Mbabane", "Lobamba"]);
    expect(capitals("BI")).toEqual(["Gitega", "Bujumbura"]);
    expect(capitals("BJ")).toEqual(["Porto-Novo", "Cotonou"]);
  });
});
