import { expect, test } from "vite-plus/test";
import { bestRumbleText } from "../src/session/bestRumble.ts";

const twentyTwo = { correct: 22, cleared: false, length: 30 };
const cleared = { correct: 28, cleared: true, length: 30 };

test("the best Rumble reads as its right answers out of its length, or as Cleared", () => {
  expect([bestRumbleText(twentyTwo), bestRumbleText(cleared)]).toEqual([
    "Record : 22 / 30",
    "Record : bouclé",
  ]);
});
