import type { Html } from "@effect/ui/html";
import type { AchievementListing } from "@vca2/contracts";
import { AchievementBadge } from "./AchievementBadge.ts";

/** How many confetti pieces fall on a card. */
const confettiCount = 28;

/**
 * Confetti spread across the card: each piece its own column, delay, drift,
 * spin and colour, picked by its index so every card falls the same way.
 * Hidden under `prefers-reduced-motion` by the stylesheet.
 */
const Confetti = <M>(h: Html.H<M>) =>
  h.div
    .class("achievement-confetti")
    .attr("aria-hidden", "true")
    .children(
      ...Array.from({ length: confettiCount }, (_, index) =>
        h.span
          .class("achievement-confetti-piece")
          .attr(
            "style",
            [
              `--x:${(index * 37) % 100}%`,
              `--delay:${(index * 53) % 700}ms`,
              `--drift:${((index * 29) % 120) - 60}px`,
              `--spin:${((index * 71) % 720) - 360}deg`,
              `--hue:${(index * 47) % 360}`,
            ].join(";"),
          ),
      ),
    );

/**
 * One Achievement just unlocked, full screen, before the Session summary: a
 * modal dialog with confetti, a big emblem, its title and description. As a
 * modal it takes focus ("Continuer"), keeps it inside and is announced by its
 * title and description. A tap anywhere, Enter or Escape dismisses it.
 */
export const AchievementCard = <M>(
  h: Html.H<M>,
  achievement: AchievementListing,
  options: { readonly position: number; readonly count: number; readonly onDismiss: M },
) => {
  const titleId = `achievement-card-title-${achievement.achievementId}`;
  const descriptionId = `achievement-card-description-${achievement.achievementId}`;
  return (
    h.dialog
      // A fresh dialog for each card, so each opens, focuses and is announced anew.
      .key(`achievement-card-${achievement.achievementId}`)
      .class("achievement-card")
      .attrs({ "aria-labelledby": titleId, "aria-describedby": descriptionId })
      .modal(true)
      // A tap anywhere, including "Continuer" (which Enter presses), dismisses it.
      .on("click", options.onDismiss)
      .on("cancel", options.onDismiss)
      .children(
        Confetti(h),
        h.div
          .class("achievement-card-body")
          .children(
            h.p
              .class("achievement-card-kicker")
              .children(
                options.count > 1
                  ? `Succès débloqué · ${options.position} sur ${options.count}`
                  : "Succès débloqué",
              ),
            h.span
              .class("achievement-card-emblem")
              .children(AchievementBadge(h, achievement.achievementId)),
            h.h2.class("achievement-card-title").attr("id", titleId).children(achievement.title),
            h.p
              .class("achievement-card-description")
              .attr("id", descriptionId)
              .children(achievement.description),
            h.button
              .class("button button-primary")
              .attrs({ type: "button", autofocus: "" })
              .children("Continuer"),
          ),
      )
  );
};
