import type { ConceptStatus, RunMilestone } from "@vca2/contracts";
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
  /** Exercises in a Rumble: its fixed length. */
  readonly rumbleLength: number;
  /** Lives a Rumble starts with: each wrong answer costs one. */
  readonly rumbleLives: number;
  /** Sessions a Learner must finish in one local day to meet their Daily goal. */
  readonly dailyGoal: number;
  /** XP for each Exercise answered right the first time; Retries earn nothing. */
  readonly xpPerFirstTry: number;
  /** XP for finishing a Session. */
  readonly xpSessionFinished: number;
  /** XP on top of that for a perfect Session: every Exercise right the first time. */
  readonly xpPerfectSession: number;
  /**
   * Bonus XP for reaching a Run milestone: each listed Run earns its bonus,
   * then every `every` more after the last listed one earns `bonus`.
   */
  readonly runMilestones: {
    readonly listed: ReadonlyArray<RunMilestone>;
    readonly every: number;
    readonly bonus: number;
  };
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
  rumbleLength: 30,
  rumbleLives: 3,
  dailyGoal: 2,
  xpPerFirstTry: 1,
  xpSessionFinished: 5,
  xpPerfectSession: 5,
  runMilestones: {
    listed: [
      { run: 3, bonus: 2 },
      { run: 5, bonus: 5 },
      { run: 10, bonus: 10 },
    ],
    every: 5,
    bonus: 10,
  },
  leagueSize: 30,
  promotedPerLeague: 7,
  demotedPerLeague: 5,
};

/** Defaults to {@link defaultTuning}; provide another value to override it. */
export const Tuning = Context.Reference<TuningShape>("server/Tuning", {
  defaultValue: () => defaultTuning,
});

/** The XP answers earn: some for each one right the first time, plus their Run milestones' bonuses. */
export const xpOfAnswers = (firstTriesCorrect: number, runBonuses: number, tuning: TuningShape) =>
  firstTriesCorrect * tuning.xpPerFirstTry + runBonuses;

/**
 * The XP a finished Session earns: its answers' XP, some for finishing it,
 * and more when every Exercise was right the first time.
 */
export const xpOfSession = (
  firstTriesCorrect: number,
  total: number,
  runBonuses: number,
  tuning: TuningShape,
) =>
  xpOfAnswers(firstTriesCorrect, runBonuses, tuning) +
  tuning.xpSessionFinished +
  (firstTriesCorrect === total ? tuning.xpPerfectSession : 0);

/** Where a Concept with this Mastery stands: Mastered from the threshold on, In progress below. */
export const conceptStatusOf = (
  mastery: number,
  tuning: Pick<TuningShape, "masteryThreshold">,
): ConceptStatus => (mastery >= tuning.masteryThreshold ? "Mastered" : "InProgress");

/** The bonus XP a Run earns as it reaches `run`: 0 unless `run` is a milestone. */
export const runBonusAt = (run: number, { runMilestones }: TuningShape): number => {
  const { listed, every, bonus } = runMilestones;
  const exact = listed.find((milestone) => milestone.run === run);
  if (exact !== undefined) return exact.bonus;
  const last = listed[listed.length - 1]?.run ?? 0;
  return run > last && (run - last) % every === 0 ? bonus : 0;
};
