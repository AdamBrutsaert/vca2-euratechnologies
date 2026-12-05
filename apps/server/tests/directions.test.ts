import { expect, test } from "vite-plus/test";
import { type Direction, playSession, read, runScenario } from "./harness.ts";

test("across seeded Sessions, each Fact is asked in both directions", async () => {
  const asked = new Map<string, Set<Direction>>();
  for (let seed = 0; seed < 3; seed++) {
    const turns = await runScenario((client) => playSession(client, "learner"), {
      seed: String(seed),
      tuning: { newConceptsPerSession: 0 },
      mastery: {
        learner: [
          { conceptId: "FR/flag", mastery: 1 },
          { conceptId: "FR/capital", mastery: 1 },
          { conceptId: "FR/location", mastery: 1 },
        ],
      },
    });
    for (const { exercise } of turns) {
      const { conceptId, direction } = read(exercise);
      asked.set(conceptId, (asked.get(conceptId) ?? new Set()).add(direction));
    }
  }

  expect(asked).toEqual(
    new Map([
      ["FR/flag", new Set(["flag-to-name", "name-to-flag"])],
      ["FR/capital", new Set(["country-to-capital", "capital-to-country"])],
      ["FR/location", new Set(["map-to-name", "name-to-map"])],
    ]),
  );
});
