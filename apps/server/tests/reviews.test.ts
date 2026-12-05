import { Duration, Effect } from "effect";
import { TestClock } from "effect/testing";
import { expect, test } from "vite-plus/test";
import { conceptOf, daysAgo, playSession, runScenario, type Turn } from "./harness.ts";

const reviewedIn = (turns: ReadonlyArray<Turn>) =>
  turns.filter(({ exercise }) => exercise.review).map(({ exercise }) => conceptOf(exercise));

const mastered = (conceptId: string, answeredDaysAgo: number) => ({
  conceptId,
  mastery: 5,
  lastAnsweredAt: daysAgo(answeredDaysAgo),
});

test("Reviews pick the Mastered Concept answered longest ago, and a reviewed one goes to the back of the line", async () => {
  const reviews = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const reviews = [];
        for (let day = 0; day < 4; day++) {
          reviews.push(reviewedIn(yield* playSession(client, "learner")));
          yield* TestClock.adjust(Duration.days(1));
        }
        return reviews;
      }),
    {
      // Short Sessions with plenty to practise, so none of it gets Mastered along the way.
      tuning: { sessionLength: 3, reviewsPerSession: { min: 1, max: 1 }, newConceptsPerSession: 0 },
      mastery: {
        learner: [
          // Not in Course order, so the order can only come from the times.
          mastered("BE/flag", 10),
          mastered("FR/flag", 30),
          mastered("DE/flag", 20),
          // Plenty to practise in the same Lesson.
          ...["FR", "DE", "BE", "CH"].flatMap((code) =>
            ["capital", "location", "language"].map((kind) => ({
              conceptId: `${code}/${kind}`,
              mastery: 0,
            })),
          ),
          { conceptId: "CH/flag", mastery: 0 },
        ],
      },
    },
  );

  expect(reviews).toEqual([["FR/flag"], ["DE/flag"], ["BE/flag"], ["FR/flag"]]);
});

test("a Session with nothing left to practise reviews the Mastered Concepts answered longest ago", async () => {
  const codes = ["FR", "DE", "BE", "CH", "ES", "IT", "PT", "US", "BO"];
  // Twelve Mastered flags and capitals, answered on scrambled days.
  const rows = codes
    .flatMap((code) => [`${code}/flag`, `${code}/capital`])
    .slice(0, 12)
    .map((conceptId, index) => mastered(conceptId, ((index * 5) % 12) + 1));
  const turns = await runScenario((client) => playSession(client, "learner"), {
    tuning: { newConceptsPerSession: 0, sessionLength: 4 },
    mastery: { learner: rows },
    // Every Lesson open, so their Concepts can be reviewed.
    completed: { learner: ["west", "south"] },
  });

  // The first Lesson's answered 12, 11 and 9 days ago, and the other Lessons' answered longest ago (10).
  expect(reviewedIn(turns).sort()).toEqual(["BE/flag", "CH/capital", "DE/flag", "ES/capital"]);
});
