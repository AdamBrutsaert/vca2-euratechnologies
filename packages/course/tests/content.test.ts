import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";
import { americas, asia, oceania } from "../src/content/americasAsiaOceania.ts";
import { flagsAndCapitals } from "../src/index.ts";
import { worldMap } from "../src/map.ts";

const countries = flagsAndCapitals.lessons.flatMap((lesson) => lesson.countries);
const byCode = new Map(countries.map((country) => [country.code, country]));

describe("the Flags & capitals Course", () => {
  it("has each of the 195 countries once", () => {
    const codes = countries.map((country) => country.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes.length).toBe(195);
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

  it("lists every official capital of countries with several, the one shown first", () => {
    const capitals = (code: string) => byCode.get(code)?.capitals.map((capital) => capital.name);
    expect(capitals("ZA")).toEqual(["Pretoria", "Le Cap", "Bloemfontein"]);
    expect(capitals("SZ")).toEqual(["Mbabane", "Lobamba"]);
    expect(capitals("BI")).toEqual(["Gitega", "Bujumbura"]);
    expect(capitals("BJ")).toEqual(["Porto-Novo", "Cotonou"]);
    expect(capitals("BO")).toEqual(["Sucre", "La Paz"]);
    expect(capitals("LK")).toEqual(["Sri Jayawardenapura Kotte", "Colombo"]);
  });

  it("gives every country, microstates included, a shape on the world map", () => {
    const sprite = readFileSync(new URL("../map/world.svg", import.meta.url), "utf8");
    for (const country of countries) {
      expect(sprite, `shape of ${country.code}`).toMatch(
        new RegExp(`<path id="${country.code}" d="m[^"]+"`),
      );
      const [x0, y0, x1, y1] = worldMap.countries[country.code]?.box ?? [1, 1, 0, 0];
      const inMap = 0 <= x0 && x0 <= x1 && x1 <= worldMap.width && 0 <= y0 && y0 <= y1;
      expect(inMap && y1 <= worldMap.height, `box of ${country.code}`).toBe(true);
    }
  });
});

describe("official languages", () => {
  it("gives every country its official languages, each with a French name", () => {
    for (const { code, languages } of countries) {
      expect(languages?.length ?? 0, code).toBeGreaterThan(0);
      for (const language of languages ?? []) {
        expect(language.name, code).toMatch(/^\p{Ll}[\p{L} -]*$/u);
      }
    }
  });

  it("makes the Course 780 Concepts: a flag, a capital, a location and languages per country", () => {
    const concepts = countries.flatMap((country) =>
      country.languages === undefined
        ? ["flag", "capital", "location"]
        : ["flag", "capital", "location", "language"],
    );
    expect(concepts).toHaveLength(780);
  });

  it("lists every language official at national level, and only those", () => {
    const languages = (code: string) => byCode.get(code)?.languages?.map(({ name }) => name);
    expect(languages("CH")).toEqual(["allemand", "français", "italien", "romanche"]);
    expect(languages("BE")).toEqual(["néerlandais", "français", "allemand"]);
    expect(languages("IN")).toEqual(["hindi", "anglais"]);
    // De facto national language, no regional co-official ones.
    expect(languages("GB")).toEqual(["anglais"]);
    expect(languages("US")).toEqual(["anglais"]);
    expect(languages("ES")).toEqual(["espagnol"]);
  });
});

describe("Africa and the Middle East", () => {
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
});

describe("the Americas, Asia and Oceania", () => {
  const codesOf = (lessons: typeof americas) =>
    lessons.flatMap((lesson) => lesson.countries.map((country) => country.code)).toSorted();

  it("cover every UN member of these regions, each in its own region", () => {
    expect(codesOf(americas)).toEqual(
      // prettier-ignore
      ["AG", "AR", "BB", "BO", "BR", "BS", "BZ", "CA", "CL", "CO", "CR", "CU", "DM", "DO", "EC", "GD", "GT", "GY", "HN", "HT", "JM", "KN", "LC", "MX", "NI", "PA", "PE", "PY", "SR", "SV", "TT", "US", "UY", "VC", "VE"],
    );
    expect(codesOf(asia)).toEqual(
      // prettier-ignore
      ["AF", "BD", "BN", "BT", "CN", "ID", "IN", "JP", "KG", "KH", "KP", "KR", "KZ", "LA", "LK", "MM", "MN", "MV", "MY", "NP", "PH", "PK", "SG", "TH", "TJ", "TL", "TM", "UZ", "VN"],
    );
    expect(codesOf(oceania)).toEqual(
      // prettier-ignore
      ["AU", "FJ", "FM", "KI", "MH", "NR", "NZ", "PG", "PW", "SB", "TO", "TV", "VU", "WS"],
    );
  });
});
