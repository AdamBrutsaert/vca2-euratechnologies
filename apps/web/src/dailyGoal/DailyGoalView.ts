import type { Html } from "@effect/ui/html";
import type { DailyGoal } from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import { plural } from "../progress/CourseProgressView.ts";

const streakText = (streak: number) => plural(streak, "jour de série", "jours de série");

/** The Streak, with its flame, and today's Sessions out of the Daily goal ("1/2"). */
export const DailyGoalView = <M>(h: Html.H<M>, dailyGoal: DailyGoal) =>
  h.section
    .class("daily-goal")
    .attr("aria-label", "Objectif du jour et série")
    .attr("data-met", dailyGoal.finishedToday >= dailyGoal.goal ? "" : undefined)
    .children(
      h.p
        .class("streak")
        .attr("data-active", dailyGoal.streak > 0 ? "" : undefined)
        .children(
          Icon(h, "flame"),
          h.span.class("streak-count").children(String(dailyGoal.streak)),
          h.span.class("streak-label").children(streakText(dailyGoal.streak)),
        ),
      h.p
        .class("daily-goal-progress")
        .children(
          h.span.class("daily-goal-label").children("Objectif du jour"),
          h.span.class("daily-goal-value").children(`${dailyGoal.finishedToday}/${dailyGoal.goal}`),
          h.span
            .class("visually-hidden")
            .children(plural(dailyGoal.finishedToday, " session terminée", " sessions terminées")),
        ),
    );

/** The moment the Session just finished met today's Daily goal, with the new Streak. */
export const DailyGoalMetView = <M>(h: Html.H<M>, dailyGoal: DailyGoal) =>
  h.section
    .class("daily-goal-met")
    .attr("aria-labelledby", "daily-goal-met-heading")
    .children(
      Icon(h, "flame"),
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
