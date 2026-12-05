import type { Html } from "@effect/ui/html";
import {
  type Division,
  divisions,
  type LeagueStanding,
  type LeagueStatus,
  type LeagueWeekResult,
} from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import { LoloScene } from "../components/LoloScene.ts";
import { Lolo, type LoloExpression } from "../components/Lolo.ts";
import { RewardIcon } from "../components/RewardIcon.ts";
import { formatCount } from "../rewardText.ts";

/** Each Division as the Learner reads it. */
export const divisionNames: Record<Division, string> = {
  Bronze: "Bronze",
  Silver: "Argent",
  Gold: "Or",
  Sapphire: "Saphir",
  Ruby: "Rubis",
  Emerald: "Émeraude",
  Amethyst: "Améthyste",
  Pearl: "Perle",
  Obsidian: "Obsidienne",
  Diamond: "Diamant",
};

const weekEnd = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});

/** The Division above or below, if any. */
const neighbour = (division: Division, step: 1 | -1): Division | undefined =>
  divisions[divisions.indexOf(division) + step];

/** "Division Bronze · jusqu’au lundi 19 janvier à 01:00" */
const weekLine = (division: Division, weekEndsAt: number) =>
  `Division ${divisionNames[division]} · jusqu’au ${weekEnd.format(new Date(weekEndsAt))}`;

/** What Lolo says about the Learner's place, and how it looks saying it. */
const moodOf = (
  you: LeagueStanding,
  division: Division,
): { readonly expression: LoloExpression; readonly line: string } => {
  const up = neighbour(division, 1);
  const down = neighbour(division, -1);
  switch (you.zone) {
    case "promotion":
      return {
        expression: "celebrating",
        line: `Zone de promotion ! Lolo fait déjà ses valises pour la division ${divisionNames[up ?? division]}.`,
      };
    case "demotion":
      return {
        expression: "shocked",
        line: `Zone de relégation ! Lolo refuse de redescendre en ${divisionNames[down ?? division]}. Une petite session, vite ?`,
      };
    case "stay":
      return {
        expression: you.place === 1 ? "happy" : "thinking",
        line: "Encore quelques XP et tu grimpes. Lolo y croit très fort, peut‑être trop.",
      };
  }
};

/** How many Accounts of the ranking go up and down, in words. */
const zonesLine = (standings: ReadonlyArray<LeagueStanding>, division: Division) => {
  const promoted = standings.filter((standing) => standing.zone === "promotion").length;
  const demoted = standings.filter((standing) => standing.zone === "demotion").length;
  const up = neighbour(division, 1);
  const down = neighbour(division, -1);
  return [
    promoted > 0 && up !== undefined
      ? `${promoted === 1 ? "Le premier monte" : `Les ${promoted} premiers montent`} en ${divisionNames[up]}`
      : "Personne ne monte pour l’instant",
    demoted > 0 && down !== undefined
      ? `${demoted === 1 ? "le dernier descend" : `les ${demoted} derniers descendent`} en ${divisionNames[down]}.`
      : "personne ne descend.",
  ].join(", ");
};

/** "1re", "2e"… */
const ordinal = (place: number) => `${place}${place === 1 ? "re" : "e"}`;

/** How last week's League ended, as Lolo tells it: shown once, the first visit after it ended. */
const LastWeekView = <M>(h: Html.H<M>, result: LeagueWeekResult) => {
  const finished = `${ordinal(result.place)} place la semaine dernière.`;
  const told = {
    promoted: {
      expression: "celebrating",
      line: `Promotion ! Bienvenue en division ${divisionNames[result.to]}. Lolo a sorti les confettis, et il n’a aucune intention de les ramasser.`,
    },
    stayed: {
      expression: "happy",
      line: `Tu restes en division ${divisionNames[result.to]}. Lolo appelle ça « prendre son élan ».`,
    },
    demoted: {
      expression: "sad",
      line: `Retour en division ${divisionNames[result.to]}. Lolo a versé une petite larme… puis il a fait tes valises pour remonter.`,
    },
  } as const satisfies Record<
    LeagueWeekResult["outcome"],
    { readonly expression: LoloExpression; readonly line: string }
  >;
  const { expression, line } = told[result.outcome];
  return h.div
    .class("league-result")
    .attr("data-outcome", result.outcome)
    .children(
      Lolo(h, { expression, size: "small" }),
      h.p.children(h.strong.children(`${finished} `), line),
    );
};

const zoneLabels = { promotion: "Monte", demotion: "Descend" } as const;

const StandingRow = <M>(h: Html.H<M>, standing: LeagueStanding) =>
  h.li
    .key(`${standing.place}`)
    .class("league-standing")
    .attrs({ "data-zone": standing.zone, "data-you": String(standing.you) })
    .attr("aria-current", standing.you ? "true" : "false")
    .children(
      h.span.class("league-place").children(`${standing.place}`),
      h.span
        .class("league-name")
        .children(standing.name, standing.you && h.span.class("league-you").children(" (toi)")),
      standing.zone !== "stay" &&
        h.span
          .class("league-zone")
          .children(
            Icon(h, standing.zone === "promotion" ? "arrow-up" : "arrow-down"),
            zoneLabels[standing.zone],
          ),
      h.span.class("league-xp").children(`${formatCount(standing.xp)} XP`),
    );

/**
 * The Learner's League this week: its ranking with the promotion and
 * demotion zones, or why there is none yet.
 */
export const LeagueView = <M>(
  h: Html.H<M>,
  league: LeagueStatus,
  options: { readonly onCreateAccount: M },
) => {
  switch (league._tag) {
    case "NoAccount":
      return h.div
        .class("league-empty")
        .children(
          Lolo(h, { expression: "sad" }),
          h.p
            .class("lead")
            .children(
              "Les ligues, c’est entre comptes. Lolo n’a personne contre qui te faire jouer, et ça le rend tout chose.",
            ),
          h.p.children(
            "Crée ton compte pour rejoindre une ligue d’une trentaine de curieux et grimper de division en division.",
          ),
          h.button
            .class("button button-primary")
            .attr("type", "button")
            .on("click", options.onCreateAccount)
            .children("Créer un compte"),
        );
    case "NotJoined":
      return h.div
        .class("league-empty")
        .children(
          league.lastWeek !== undefined && LastWeekView(h, league.lastWeek),
          league.lastWeek === undefined && LoloScene(h, { scene: "league-not-started" }),
          h.p
            .class("league-week")
            .children(
              RewardIcon(h, "trophy", { division: league.division }),
              weekLine(league.division, league.weekEndsAt),
            ),
          h.p
            .class("lead")
            .children(
              "Termine une session cette semaine pour entrer dans une ligue. Lolo t’a gardé une place au chaud.",
            ),
        );
    case "Ranked": {
      const you = league.standings.find((standing) => standing.you)!;
      const mood = moodOf(you, league.division);
      return h.div
        .class("league")
        .children(
          league.lastWeek !== undefined && LastWeekView(h, league.lastWeek),
          h.p
            .class("league-week")
            .children(
              RewardIcon(h, "trophy", { division: league.division }),
              weekLine(league.division, league.weekEndsAt),
            ),
          h.div
            .class("league-mood")
            .children(
              Lolo(h, { expression: mood.expression, size: "small" }),
              h.p.children(h.strong.children(`${ordinal(you.place)} place. `), mood.line),
            ),
          h.p.class("league-zones").children(zonesLine(league.standings, league.division)),
          h.ol
            .class("league-ranking")
            .children(...league.standings.map((standing) => StandingRow(h, standing))),
        );
    }
  }
};
