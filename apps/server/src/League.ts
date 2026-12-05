import {
  type Division,
  divisions,
  type LeagueStanding,
  type LeagueStatus,
  type LeagueZone,
} from "@vca2/contracts";
import { Clock, Context, Duration, Effect, Layer, Option } from "effect";
import { AccountNames } from "./AccountNames.ts";
import { AccountStore } from "./AccountStore.ts";
import { LeagueStore } from "./LeagueStore.ts";
import { Tuning, type TuningShape } from "./Tuning.ts";
import { XpStore } from "./XpStore.ts";

const day = Duration.toMillis(Duration.days(1));
const weekLength = 7 * day;

/** A League week: from Monday 00:00 UTC to the next Monday, on the server clock. */
export interface Week {
  /** The Monday it starts on, e.g. "2026-01-12": what Leagues are stored under. */
  readonly key: string;
  /** In epoch milliseconds. */
  readonly start: number;
  /** In epoch milliseconds, excluded: the next week's start. */
  readonly end: number;
}

/** The week `millis` falls in. */
export const weekOf = (millis: number): Week => {
  const days = Math.floor(millis / day);
  // 1 January 1970 was a Thursday: 3 days after a Monday.
  const start = (days - ((days + 3) % 7)) * day;
  return { key: new Date(start).toISOString().slice(0, 10), start, end: start + weekLength };
};

/** The week now is in, on the server clock. */
export const currentWeek = Effect.map(Clock.currentTimeMillis, weekOf);

/**
 * How many Accounts of a League of `size` move up and down a Division at the
 * end of the week: at most a third each way, none up from the top Division
 * nor down from the bottom one.
 */
export const zonesOf = (
  size: number,
  division: Division,
  tuning: Pick<TuningShape, "promotedPerLeague" | "demotedPerLeague">,
): { readonly promoted: number; readonly demoted: number } => {
  const rank = divisions.indexOf(division);
  const third = Math.floor(size / 3);
  return {
    promoted: rank === divisions.length - 1 ? 0 : Math.min(tuning.promotedPerLeague, third),
    demoted: rank === 0 ? 0 : Math.min(tuning.demotedPerLeague, third),
  };
};

/** The zone of the Account at `place` (from 1) in a League of `size`. */
const zoneAt = (
  place: number,
  size: number,
  zones: { readonly promoted: number; readonly demoted: number },
): LeagueZone =>
  place <= zones.promoted ? "promotion" : place > size - zones.demoted ? "demotion" : "stay";

/** The Division an Account's next League is in. Everyone starts in Bronze; #52 moves them. */
const divisionOf = (_accountId: string): Effect.Effect<Division> => Effect.succeed("Bronze");

/**
 * Weekly Leagues of Accounts. Needs a League store, an XP store, the
 * Account store and the Account names.
 */
export class Leagues extends Context.Service<
  Leagues,
  {
    /**
     * Called when the Learner earns XP: if the Learner ID is an Account's,
     * the Account joins a League this week, unless it is in one already.
     */
    readonly earned: (learnerId: string) => Effect.Effect<void>;
    /** The signed-in Account's League this week, ranked by XP earned this week. */
    readonly current: (accountId: Option.Option<string>) => Effect.Effect<LeagueStatus>;
  }
>()("server/Leagues") {
  static readonly layer = Layer.effect(
    Leagues,
    Effect.gen(function* () {
      const store = yield* LeagueStore;
      const xpStore = yield* XpStore;
      const accounts = yield* AccountStore;
      const { namesOf } = yield* AccountNames;
      return Leagues.of({
        earned: Effect.fn("Leagues.earned")(function* (learnerId: string) {
          const accountId = yield* accounts.accountOf(learnerId);
          if (Option.isNone(accountId)) return;
          const { leagueSize } = yield* Tuning;
          const week = yield* currentWeek;
          yield* store.join({
            accountId: accountId.value,
            learnerId,
            week: week.key,
            division: yield* divisionOf(accountId.value),
            size: leagueSize,
          });
        }),
        current: Effect.fn("Leagues.current")(function* (accountId: Option.Option<string>) {
          if (Option.isNone(accountId)) return { _tag: "NoAccount" } as const;
          const week = yield* currentWeek;
          const league = yield* store.leagueOf(accountId.value, week.key);
          if (Option.isNone(league)) {
            return {
              _tag: "NotJoined",
              division: yield* divisionOf(accountId.value),
              weekEndsAt: week.end,
            } as const;
          }
          const { division, members } = league.value;
          const xp = yield* xpStore.earnedBetween(
            members.map((member) => member.learnerId),
            week.start,
            week.end,
          );
          const names = yield* namesOf(members.map((member) => member.accountId));
          // Most XP first; ties keep the order they joined in.
          const ranked = members
            .map((member) => ({ ...member, xp: xp.get(member.learnerId) ?? 0 }))
            .sort((a, b) => b.xp - a.xp);
          const zones = zonesOf(ranked.length, division, yield* Tuning);
          const standings = ranked.map((member, index): LeagueStanding => ({
            place: index + 1,
            name: names.get(member.accountId) ?? "Anonyme",
            xp: member.xp,
            you: member.accountId === accountId.value,
            zone: zoneAt(index + 1, ranked.length, zones),
          }));
          return {
            _tag: "Ranked",
            division,
            weekEndsAt: week.end,
            place: standings.find((standing) => standing.you)!.place,
            standings,
          } as const;
        }),
      });
    }),
  );
}
