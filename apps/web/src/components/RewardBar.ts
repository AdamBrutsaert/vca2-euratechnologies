import type { Html } from "@effect/ui/html";
import { plural } from "../progress/lessons.ts";
import { RewardIcon } from "./RewardIcon.ts";

const count = new Intl.NumberFormat("fr-FR");

/**
 * The Streak and XP total, large and in colour, for a page's toolbar: each
 * one shown once known. Nothing while neither is.
 */
export const RewardBar = <M>(
  h: Html.H<M>,
  rewards: { readonly streak: number | null; readonly xp: number | null },
) =>
  (rewards.streak !== null || rewards.xp !== null) &&
  h.ul
    .class("reward-bar")
    .attr("aria-label", "Tes récompenses")
    .children(
      rewards.streak !== null &&
        h.li
          .class("reward-bar-item")
          .attr("data-reward", "streak")
          .attr("data-active", rewards.streak > 0 ? "" : undefined)
          .children(
            RewardIcon(h, "flame", { muted: rewards.streak === 0 }),
            h.span.class("reward-bar-value").children(String(rewards.streak)),
            h.span
              .class("visually-hidden")
              .children(plural(rewards.streak, " jour de série", " jours de série")),
          ),
      rewards.xp !== null &&
        h.li
          .class("reward-bar-item")
          .attr("data-reward", "xp")
          .children(
            RewardIcon(h, "bolt"),
            h.span.class("reward-bar-value").children(count.format(rewards.xp)),
            h.span.class("reward-bar-unit").children(" XP"),
          ),
    );
