import type { ConceptProgress, ConceptProgressStatus, LessonProgress } from "@vca2/contracts";
import { expect, test } from "vite-plus/test";
import { knowledgeMapOf } from "../src/progress/knowledgeMap.ts";

const facts = ["flag", "capital", "location"];

/** A Lesson of countries, each with its three Facts' statuses in `facts` order. */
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
    statuses.map((status, index): ConceptProgress => {
      const conceptId = `${code}/${facts[index]}`;
      return status === "Unseen"
        ? { conceptId, status }
        : {
            conceptId,
            status,
            name: conceptId,
            fact: { _tag: "Text", text: code },
            description: "",
          };
    }),
  ),
});

const U = "Unseen";
const P = "InProgress";
const M = "Mastered";

test("each Place is shaded by its Facts: grey, warm, deeper with each Mastered, gold when all are; grey when Locked, yet Mastered once all its Facts are", () => {
  const map = knowledgeMapOf([
    lesson(false, {
      FR: [U, U, U],
      DE: [P, U, P],
      BE: [M, P, U],
      CH: [M, M, P],
      IT: [M, M, M],
    }),
    lesson(true, { US: [M, M, M], BO: [P, U, U] }),
  ]);

  expect(map.map).toBe("world");
  expect(map.places).toEqual([
    { code: "FR", shade: "unseen" },
    { code: "DE", shade: "started" },
    { code: "BE", shade: "mastered-1" },
    { code: "CH", shade: "mastered-2" },
    { code: "IT", shade: "gold" },
    { code: "US", shade: "unseen" },
    { code: "BO", shade: "unseen" },
  ]);
  expect({ mastered: map.mastered, total: map.total }).toEqual({ mastered: 2, total: 7 });
});
