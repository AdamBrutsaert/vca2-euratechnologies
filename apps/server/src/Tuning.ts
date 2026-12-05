import type { ConceptStatus } from "@vca2/contracts";
import { Context, Duration } from "effect";

/**
 * Every number that tunes how Sessions feel, in one place. They are first
 * guesses, meant to be adjusted after playing.
 */
export interface TuningShape {
  /** Exercises in a Session, before Retries. */
  readonly sessionLength: number;
  /** Most Unseen Concepts introduced in one Session. */
  readonly newConceptsPerSession: number;
  /** Mastery at which a Concept counts as Mastered. */
  readonly masteryThreshold: number;
  /**
   * Most planned Exercises one Concept takes part in per Session, match pairs
   * included. Kept below `masteryThreshold`, so no Concept goes from Unseen to
   * Mastered in a single Session.
   */
  readonly exercisesPerConcept: number;
  /** New Concepts are introduced only while fewer than this are In progress. */
  readonly inProgressCap: number;
  /** Mastery from which Recall Games may be used for a Concept. */
  readonly recallUnlockMastery: number;
  /** Reviews of Mastered Concepts per Session, when there are any. */
  readonly reviewsPerSession: { readonly min: number; readonly max: number };
  /** Share of practice Exercises played as match pairs, when enough introduced Concepts can be paired. */
  readonly matchPairsShare: number;
  /** Fewest and most Concepts paired in one match pairs Exercise. */
  readonly matchPairsSize: { readonly min: number; readonly max: number };
  /** Options in a multiple choice Exercise, the right one included. */
  readonly optionCount: number;
  /** Other events shown on a place on a timeline Exercise's timeline. */
  readonly timelineLength: number;
  /** Typed names from this many letters (once normalized) forgive one typo. */
  readonly typoMinLength: number;
  /** In a Weak spots Session, how much a Concept just answered wrong outranks one never answered wrong, counted in Mastery. */
  readonly weakSpotsRecencyWeight: number;
  /** In a Weak spots Session, how long a wrong answer keeps weighing, fading out over that time. */
  readonly weakSpotsRecencyWindow: Duration.Duration;
  /** Sessions a Learner must finish in one local day to meet their Daily goal. */
  readonly dailyGoal: number;
  /** XP for each Exercise answered right the first time; Retries earn nothing. */
  readonly xpPerFirstTry: number;
  /** XP for finishing a Session. */
  readonly xpSessionFinished: number;
  /** XP on top of that for a perfect Session: every Exercise right the first time. */
  readonly xpPerfectSession: number;
  /** Most Accounts in one League. */
  readonly leagueSize: number;
  /** Most Accounts of a League moving up a Division at the end of the week. */
  readonly promotedPerLeague: number;
  /** Most Accounts of a League moving down a Division at the end of the week. */
  readonly demotedPerLeague: number;
}

export const defaultTuning: TuningShape = {
  sessionLength: 10,
  newConceptsPerSession: 3,
  masteryThreshold: 5,
  exercisesPerConcept: 4,
  inProgressCap: 6,
  recallUnlockMastery: 2,
  reviewsPerSession: { min: 1, max: 2 },
  matchPairsShare: 0.25,
  matchPairsSize: { min: 4, max: 5 },
  optionCount: 4,
  timelineLength: 3,
  typoMinLength: 5,
  weakSpotsRecencyWeight: 3,
  weakSpotsRecencyWindow: Duration.days(7),
  dailyGoal: 2,
  xpPerFirstTry: 1,
  xpSessionFinished: 5,
  xpPerfectSession: 5,
  leagueSize: 30,
  promotedPerLeague: 7,
  demotedPerLeague: 5,
};

/** Defaults to {@link defaultTuning}; provide another value to override it. */
export const Tuning = Context.Reference<TuningShape>("server/Tuning", {
  defaultValue: () => defaultTuning,
});

/**
 * The XP a finished Session earns: some for each Exercise right the first
 * time, some for finishing it, and more when every Exercise was.
 */
export const xpOfSession = (firstTriesCorrect: number, total: number, tuning: TuningShape) =>
  firstTriesCorrect * tuning.xpPerFirstTry +
  tuning.xpSessionFinished +
  (firstTriesCorrect === total ? tuning.xpPerfectSession : 0);

/** Where a Concept with this Mastery stands: Mastered from the threshold on, In progress below. */
export const conceptStatusOf = (
  mastery: number,
  tuning: Pick<TuningShape, "masteryThreshold">,
): ConceptStatus => (mastery >= tuning.masteryThreshold ? "Mastered" : "InProgress");
