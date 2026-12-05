import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { choose, runScenario } from "./harness.ts";

test("starting a Session, answering and reading Course progress take the Learner's time zone, known or not", async () => {
  const { answered, progress } = await runScenario((client) =>
    Effect.gen(function* () {
      const started = yield* client.sessions.start({
        payload: { learnerId: "learner", timeZone: "Europe/Paris" },
      });
      const answered = yield* client.sessions.answer({
        params: { sessionId: started.sessionId },
        payload: {
          exerciseId: started.exercise.id,
          answer: choose(started.exercise, true),
          // Unknown zones fall back to UTC rather than being refused.
          timeZone: "Mars/Olympus_Mons",
        },
      });
      const progress = yield* client.progress.course({
        params: { learnerId: "learner" },
        query: { timeZone: "Asia/Tokyo" },
      });
      return { answered, progress };
    }),
  );

  expect(answered.feedback.verdict).toBe("correct");
  expect(progress.inProgress).toBe(1);
});
