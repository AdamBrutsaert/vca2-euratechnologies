import type { ConceptProgressStatus, LessonProgress } from "@vca2/contracts";
import { expect, test } from "vite-plus/test";
import { knowledgeMapOf } from "../src/progress/knowledgeMap.ts";

const facts = ["flag", "capital", "location", "language"];

/** A Lesson of countries, each with its four Facts' statuses in `facts` order. */
const lesson = (
  locked: boolean,
  countries: Record<string, ReadonlyArray<ConceptProgressStatus>>,
): LessonProgress => ({
  lessonId: Object.keys(countries).join("-"),
  title: "",
  mastered: 0,
  inProgress: 0,
  unseen: 0,
  prerequisites: [],
  locked,
  completed: false,
  concepts: Object.entries(countries).flatMap(([code, statuses]) =>
    statuses.map((status, index) => ({ conceptId: `${code}/${facts[index]}`, status })),
  ),
});

const U = "Unseen";
const P = "InProgress";
const M = "Mastered";

test("each country is shaded by its Facts: grey, warm, deeper with each Mastered, gold when all are; grey when Locked, yet Mastered once all its Facts are", () => {
  const map = knowledgeMapOf([
    lesson(false, {
      FR: [U, U, U, U],
      DE: [P, U, P, U],
      BE: [M, P, U, U],
      CH: [M, M, P, U],
      ES: [M, M, M, P],
      IT: [M, M, M, M],
    }),
    lesson(true, { US: [M, M, M, M], BO: [P, U, U, U] }),
  ]);

  expect(map.countries).toEqual([
    { countryCode: "FR", shade: "unseen" },
    { countryCode: "DE", shade: "started" },
    { countryCode: "BE", shade: "mastered-1" },
    { countryCode: "CH", shade: "mastered-2" },
    { countryCode: "ES", shade: "mastered-3" },
    { countryCode: "IT", shade: "gold" },
    { countryCode: "US", shade: "unseen" },
    { countryCode: "BO", shade: "unseen" },
  ]);
  expect({ mastered: map.mastered, total: map.total }).toEqual({ mastered: 2, total: 8 });
});
