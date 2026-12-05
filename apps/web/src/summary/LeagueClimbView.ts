import type { Html } from "@effect/ui/html";
import type { SessionLeagueChange, SessionSummary } from "@vca2/contracts";
import { CountUp } from "../components/CountUp.ts";
import { Icon } from "../components/Icon.ts";
import { RewardIcon } from "../components/RewardIcon.ts";
import { divisionNames } from "../league/LeagueView.ts";

/** "1er", "4ᵉ". */
const ordinal = (place: number) => (place === 1 ? "1er" : `${place}ᵉ`);

/** Whether the Session moved the Account into the promotion zone. */
export const enteredPromotion = (summary: SessionSummary): boolean =>
  summary.league !== null &&
  summary.league.after.zone === "promotion" &&
  summary.league.before?.zone !== "promotion";

const detailOf = ({ before, after }: SessionLeagueChange): string => {
  if (before === null) return "Ta première session de la semaine t’a fait entrer dans la ligue.";
  if (before.place === after.place) return `Toujours ${ordinal(after.place)}. Une autre session ?`;
  return `Tu étais ${ordinal(before.place)} avant cette session.`;
};

/**
 * The Account's League place, climbing from before the Session to after, and
 * a badge when the Session moved it into the promotion zone. None when
 * anonymous.
 */
export const LeagueClimbView = <M>(h: Html.H<M>, summary: SessionSummary) => {
  const { league } = summary;
  if (league === null) return false;
  const { before, after } = league;
  return h.section
    .class("summary-section league-climb")
    .attr("aria-labelledby", "league-climb-heading")
    .children(
      h.h2
        .class("section-heading")
        .attr("id", "league-climb-heading")
        .children(`Ligue ${divisionNames[league.division]}`),
      // Read out as the summary arrives: the new place, how it moved, and the badge.
      h.div
        .class("league-climb-change")
        .attrs({ role: "status", "aria-atomic": "true" })
        .children(
          h.p.class("league-climb-place").children(
            RewardIcon(h, "trophy", { division: league.division }),
            CountUp(h, {
              from: before?.place ?? after.place,
              to: after.place,
              label: `${ordinal(after.place)} place`,
              ordinal: true,
            }),
            h.span.class("league-climb-label").attr("aria-hidden", "true").children("place"),
          ),
          h.p.class("league-climb-detail").children(detailOf(league)),
          enteredPromotion(summary) &&
            h.p.class("league-climb-badge").children(Icon(h, "arrow-up"), "Zone de promotion !"),
        ),
    );
};
