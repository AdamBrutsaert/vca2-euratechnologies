import type { DailyGoal } from "@vca2/contracts";
import { Clock, DateTime, Effect } from "effect";
import type { FinishedSessions, ProgressStore } from "./ProgressStore.ts";
import { Tuning } from "./Tuning.ts";

/** The Learner's local date now, ISO formatted, e.g. "2026-01-15". */
export const today = (timeZone: DateTime.TimeZone): Effect.Effect<string> =>
  Effect.map(Clock.currentTimeMillis, (millis) =>
    DateTime.formatIsoDate(DateTime.makeZonedUnsafe(millis, { timeZone })),
  );

/** The local date `days` days before the local date `date`. */
export const dayBefore = (date: string, days = 1): string =>
  DateTime.formatIsoDateUtc(DateTime.subtract(DateTime.makeUnsafe(date), { days }));

/**
 * Consecutive local dates, up to `date`, on which at least `goal` Sessions
 * were finished. `date` not met yet doesn't break the Streak: it starts from
 * the day before.
 */
const streakOf = (finished: ReadonlyArray<FinishedSessions>, date: string, goal: number) => {
  const countOn = new Map(finished.map((day) => [day.date, day.count]));
  const met = (day: string) => (countOn.get(day) ?? 0) >= goal;
  let day = met(date) ? date : dayBefore(date);
  let streak = 0;
  while (met(day)) {
    streak++;
    day = dayBefore(day);
  }
  return streak;
};

/** Where the Learner stands on their Daily goal on the local date `date`, and their Streak. */
export const dailyGoalOn = Effect.fn("dailyGoalOn")(function* (
  store: ProgressStore["Service"],
  learnerId: string,
  date: string,
) {
  const { dailyGoal: goal } = yield* Tuning;
  const finished = yield* store.finishedSessions(learnerId);
  return {
    finishedToday: finished.find((day) => day.date === date)?.count ?? 0,
    goal,
    streak: streakOf(finished, date, goal),
  } satisfies DailyGoal;
});
