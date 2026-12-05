import { plural } from "./progress/lessons.ts";

const numbers = new Intl.NumberFormat("fr-FR");

/** A count of rewards as the Learner reads it, e.g. "1 250" for XP. */
export const formatCount = (n: number) => numbers.format(n);

/** What a Streak counts: "jour de série" or "jours de série". */
export const streakDays = (streak: number) => plural(streak, "jour de série", "jours de série");
