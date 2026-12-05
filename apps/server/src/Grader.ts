import type { Answer, Feedback, Verdict } from "@vca2/contracts";
import type { MatchedConcept, PlannedExercise } from "./SessionBuilder.ts";

/** How the answer went for one Concept. */
export interface Score {
  readonly conceptId: string;
  readonly verdict: Verdict;
}

export interface Graded {
  readonly feedback: Omit<Feedback, "masteryChanges">;
  /** One per Concept the answer scored. */
  readonly scores: ReadonlyArray<Score>;
}

/** Checks the Learner's answer against a planned Exercise. Mastery is scored separately. */
export const grade = (planned: PlannedExercise, answer: Answer): Graded => {
  if (planned.matchPairs !== undefined) {
    return gradeMatchPairs(planned, planned.matchPairs, answer);
  }
  const { solution } = planned;
  const correct =
    answer._tag === "MultipleChoice" &&
    solution._tag === "MultipleChoice" &&
    answer.optionId === solution.optionId;
  const verdict = correct ? "correct" : "wrong";
  return {
    feedback: { verdict, correctAnswer: planned.correctAnswer, solution },
    scores: [{ conceptId: planned.conceptId, verdict }],
  };
};

/**
 * Grades the ordered log of pairing attempts. A Concept paired right on its
 * first attempt scores correct. A wrong pairing counts against the Concept of
 * the item tapped first (the prompt side), however many times it happens. A
 * Concept never paired right also counts as wrong. Attempts on items already
 * locked in, unknown items or two items from the same column are ignored.
 */
const gradeMatchPairs = (
  planned: PlannedExercise,
  matched: ReadonlyArray<MatchedConcept>,
  answer: Answer,
): Graded => {
  const items = new Map<string, { readonly conceptId: string; readonly side: "left" | "right" }>();
  for (const { conceptId, left, right } of matched) {
    items.set(left, { conceptId, side: "left" });
    items.set(right, { conceptId, side: "right" });
  }
  const locked = new Set<string>();
  const mismatched = new Set<string>();
  for (const { first, second } of answer._tag === "MatchPairs" ? answer.attempts : []) {
    const a = items.get(first);
    const b = items.get(second);
    if (a === undefined || b === undefined || a.side === b.side) continue;
    if (locked.has(a.conceptId) || locked.has(b.conceptId)) continue;
    if (a.conceptId === b.conceptId) locked.add(a.conceptId);
    else mismatched.add(a.conceptId);
  }
  const scores = matched.map(({ conceptId }) => ({
    conceptId,
    verdict:
      locked.has(conceptId) && !mismatched.has(conceptId)
        ? ("correct" as const)
        : ("wrong" as const),
  }));
  return {
    feedback: {
      verdict: scores.every((score) => score.verdict === "correct") ? "correct" : "wrong",
      correctAnswer: planned.correctAnswer,
      solution: planned.solution,
    },
    scores,
  };
};
