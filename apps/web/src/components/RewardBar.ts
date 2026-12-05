import type { Html } from "@effect/ui/html";
import type { DailyGoal } from "@vca2/contracts";
import { plural } from "../progress/lessons.ts";
import { formatCount, streakDays } from "../rewardText.ts";
import { tipAnchor } from "../tips/tips.ts";
import { RewardIcon } from "./RewardIcon.ts";

/**
 * The Streak, today's Sessions out of the Daily goal ("1/2") and the XP total,
 * large and in colour, for a page's toolbar: each one shown once known.
 * Nothing while none is. `streakWentUp` celebrates a Streak that went up with
 * the Session just finished: the flame grows and bursts once, as it mounts.
 */
export const RewardBar = <M>(
  h: Html.H<M>,
  rewards: {
    readonly dailyGoal: DailyGoal | null;
    readonly streakWentUp: boolean;
    readonly xp: number | null;
  },
) => {
  const { dailyGoal, xp } = rewards;
  return (
    (dailyGoal !== null || xp !== null) &&
    h.ul
      .class("reward-bar")
      .attr("aria-label", "Tes récompenses")
      .children(
        dailyGoal !== null &&
          h.li
            .class("reward-bar-item")
            .attr("data-reward", "streak")
            .attr("data-active", dailyGoal.streak > 0 ? "" : undefined)
            .children(
              h.span
                .class("streak-flame")
                .attr(
                  "data-celebrate",
                  rewards.streakWentUp && dailyGoal.streak > 0 ? "" : undefined,
                )
                .children(RewardIcon(h, "flame", { muted: dailyGoal.streak === 0 })),
              h.span.class("reward-bar-value").children(String(dailyGoal.streak)),
              h.span.class("visually-hidden").children(` ${streakDays(dailyGoal.streak)}`),
            ),
        dailyGoal !== null &&
          h.li
            .class("reward-bar-item")
            .attrs({ "data-reward": "daily-goal", ...tipAnchor("daily-goal") })
            .attr("data-met", dailyGoal.finishedToday >= dailyGoal.goal ? "" : undefined)
            .children(
              RewardIcon(h, "goal", { muted: dailyGoal.finishedToday === 0 }),
              h.span.class("visually-hidden").children("Objectif du jour : "),
              h.span
                .class("reward-bar-value")
                .children(`${dailyGoal.finishedToday}/${dailyGoal.goal}`),
              h.span
                .class("visually-hidden")
                .children(
                  plural(dailyGoal.finishedToday, " session terminée", " sessions terminées"),
                ),
            ),
        xp !== null &&
          h.li
            .class("reward-bar-item")
            .attr("data-reward", "xp")
            .children(
              RewardIcon(h, "bolt"),
              h.span.class("reward-bar-value").children(formatCount(xp)),
              h.span.class("reward-bar-unit").children(" XP"),
            ),
      )
  );
};
