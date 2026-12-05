import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { playSession, read, runScenario } from "./harness.ts";

/** The Recall Games: the Learner produces the answer, with no options shown. */
const recallGames = ["TypeAnswer", "PickOnMap"];

test("Recall Games never appear for a Concept below Mastery 2, and do appear from Mastery 2", async () => {
  const low = ["FR/flag", "DE/capital", "IT/location"];
  const high = ["BE/flag", "CH/capital", "PT/location"];
  const recalled = new Set<string>();
  for (let seed = 0; seed < 10; seed++) {
    const turns = await runScenario(
      (client) =>
        Effect.map(
          Effect.all(
            ["west", "south"].map((lessonId) =>
              playSession(client, "learner", undefined, { lessonId }),
            ),
          ),
          (sessions) => sessions.flat(),
        ),
      {
        seed: String(seed),
        completed: { learner: ["west"] },
        mastery: {
          learner: [
            ...low.map((conceptId) => ({ conceptId, mastery: 1 })),
            ...high.map((conceptId) => ({ conceptId, mastery: 2 })),
          ],
        },
      },
    );
    for (const { exercise } of turns) {
      const { conceptId, game } = read(exercise);
      if (recallGames.includes(game)) recalled.add(conceptId);
    }
  }

  // Concepts introduced during these Sessions start at 0, so they never get one either.
  expect([...recalled].sort()).toEqual([...high].sort());
});
