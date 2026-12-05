import type { Exercise } from "@vca2/contracts";
import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import {
  answerExercise,
  conceptOf,
  descriptionOf,
  type Client,
  playSession,
  runScenario,
  storedMastery,
  matchItems,
  fixtureCourseId,
} from "./harness.ts";

/** Four flags at Mastery 2, so a one-Exercise Session pairs exactly these. */
const known = ["FR", "DE", "BE", "CH"];
const scenario = {
  tuning: { sessionLength: 1, newConceptsPerSession: 0, matchPairsShare: 1 },
  mastery: { learner: known.map((code) => ({ conceptId: `${code}/flag`, mastery: 2 })) },
};

/**
 * Pairs France's flag with Germany's name, then the Belgian name with the
 * Swiss flag, and pairs everything correctly after that.
 */
const pairWithTwoMistakes = (client: Client) =>
  Effect.gen(function* () {
    const started = yield* client.sessions.start({
      payload: { learnerId: "learner", courseId: fixtureCourseId, lessonId: "west" },
    });
    const exercise = started.exercise;
    const items = matchItems(exercise);
    const attempts = [
      { first: items.FR!.prompt, second: items.DE!.answer },
      { first: items.FR!.prompt, second: items.FR!.answer },
      // Tapped from the other side: the Belgian name is the prompt side.
      { first: items.BE!.answer, second: items.CH!.prompt },
      ...Object.values(items)
        .filter((item) => item !== items.FR)
        .map((item) => ({ first: item.answer, second: item.prompt })),
    ];
    const answered = yield* client.sessions.answer({
      params: { sessionId: started.sessionId },
      payload: { exerciseId: exercise.id, answer: { _tag: "MatchPairs", attempts } },
    });
    return { sessionId: started.sessionId, exercise, answered };
  });

test("a pairing log scores +1 for each Concept paired right first time and -1 for the prompt side of each wrong pairing", async () => {
  const { exercise, answered, stored } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const played = yield* pairWithTwoMistakes(client);
        const stored: Record<string, number | undefined> = {};
        for (const code of known) stored[code] = yield* storedMastery("learner", `${code}/flag`);
        return { ...played, stored };
      }),
    scenario,
  );

  expect(exercise.game._tag).toBe("MatchPairs");
  expect(Object.keys(matchItems(exercise)).sort()).toEqual([...known].sort());
  expect(stored).toEqual({ FR: 1, DE: 3, BE: 1, CH: 3 });
  expect(answered.feedback.verdict).toBe("wrong");
  expect(
    Object.fromEntries(
      answered.feedback.masteryChanges.map(({ conceptId, mastery }) => [conceptId, mastery]),
    ),
  ).toEqual({ "FR/flag": 1, "DE/flag": 3, "BE/flag": 1, "CH/flag": 3 });
});

test("a wrong match pairs answer carries the Descriptions of the wrong pairs only", async () => {
  const { answered } = await runScenario(pairWithTwoMistakes, scenario);

  expect(answered.feedback.descriptions).toEqual(
    ["FR/flag", "BE/flag"].map((conceptId) => ({
      conceptId,
      description: descriptionOf(conceptId),
    })),
  );
});

test("only the mismatched Concepts come back as Retries", async () => {
  const retries = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const { sessionId, answered } = yield* pairWithTwoMistakes(client);
        const retries: Array<Exercise> = [];
        let next = answered.next;
        while (next._tag === "NextExercise" && retries.length < 10) {
          retries.push(next.exercise);
          next = (yield* answerExercise(client, sessionId, next.exercise, true)).next;
        }
        return retries;
      }),
    scenario,
  );

  expect(retries.map(conceptOf).sort()).toEqual(["BE/flag", "FR/flag"]);
});

test("match pairs Exercises pair only Concepts that have had their Introduction", async () => {
  const turns = await runScenario((client) => playSession(client, "learner"), {
    tuning: { matchPairsShare: 1 },
    mastery: { learner: [...scenario.mastery.learner, { conceptId: "FR/capital", mastery: 2 }] },
  });

  const introduced = new Set(scenario.mastery.learner.map(({ conceptId }) => conceptId));
  introduced.add("FR/capital");
  const paired = [];
  for (const { exercise } of turns) {
    for (const { conceptId } of exercise.introductions) introduced.add(conceptId);
    if (exercise.game._tag !== "MatchPairs") continue;
    const kind = exercise.game.left[0]!.face._tag === "Flag" ? "flag" : "capital";
    for (const code of Object.keys(matchItems(exercise))) {
      paired.push(`${code}/${kind}`);
      expect(introduced).toContain(`${code}/${kind}`);
    }
  }
  expect(paired.length).toBeGreaterThan(0);
});
