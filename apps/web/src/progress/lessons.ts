import type { ConceptCounts, LessonProgress } from "@vca2/contracts";

const pluralRules = new Intl.PluralRules("fr-FR");

/** Picks the French form for `count`: 0 and 1 take the singular. */
export const plural = (count: number, one: string, other: string) =>
  pluralRules.select(count) === "one" ? one : other;

export const totalOf = (counts: ConceptCounts) =>
  counts.mastered + counts.inProgress + counts.unseen;

/** "12 maîtrisés sur 195, 3 en cours", as a meter reads it out. */
export const describe = (counts: ConceptCounts) =>
  `${counts.mastered} ${plural(counts.mastered, "maîtrisé", "maîtrisés")} sur ${totalOf(counts)}, ${counts.inProgress} en cours`;

/** What playing a Lesson does next, as its button says it. */
export const playLabel = (lesson: LessonProgress) =>
  lesson.mastered + lesson.inProgress === 0
    ? "Commencer"
    : lesson.inProgress + lesson.unseen === 0
      ? "Réviser"
      : "Continuer";

/**
 * A Lesson's state, the one place the view reads `locked` and `completed`.
 * Locked wins: a Lesson Completed before it had Prerequisites still waits for them.
 */
export type LessonState = "locked" | "completed" | "open";

export const stateOf = (lesson: LessonProgress): LessonState =>
  lesson.locked ? "locked" : lesson.completed ? "completed" : "open";

const titles = new Intl.ListFormat("fr-FR", { type: "conjunction" });

/**
 * "Termine d’abord Ouest et Sud": the Prerequisites a Locked Lesson is still
 * waiting for, by title, in Course order.
 */
export const waitingFor = (lesson: LessonProgress, lessons: ReadonlyArray<LessonProgress>) =>
  `Termine d’abord ${titles.format(
    lessons
      .filter(
        (other) => lesson.prerequisites.includes(other.lessonId) && stateOf(other) !== "completed",
      )
      .map((other) => other.title),
  )}`;

/** "2 en cours · 11 à découvrir": the Mastered ones are on the meter already. */
export const countsLine = (counts: ConceptCounts) =>
  `${counts.inProgress} en cours · ${counts.unseen} à découvrir`;

/** The Lesson to play next: the first open one not yet Completed, in Course order. */
export const suggestedLessonId = (lessons: ReadonlyArray<LessonProgress>) =>
  lessons.find((lesson) => stateOf(lesson) === "open")?.lessonId;
