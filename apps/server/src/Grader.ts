import type { Answer, Grading, Verdict } from "@vca2/contracts";
import type { MatchedConcept, PlannedExercise } from "./SessionBuilder.ts";
import type { TuningShape } from "./Tuning.ts";

/** How the answer went for one Concept. */
export interface Score {
  readonly conceptId: string;
  readonly verdict: Verdict;
}

export interface Graded {
  readonly feedback: Grading;
  /** One per Concept the answer scored. */
  readonly scores: ReadonlyArray<Score>;
}

/** Checks the Learner's answer against a planned Exercise. Mastery is scored separately. */
export const grade = (planned: PlannedExercise, answer: Answer, tuning: TuningShape): Graded => {
  if (planned.matchPairs !== undefined) return gradeMatchPairs(planned, planned.matchPairs, answer);
  const feedback = gradeOne(planned, answer, tuning);
  return { feedback, scores: [{ conceptId: planned.conceptId, verdict: feedback.verdict }] };
};

/** Grades an answer about a single Concept. */
const gradeOne = (
  planned: PlannedExercise,
  answer: Answer,
  { typoMinLength }: TuningShape,
): Grading => {
  const { solution, correctAnswer } = planned;
  switch (answer._tag) {
    case "MultipleChoice": {
      const correct = solution._tag === "MultipleChoice" && answer.optionId === solution.optionId;
      return { verdict: correct ? "correct" : "wrong", correctAnswer, solution };
    }
    case "TypeAnswer":
      return gradeTyped(planned, answer.text, typoMinLength);
    case "PickOnMap": {
      const correct = solution._tag === "PickOnMap" && answer.countryCode === solution.countryCode;
      return { verdict: correct ? "correct" : "wrong", correctAnswer, solution };
    }
    case "PlaceOnTimeline": {
      const correct = solution._tag === "PlaceOnTimeline" && answer.position === solution.position;
      return { verdict: correct ? "correct" : "wrong", correctAnswer, solution };
    }
    case "PlaceInPeriodicTable": {
      const correct = solution._tag === "PlaceInPeriodicTable" && answer.number === solution.number;
      return { verdict: correct ? "correct" : "wrong", correctAnswer, solution };
    }
    case "PlaceOnDiagram": {
      const correct = solution._tag === "PlaceOnDiagram" && answer.part === solution.part;
      return { verdict: correct ? "correct" : "wrong", correctAnswer, solution };
    }
    case "MatchPairs":
      return { verdict: "wrong", correctAnswer, solution };
  }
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

/**
 * Accepts a typed name forgivingly: any accepted name, ignoring case,
 * accents, hyphens, spaces, apostrophes and a leading article; and with one
 * typo on a longer name, in which case the feedback gives the spelling to
 * watch. An exact Exercise, such as a date, forgives no typo.
 */
const gradeTyped = (
  planned: PlannedExercise,
  text: string,
  /** Names from this many letters (once normalized) forgive one typo. */
  typoMinLength: number,
): Grading => {
  const { solution, correctAnswer } = planned;
  const typed = normalize(text);
  const accepted = planned.accepted ?? [];
  if (typed !== "" && accepted.some((name) => normalize(name) === typed)) {
    return { verdict: "correct", correctAnswer, solution };
  }
  if (planned.exact === true) return { verdict: "wrong", correctAnswer, solution };
  const meant = accepted.find((name) => {
    const target = normalize(name);
    return target.length >= typoMinLength && withinOneEdit(typed, target);
  });
  if (meant !== undefined) {
    return { verdict: "correct", correctAnswer, solution, watchSpelling: meant };
  }
  return { verdict: "wrong", correctAnswer, solution };
};

/**
 * Keeps only the letters and digits that tell names apart: lower case, no
 * accents, no leading le, la, les or l', no spaces, hyphens or punctuation.
 */
const normalize = (name: string): string =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[’‘`´]/g, "'")
    .trim()
    .replace(/^(?:(?:le|la|les)[\s-]+|l'\s*)/, "")
    .replace(/[^\p{L}\p{N}]/gu, "");

/** Whether one insertion, deletion, substitution or swap of neighbours turns `a` into `b`. */
const withinOneEdit = (a: string, b: string): boolean => {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const restA = a.slice(start, endA);
  const restB = b.slice(start, endB);
  if (restA.length <= 1 && restB.length <= 1) return true;
  // Two neighbouring letters typed the other way round.
  return restA.length === 2 && restB.length === 2 && restA[0] === restB[1] && restA[1] === restB[0];
};
