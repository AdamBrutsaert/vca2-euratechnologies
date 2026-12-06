import { expect, test } from "vite-plus/test";
import { bestRumbleText, isNewBestRumble } from "../src/session/bestRumble.ts";

const twentyTwo = { correct: 22, cleared: false, length: 30 };
const cleared = { correct: 28, cleared: true, length: 30 };

test("the best Rumble reads as its right answers out of its length, or as Cleared", () => {
  expect([bestRumbleText(twentyTwo), bestRumbleText(cleared)]).toEqual([
    "Record : 22 / 30",
    "Record : bouclé",
  ]);
});

test("a Rumble is a new best when the Course's best changed with it, the first one included", () => {
  expect([
    isNewBestRumble({ bestAfter: twentyTwo }),
    isNewBestRumble({ bestBefore: twentyTwo, bestAfter: cleared }),
    isNewBestRumble({ bestBefore: twentyTwo, bestAfter: twentyTwo }),
  ]).toEqual([true, true, false]);
});
