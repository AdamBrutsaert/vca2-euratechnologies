import type { Html } from "@effect/ui/html";
import type { DailyGoal } from "@vca2/contracts";
import { RewardIcon } from "../components/RewardIcon.ts";
import { plural } from "../progress/lessons.ts";
import { streakDays } from "../rewardText.ts";

/**
 * The Streak flame: lit while there is a Streak, grey without one. When
 * `celebrate` is set (the Streak just went up), it grows and bursts once, as
 * it mounts.
 */
const StreakFlame = <M>(
  h: Html.H<M>,
  flame: { readonly lit: boolean; readonly celebrate: boolean },
) =>
  h.span
    .class("streak-flame")
    .attr("data-celebrate", flame.celebrate ? "" : undefined)
    .children(RewardIcon(h, "flame", { muted: !flame.lit }));

/**
 * The Streak, with its flame, and today's Sessions out of the Daily goal ("1/2").
 * `streakWentUp` celebrates a Streak that went up with the Session just finished.
 */
export const DailyGoalView = <M>(
  h: Html.H<M>,
  dailyGoal: DailyGoal,
  options: { readonly streakWentUp?: boolean } = {},
) =>
  h.section
    .class("daily-goal")
    .attr("aria-label", "Objectif du jour et série")
    .attr("data-met", dailyGoal.finishedToday >= dailyGoal.goal ? "" : undefined)
    .children(
      h.p
        .class("streak")
        .attr("data-active", dailyGoal.streak > 0 ? "" : undefined)
        .children(
          StreakFlame(h, {
            lit: dailyGoal.streak > 0,
            celebrate: options.streakWentUp === true && dailyGoal.streak > 0,
          }),
          h.span.class("streak-count").children(String(dailyGoal.streak)),
          h.span.class("streak-label").children(streakDays(dailyGoal.streak)),
        ),
      h.p
        .class("daily-goal-progress")
        .children(
          RewardIcon(h, "goal", { muted: dailyGoal.finishedToday === 0 }),
          h.span.class("daily-goal-label").children("Objectif du jour"),
          h.span.class("daily-goal-value").children(`${dailyGoal.finishedToday}/${dailyGoal.goal}`),
          h.span
            .class("visually-hidden")
            .children(plural(dailyGoal.finishedToday, " session terminée", " sessions terminées")),
        ),
    );

/**
 * The moment the Session just finished met today's Daily goal, with the new
 * Streak. Meeting the Daily goal is what makes the Streak go up, so the flame
 * celebrates.
 */
export const DailyGoalMetView = <M>(h: Html.H<M>, dailyGoal: DailyGoal) =>
  h.section
    .class("daily-goal-met")
    .attr("aria-labelledby", "daily-goal-met-heading")
    .children(
      StreakFlame(h, { lit: true, celebrate: true }),
      h.div
        .class("daily-goal-met-text")
        .children(
          h.h2
            .class("section-heading")
            .attr("id", "daily-goal-met-heading")
            .children("Objectif du jour atteint"),
          h.p.children(
            `${dailyGoal.finishedToday} ${plural(dailyGoal.finishedToday, "session terminée", "sessions terminées")} aujourd’hui. Ta série passe à ${dailyGoal.streak} ${plural(dailyGoal.streak, "jour", "jours")}.`,
          ),
        ),
    );
