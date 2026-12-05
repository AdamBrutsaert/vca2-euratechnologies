import type { Html } from "@effect/ui/html";
import type { AchievementListing, AchievementState } from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import { AchievementBadge } from "./AchievementBadge.ts";
import { tipAnchor } from "../tips/tips.ts";

/** How many Achievements are unlocked, out of all of them. */
export const unlockedCount = (achievements: ReadonlyArray<AchievementState>): string => {
  const unlocked = achievements.filter((achievement) => achievement.unlocked).length;
  return `${unlocked} sur ${achievements.length} débloqué${unlocked > 1 ? "s" : ""}`;
};

/** Every Achievement as its badge, unlocked ones in colour, locked ones greyed with a padlock. */
export const AchievementsView = <M>(h: Html.H<M>, achievements: ReadonlyArray<AchievementState>) =>
  h.ul.class("achievement-list").children(
    ...achievements.map((achievement) =>
      h.li
        .key(achievement.achievementId)
        .class("achievement")
        .attr("data-unlocked", achievement.unlocked ? "" : undefined)
        .children(
          h.span
            .class("achievement-emblem")
            .children(
              AchievementBadge(h, achievement.achievementId),
              !achievement.unlocked && h.span.class("achievement-lock").children(Icon(h, "lock")),
            ),
          h.div
            .class("achievement-text")
            .children(
              h.p.class("achievement-title").children(achievement.title),
              h.p.class("achievement-description").children(achievement.description),
            ),
          // The badge shows it; screen readers hear it.
          h.span
            .class("visually-hidden")
            .children(achievement.unlocked ? "Débloqué" : "À débloquer"),
        ),
    ),
  );

/** The Achievements a Session just unlocked, for its summary; nothing when it unlocked none. */
export const AchievementsUnlockedView = <M>(
  h: Html.H<M>,
  achievements: ReadonlyArray<AchievementListing>,
) =>
  achievements.length > 0 &&
  h.section
    .class("summary-section")
    .attr("aria-labelledby", "summary-achievements-heading")
    .attrs(tipAnchor("achievements"))
    .children(
      h.h2
        .class("section-heading")
        .attr("id", "summary-achievements-heading")
        .children(achievements.length > 1 ? "Succès débloqués" : "Succès débloqué"),
      h.ul.class("achievement-list").children(
        ...achievements.map((achievement) =>
          h.li
            .key(achievement.achievementId)
            .class("achievement")
            .attr("data-unlocked", "")
            .children(
              h.span
                .class("achievement-emblem")
                .children(AchievementBadge(h, achievement.achievementId)),
              h.div
                .class("achievement-text")
                .children(
                  h.p.class("achievement-title").children(achievement.title),
                  h.p.class("achievement-description").children(achievement.description),
                ),
            ),
        ),
      ),
    );
