import type { Answer, Feedback } from "@vca2/contracts";
import type { PlannedExercise } from "./SessionBuilder.ts";

type Graded = Omit<Feedback, "masteryChanges">;

/** Checks the Learner's answer against a planned Exercise. Mastery is scored separately. */
export const grade = (planned: PlannedExercise, answer: Answer): Graded => {
  const { solution, correctAnswer } = planned;
  switch (answer._tag) {
    case "MultipleChoice": {
      const correct = solution._tag === "MultipleChoice" && answer.optionId === solution.optionId;
      return { verdict: correct ? "correct" : "wrong", correctAnswer, solution };
    }
    case "TypeAnswer":
      return gradeTyped(planned, answer.text);
    case "PickOnMap": {
      const correct = solution._tag === "PickOnMap" && answer.countryCode === solution.countryCode;
      return { verdict: correct ? "correct" : "wrong", correctAnswer, solution };
    }
  }
};

/** Names from this many letters (once normalized) forgive one typo. */
const typoMinLength = 5;

/**
 * Accepts a typed name forgivingly: any accepted name, ignoring case,
 * accents, hyphens, spaces, apostrophes and a leading article; and with one
 * typo on a longer name, in which case the feedback gives the spelling to watch.
 */
const gradeTyped = (planned: PlannedExercise, text: string): Graded => {
  const { solution, correctAnswer } = planned;
  const typed = normalize(text);
  const accepted = planned.accepted ?? [];
  if (typed !== "" && accepted.some((name) => normalize(name) === typed)) {
    return { verdict: "correct", correctAnswer, solution };
  }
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
