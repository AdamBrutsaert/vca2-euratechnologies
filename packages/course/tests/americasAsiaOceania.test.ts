import { describe, expect, it } from "vite-plus/test";
import { americas, asia, oceania } from "../src/content/americasAsiaOceania.ts";
import { flagsAndCapitals } from "../src/index.ts";

const codesOf = (lessons: typeof americas) =>
  lessons.flatMap((lesson) => lesson.countries.map((country) => country.code)).toSorted();

const capitalsOf = (code: string) =>
  flagsAndCapitals.lessons
    .flatMap((lesson) => lesson.countries)
    .find((country) => country.code === code)
    ?.capitals.map((capital) => capital.name);

describe("the Americas, Asia and Oceania", () => {
  it("cover every UN member of these regions, each once", () => {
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

  it("list every official capital of countries with several", () => {
    expect(capitalsOf("BO")).toEqual(["Sucre", "La Paz"]);
    expect(capitalsOf("LK")).toEqual(["Sri Jayawardenapura Kotte", "Colombo"]);
  });
});
