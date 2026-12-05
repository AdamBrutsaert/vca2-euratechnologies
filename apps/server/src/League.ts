import {
  type Division,
  divisions,
  type LeagueOutcome,
  type LeaguePlace,
  type LeagueStanding,
  type LeagueStatus,
  type LeagueWeekResult,
  type LeagueZone,
} from "@vca2/contracts";
import { Clock, Context, Duration, Effect, Layer, Option } from "effect";
import { AccountNames } from "./AccountNames.ts";
import { AccountStore } from "./AccountStore.ts";
import { type League, LeagueStore } from "./LeagueStore.ts";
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

/** The week stored under `key`, the Monday it starts on. */
const weekStarting = (key: string): Week => weekOf(Date.parse(key));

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
  const level = divisions.indexOf(division);
  const third = Math.floor(size / 3);
  return {
    promoted: level === divisions.length - 1 ? 0 : Math.min(tuning.promotedPerLeague, third),
    demoted: level === 0 ? 0 : Math.min(tuning.demotedPerLeague, third),
  };
};

/** The zone of the Account at `place` (from 1) in a League of `size`. */
const zoneAt = (
  place: number,
  size: number,
  zones: { readonly promoted: number; readonly demoted: number },
): LeagueZone =>
  place <= zones.promoted ? "promotion" : place > size - zones.demoted ? "demotion" : "stay";

/** The Division a settled week sends the Account to: Bronze when it has none. */
const divisionAfterWeek = (result: Option.Option<{ readonly to: Division }>): Division =>
  Option.match(result, { onNone: () => "Bronze" as const, onSome: ({ to }) => to });

/** How moving from one Division to another reads. */
const outcomeOf = (from: Division, to: Division): LeagueOutcome => {
  const step = divisions.indexOf(to) - divisions.indexOf(from);
  return step > 0 ? "promoted" : step < 0 ? "demoted" : "stayed";
};

/** The Division a League's `zone` leads to. */
const divisionAfter = (division: Division, zone: LeagueZone): Division => {
  const step = zone === "promotion" ? 1 : zone === "demotion" ? -1 : 0;
  return divisions[divisions.indexOf(division) + step] ?? division;
};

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
    /**
     * The Division, place and zone of the Learner ID's Account in its League
     * this week; none when anonymous or not joined yet.
     */
    readonly placeOf: (
      learnerId: string,
    ) => Effect.Effect<Option.Option<{ readonly division: Division; readonly place: LeaguePlace }>>;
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
      /**
       * The League's members, by XP earned in its week, most first, ties in the
       * order they joined, each with their place (from 1) and zone.
       */
      const ranking = Effect.fn("Leagues.ranking")(function* (league: League) {
        const week = weekStarting(league.week);
        const xp = yield* xpStore.earnedBetween(
          league.members.map((member) => member.learnerId),
          week.start,
          week.end,
        );
        const size = league.members.length;
        const zones = zonesOf(size, league.division, yield* Tuning);
        return league.members
          .map((member) => ({ ...member, xp: xp.get(member.learnerId) ?? 0 }))
          .sort((a, b) => b.xp - a.xp)
          .map((member, index) => ({
            ...member,
            place: index + 1,
            zone: zoneAt(index + 1, size, zones),
          }));
      });

      /**
       * The Account's League of `week`, ranked, with the Account's own rank in
       * it; none if it hasn't joined one.
       */
      const rankedLeagueOf = Effect.fn("Leagues.rankedLeagueOf")(function* (
        accountId: string,
        week: Week,
      ) {
        const league = yield* store.leagueOf(accountId, week.key);
        if (Option.isNone(league)) return Option.none();
        const ranked = yield* ranking(league.value);
        const you = ranked.find((member) => member.accountId === accountId)!;
        return Option.some({ division: league.value.division, ranked, you });
      });

      /**
       * How the Account's last League before `week` ended. The first time
       * anyone of a League asks after its week, the whole League is settled:
       * the top moves up a Division, the bottom down.
       */
      const lastResult = Effect.fn("Leagues.lastResult")(function* (accountId: string, week: Week) {
        const lastWeek = yield* store.lastWeekBefore(accountId, week.key);
        if (Option.isNone(lastWeek)) return Option.none();
        const recorded = yield* store.resultOf(accountId, lastWeek.value);
        if (Option.isSome(recorded)) return recorded;
        const league = yield* store.leagueOf(accountId, lastWeek.value);
        if (Option.isNone(league)) return Option.none();
        const { division } = league.value;
        const ranked = yield* ranking(league.value);
        yield* store.record(
          ranked.map(({ accountId, place, zone }) => ({
            accountId,
            week: lastWeek.value,
            place,
            from: division,
            to: divisionAfter(division, zone),
          })),
        );
        return yield* store.resultOf(accountId, lastWeek.value);
      });

      /** The Division the Account's League of `week` is in: where its last League sent it, else Bronze. */
      const divisionOf = (accountId: string, week: Week): Effect.Effect<Division> =>
        Effect.map(lastResult(accountId, week), divisionAfterWeek);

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
            division: yield* divisionOf(accountId.value, week),
            size: leagueSize,
          });
        }),
        placeOf: Effect.fn("Leagues.placeOf")(function* (learnerId: string) {
          const accountId = yield* accounts.accountOf(learnerId);
          if (Option.isNone(accountId)) return Option.none();
          const league = yield* rankedLeagueOf(accountId.value, yield* currentWeek);
          return Option.map(league, ({ division, you: { place, zone } }) => ({
            division,
            place: { place, zone } satisfies LeaguePlace,
          }));
        }),
        current: Effect.fn("Leagues.current")(function* (accountId: Option.Option<string>) {
          if (Option.isNone(accountId)) return { _tag: "NoAccount" } as const;
          const week = yield* currentWeek;
          const result = yield* lastResult(accountId.value, week);
          // Told once: the next visit no longer shows it.
          const lastWeek: { lastWeek?: LeagueWeekResult } = {};
          if (Option.isSome(result) && !result.value.shown) {
            const { place, from, to } = result.value;
            lastWeek.lastWeek = { place, outcome: outcomeOf(from, to), from, to };
            yield* store.markShown(accountId.value, result.value.week);
          }
          const league = yield* rankedLeagueOf(accountId.value, week);
          if (Option.isNone(league)) {
            return {
              _tag: "NotJoined",
              division: divisionAfterWeek(result),
              weekEndsAt: week.end,
              ...lastWeek,
            } as const;
          }
          const { division, ranked, you } = league.value;
          const names = yield* namesOf(ranked.map((member) => member.accountId));
          const standings = ranked.map((member): LeagueStanding => ({
            place: member.place,
            name: names.get(member.accountId) ?? "Anonyme",
            xp: member.xp,
            you: member.accountId === accountId.value,
            zone: member.zone,
          }));
          return {
            _tag: "Ranked",
            division,
            weekEndsAt: week.end,
            ...lastWeek,
            place: you.place,
            standings,
          } as const;
        }),
      });
    }),
  );
}
