import type { Answer, Feedback } from "@vca2/contracts";
import type { PlannedExercise } from "./SessionBuilder.ts";

/** Checks the Learner's answer against a planned Exercise. */
export const grade = (planned: PlannedExercise, answer: Answer): Feedback => {
  const { solution } = planned;
  const correct = answer._tag === solution._tag && answer.optionId === solution.optionId;
  return {
    verdict: correct ? "correct" : "wrong",
    correctAnswer: planned.correctAnswer,
    solution,
  };
};
