import { expect, test } from "vite-plus/test";
import { playSession, runScenario } from "./harness.ts";

test("location Concepts are introduced in Course order with a map Introduction, apart from the flag and capital Concepts", async () => {
  const turns = await runScenario((client) => playSession(client, "learner"), {
    mastery: {
      learner: [
        { conceptId: "FR/flag", mastery: 5 },
        { conceptId: "FR/capital", mastery: 5 },
      ],
    },
  });

  const introductions = turns.flatMap(({ exercise }) => exercise.introductions);
  expect(introductions.map(({ conceptId }) => conceptId)).toEqual([
    "FR/location",
    "DE/flag",
    "DE/capital",
  ]);
  expect(introductions[0]).toEqual({
    conceptId: "FR/location",
    heading: "Nouveau pays sur la carte",
    fact: { _tag: "Map", map: "world", place: "FR" },
    subject: { _tag: "Text", text: "France" },
    context: { _tag: "Flag", countryCode: "FR" },
    description: "À l’ouest de l’Europe, entre l’Atlantique et la Méditerranée.",
  });
  const locationTurn = turns.find(({ exercise }) => exercise.introductions.length > 0)!;
  expect(locationTurn.answered.feedback.masteryChanges).toEqual([
    expect.objectContaining({ conceptId: "FR/location", name: "France (carte)" }),
  ]);
});
