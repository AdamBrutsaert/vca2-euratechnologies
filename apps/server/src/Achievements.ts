import type { AchievementListing } from "@vca2/contracts";

/** What Achievements are judged on, as a Session ends: that Session included. */
export interface LearnerStats {
  /** Whether the Session that just ended was finished: a Rumble that isn't a Clear isn't. */
  readonly finishedSession: boolean;
  /** Whether the Session that just ended had every Exercise right the first time. */
  readonly perfectSession: boolean;
  /** The longest Run of the Session that just ended. */
  readonly bestRun: number;
  /** Whether the Session that just ended was a Rumble Cleared. */
  readonly clear: boolean;
  /** Whether the Session that just ended was a Rumble Cleared with no Life lost. */
  readonly perfectClear: boolean;
  /** The Learner's Streak, in days. */
  readonly streak: number;
  /** Every XP the Learner has earned. */
  readonly xp: number;
  /** Concepts the Learner has Mastered, in every Course. */
  readonly masteredConcepts: number;
  /** Lessons, in every Course, whose every Concept the Learner has Mastered. */
  readonly masteredLessons: number;
}

/**
 * The stats of a Learner as a Session ends, from their Mastery of each
 * Concept: Mastered Concepts and Lessons are counted over `lessons`, every
 * Lesson of the catalogue.
 */
export const statsOf = (input: {
  readonly lessons: ReadonlyArray<{ readonly conceptIds: ReadonlyArray<string> }>;
  readonly masteryOf: ReadonlyMap<string, number>;
  readonly masteryThreshold: number;
  readonly finishedSession: boolean;
  readonly perfectSession: boolean;
  readonly bestRun: number;
  readonly clear: boolean;
  readonly perfectClear: boolean;
  readonly streak: number;
  readonly xp: number;
}): LearnerStats => {
  const isMastered = (id: string) => (input.masteryOf.get(id) ?? 0) >= input.masteryThreshold;
  return {
    finishedSession: input.finishedSession,
    perfectSession: input.perfectSession,
    bestRun: input.bestRun,
    clear: input.clear,
    perfectClear: input.perfectClear,
    streak: input.streak,
    xp: input.xp,
    masteredConcepts: input.lessons.flatMap(({ conceptIds }) => conceptIds.filter(isMastered))
      .length,
    masteredLessons: input.lessons.filter(
      ({ conceptIds }) => conceptIds.length > 0 && conceptIds.every(isMastered),
    ).length,
  };
};

/** An Achievement of the catalogue, with what unlocks it. */
export interface Achievement extends AchievementListing {
  readonly earned: (stats: LearnerStats) => boolean;
}

/**
 * Every Achievement, in the order the Achievements page shows them. Their IDs
 * are stored once unlocked: never change or reuse one.
 */
export const achievements: ReadonlyArray<Achievement> = [
  {
    achievementId: "first-session",
    title: "Premier plongeon",
    description: "Termine ta première session.",
    earned: (stats) => stats.finishedSession,
  },
  {
    achievementId: "perfect-session",
    title: "Sans une égratignure",
    description: "Termine une session sans une seule erreur du premier coup.",
    earned: (stats) => stats.perfectSession,
  },
  {
    achievementId: "run-10",
    title: "En feu",
    description: "Réussis 10 exercices d’affilée.",
    earned: (stats) => stats.bestRun >= 10,
  },
  {
    achievementId: "streak-3",
    title: "Ça devient une habitude",
    description: "Atteins ton objectif du jour 3 jours de suite.",
    earned: (stats) => stats.streak >= 3,
  },
  {
    achievementId: "streak-7",
    title: "Une semaine sans couler",
    description: "Atteins ton objectif du jour 7 jours de suite.",
    earned: (stats) => stats.streak >= 7,
  },
  {
    achievementId: "streak-30",
    title: "Increvable",
    description: "Atteins ton objectif du jour 30 jours de suite.",
    earned: (stats) => stats.streak >= 30,
  },
  {
    achievementId: "lesson-mastered",
    title: "Leçon domptée",
    description: "Maîtrise toutes les notions d’une leçon.",
    earned: (stats) => stats.masteredLessons >= 1,
  },
  {
    achievementId: "xp-100",
    title: "Cent pour cent motivé",
    description: "Gagne 100 XP au total.",
    earned: (stats) => stats.xp >= 100,
  },
  {
    achievementId: "xp-500",
    title: "Machine à XP",
    description: "Gagne 500 XP au total.",
    earned: (stats) => stats.xp >= 500,
  },
  {
    achievementId: "mastered-50",
    title: "Tête bien pleine",
    description: "Maîtrise 50 notions, tous cours confondus.",
    earned: (stats) => stats.masteredConcepts >= 50,
  },
  {
    achievementId: "rumble-clear",
    title: "Survivant",
    description: "Boucle ton premier Rumble, avec au moins une vie en réserve.",
    earned: (stats) => stats.clear,
  },
  {
    achievementId: "rumble-perfect-clear",
    title: "Intouchable",
    description: "Boucle un Rumble sans perdre une seule vie.",
    earned: (stats) => stats.perfectClear,
  },
];

/** An Achievement as the Learner reads it, without what unlocks it. */
export const listingOf = ({ achievementId, title, description }: Achievement) => ({
  achievementId,
  title,
  description,
});

/** The IDs of every Achievement the stats earn, unlocked already or not. */
export const earnedBy = (stats: LearnerStats): ReadonlyArray<string> =>
  achievements
    .filter((achievement) => achievement.earned(stats))
    .map(({ achievementId }) => achievementId);
