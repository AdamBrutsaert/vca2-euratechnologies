import type { Html } from "@effect/ui/html";
import type { SessionSummary } from "@vca2/contracts";
import { CountUp } from "../components/CountUp.ts";
import { RewardIcon } from "../components/RewardIcon.ts";

const count = new Intl.NumberFormat("fr-FR");

/** Lolo's word on the XP of a Session: a perfect one earns its bonus. */
const remarkFor = (summary: SessionSummary): string =>
  summary.firstTry.correct === summary.firstTry.total
    ? "Session parfaite : bonus de perfection empoché. Lolo en fait des bulles."
    : "Chaque bonne réponse du premier coup rapporte. La perfection rapporte encore plus…";

/** The XP the Session just earned, and the new total counting up to it. */
export const XpEarnedView = <M>(h: Html.H<M>, summary: SessionSummary) =>
  h.section
    .class("xp-earned")
    .attr("aria-labelledby", "xp-earned-heading")
    .children(
      h.h2.class("section-heading").attr("id", "xp-earned-heading").children("XP gagnés"),
      h.p
        .class("xp-earned-value")
        .children(RewardIcon(h, "bolt"), `+${count.format(summary.xpEarned)} XP`),
      h.p.class("xp-earned-detail").children(
        `${remarkFor(summary)} Total : `,
        CountUp(h, {
          from: summary.courseProgress.xp - summary.xpEarned,
          to: summary.courseProgress.xp,
          label: count.format(summary.courseProgress.xp),
        }),
        " XP.",
      ),
    );
