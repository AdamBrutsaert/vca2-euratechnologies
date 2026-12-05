import { describe, expect, it } from "vite-plus/test";
import { elements, familyNames } from "../src/elements.ts";

const all = elements.lessons.flatMap((lesson) => lesson.elements);
const bySymbol = new Map(all.map((element) => [element.symbol, element]));

describe("the Science Course", () => {
  it("has the 118 elements once each, by atomic number", () => {
    expect(all.map((element) => element.number).toSorted((a, b) => a - b)).toEqual(
      Array.from({ length: 118 }, (_, index) => index + 1),
    );
  });

  it("has unique Lesson IDs, symbols and names", () => {
    const unique = (values: ReadonlyArray<string>) => new Set(values).size === values.length;
    expect(unique(elements.lessons.map((lesson) => lesson.id))).toBe(true);
    expect(unique(all.map((element) => element.symbol))).toBe(true);
    const names = all.flatMap((element) => [element.name, ...element.alternativeNames]);
    // Told apart the way typed answers are: case and accents aside.
    expect(
      unique(
        names.map((name) =>
          name
            .normalize("NFD")
            .replace(/\p{Diacritic}/gu, "")
            .toLowerCase(),
        ),
      ),
    ).toBe(true);
    for (const element of all) {
      expect(element.symbol).toMatch(/^[A-Z][a-z]?$/);
      expect(element.name, element.symbol).toMatch(/^\p{Lu}\p{Ll}+$/u);
    }
  });

  it("names elements and their symbols as French periodic tables do", () => {
    const named = (symbol: string) => bySymbol.get(symbol)?.name;
    expect(named("H")).toBe("Hydrogène");
    expect(named("N")).toBe("Azote");
    expect(named("Fe")).toBe("Fer");
    expect(named("Sn")).toBe("Étain");
    expect(named("W")).toBe("Tungstène");
    expect(named("Au")).toBe("Or");
    expect(named("Hg")).toBe("Mercure");
    expect(named("Ts")).toBe("Tennesse");
    expect(named("Og")).toBe("Oganesson");
  });

  it("places every element in its period and group, the lanthanides and actinides in their own rows", () => {
    const at = (symbol: string) => {
      const element = bySymbol.get(symbol)!;
      return [element.number, element.period, element.group];
    };
    expect(at("H")).toEqual([1, 1, 1]);
    expect(at("He")).toEqual([2, 1, 18]);
    expect(at("B")).toEqual([5, 2, 13]);
    expect(at("Ar")).toEqual([18, 3, 18]);
    expect(at("Sc")).toEqual([21, 4, 3]);
    expect(at("Fe")).toEqual([26, 4, 8]);
    expect(at("Xe")).toEqual([54, 5, 18]);
    expect(at("Ba")).toEqual([56, 6, 2]);
    expect(at("La")).toEqual([57, 6, undefined]);
    expect(at("Lu")).toEqual([71, 6, undefined]);
    expect(at("Hf")).toEqual([72, 6, 4]);
    expect(at("Rn")).toEqual([86, 6, 18]);
    expect(at("U")).toEqual([92, 7, undefined]);
    expect(at("Rf")).toEqual([104, 7, 4]);
    expect(at("Og")).toEqual([118, 7, 18]);
  });

  it("gives each element its family", () => {
    const familyOf = (symbol: string) => bySymbol.get(symbol)?.family;
    expect(familyOf("H")).toBe("nonmetal");
    expect(familyOf("Na")).toBe("alkaliMetal");
    expect(familyOf("Ca")).toBe("alkalineEarthMetal");
    expect(familyOf("Fe")).toBe("transitionMetal");
    expect(familyOf("Al")).toBe("postTransitionMetal");
    expect(familyOf("Si")).toBe("metalloid");
    expect(familyOf("Cl")).toBe("halogen");
    expect(familyOf("Ne")).toBe("nobleGas");
    expect(familyOf("Nd")).toBe("lanthanide");
    expect(familyOf("Pu")).toBe("actinide");
    // Groups 1 and 2 are the alkali and alkaline earth metals, hydrogen aside.
    for (const element of all.filter(({ group }) => group === 1 || group === 2)) {
      if (element.symbol === "H") continue;
      expect(element.family, element.symbol).toBe(
        element.group === 1 ? "alkaliMetal" : "alkalineEarthMetal",
      );
    }
  });

  it("describes every element in a sentence or two, without giving its symbol, family or place away", () => {
    for (const { symbol, description, family } of all) {
      expect(description?.trim(), symbol).toBeTruthy();
      expect(description.length, symbol).toBeLessThanOrEqual(200);
      // The symbol as a word of its own, so "Ce" is caught but not "Cette".
      expect(description, symbol).not.toMatch(new RegExp(`(?<!\\p{L})${symbol}(?!\\p{L})`, "u"));
      expect(description, symbol).not.toMatch(/période|groupe|colonne/i);
      expect(description.toLowerCase(), symbol).not.toContain(familyNames[family]);
    }
  });

  it("groups elements in Lessons by row, the lanthanides and actinides apart", () => {
    expect(elements.lessons.map((lesson) => lesson.title)).toEqual([
      "Périodes 1 et 2",
      "Période 3",
      "Période 4",
      "Période 5",
      "Période 6",
      "Lanthanides",
      "Actinides",
      "Période 7",
    ]);
    for (const lesson of elements.lessons) {
      const series = lesson.id === "lanthanides" || lesson.id === "actinides";
      for (const element of lesson.elements) {
        expect(element.group === undefined, element.symbol).toBe(series);
        expect(element.family === "lanthanide" || element.family === "actinide").toBe(series);
      }
    }
  });
});
