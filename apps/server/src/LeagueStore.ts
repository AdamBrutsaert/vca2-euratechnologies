import type { Division } from "@vca2/contracts";
import { Array as Arr, Context, Effect, Layer, Option, Ref } from "effect";
import { SqlClient } from "effect/sql";

/** An Account in a League, with the Learner ID its XP is kept under. */
export interface LeagueMember {
  readonly accountId: string;
  readonly learnerId: string;
}

/** A League of one week: its Division and its Accounts, in the order they joined. */
export interface League {
  readonly id: string;
  /** The Monday the week starts on, e.g. "2026-01-12" (see `League.ts`). */
  readonly week: string;
  readonly division: Division;
  readonly members: ReadonlyArray<LeagueMember>;
}

/** What joining a League takes. */
export interface Joining extends LeagueMember {
  readonly week: string;
  readonly division: Division;
  /** Most Accounts in one League. */
  readonly size: number;
}

/** How an Account's League of one week ended. */
export interface LeagueResult {
  readonly accountId: string;
  /** The week of the League. */
  readonly week: string;
  /** Final place, from 1. */
  readonly place: number;
  /** The League's Division. */
  readonly from: Division;
  /** The Division the Account moved to: one up, the same, or one down. */
  readonly to: Division;
}

/**
 * Which League each Account is in, week by week, and how it ended. An
 * Account is in at most one League per week.
 */
export class LeagueStore extends Context.Service<
  LeagueStore,
  {
    /** The Account's League of that week, if it joined one. */
    readonly leagueOf: (accountId: string, week: string) => Effect.Effect<Option.Option<League>>;
    /**
     * Puts the Account in the first League of that week and Division with
     * room left, or in a new one when all are full. Does nothing when the
     * Account is already in a League that week.
     */
    readonly join: (joining: Joining) => Effect.Effect<void>;
    /** The latest week before `week` in which the Account joined a League. */
    readonly lastWeekBefore: (
      accountId: string,
      week: string,
    ) => Effect.Effect<Option.Option<string>>;
    /** Keeps how Leagues ended, leaving any result already kept as it was. */
    readonly record: (results: ReadonlyArray<LeagueResult>) => Effect.Effect<void>;
    /** How the Account's League of that week ended, if recorded, and whether it was shown. */
    readonly resultOf: (
      accountId: string,
      week: string,
    ) => Effect.Effect<Option.Option<LeagueResult & { readonly shown: boolean }>>;
    /** Remembers the Account was shown how its League of that week ended. */
    readonly markShown: (accountId: string, week: string) => Effect.Effect<void>;
  }
>()("server/LeagueStore") {
  /** Keeps Leagues in memory, starting from none. */
  static readonly layerMemory = Layer.effect(
    LeagueStore,
    Effect.gen(function* () {
      const leagues = yield* Ref.make<ReadonlyArray<League>>([]);
      const results = yield* Ref.make<ReadonlyMap<string, LeagueResult & { shown: boolean }>>(
        new Map(),
      );
      const resultKey = (accountId: string, week: string) => `${accountId} ${week}`;
      const find = (all: ReadonlyArray<League>, accountId: string, week: string) =>
        all.find(
          (league) =>
            league.week === week && league.members.some((member) => member.accountId === accountId),
        );
      return LeagueStore.of({
        leagueOf: (accountId, week) =>
          Effect.map(Ref.get(leagues), (all) => Option.fromUndefinedOr(find(all, accountId, week))),
        join: ({ accountId, learnerId, week, division, size }) =>
          Ref.update(leagues, (all) => {
            if (find(all, accountId, week) !== undefined) return all;
            const member = { accountId, learnerId };
            const open = all.find(
              (league) =>
                league.week === week &&
                league.division === division &&
                league.members.length < size,
            );
            if (open === undefined) {
              return [...all, { id: String(all.length + 1), week, division, members: [member] }];
            }
            return all.map((league) =>
              league === open ? { ...league, members: [...league.members, member] } : league,
            );
          }),
        lastWeekBefore: (accountId, week) =>
          Effect.map(Ref.get(leagues), (all) =>
            Option.fromUndefinedOr(
              all
                .filter(
                  (league) =>
                    league.week < week &&
                    league.members.some((member) => member.accountId === accountId),
                )
                .map((league) => league.week)
                .sort()
                .at(-1),
            ),
          ),
        record: (recorded) =>
          Ref.update(results, (all) => {
            const next = new Map(all);
            for (const result of recorded) {
              const key = resultKey(result.accountId, result.week);
              if (!next.has(key)) next.set(key, { ...result, shown: false });
            }
            return next;
          }),
        resultOf: (accountId, week) =>
          Effect.map(Ref.get(results), (all) =>
            Option.fromUndefinedOr(all.get(resultKey(accountId, week))),
          ),
        markShown: (accountId, week) =>
          Ref.update(results, (all) => {
            const key = resultKey(accountId, week);
            const result = all.get(key);
            return result === undefined ? all : new Map(all).set(key, { ...result, shown: true });
          }),
      });
    }),
  );

  /**
   * Keeps Leagues in the `league` and `league_member` tables of a migrated
   * Postgres database (see `migrations.ts`). Database failures are defects.
   */
  static readonly layerPostgres = Layer.effect(
    LeagueStore,
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      return LeagueStore.of({
        leagueOf: (accountId, week) =>
          sql<{
            readonly id: string | number;
            readonly division: Division;
            readonly accountId: string;
            readonly learnerId: string;
          }>`
            SELECT l.id, l.division, m.account_id AS "accountId", m.learner_id AS "learnerId"
            FROM league l
            JOIN league_member m ON m.league_id = l.id
            WHERE l.id = (
              SELECT league_id FROM league_member WHERE account_id = ${accountId} AND week = ${week}
            )
            ORDER BY m.id
          `.pipe(
            Effect.map((rows) => {
              const first = rows[0];
              if (first === undefined) return Option.none();
              return Option.some({
                id: String(first.id),
                week,
                division: first.division,
                members: rows.map(({ accountId, learnerId }) => ({ accountId, learnerId })),
              });
            }),
            Effect.orDie,
          ),
        join: ({ accountId, learnerId, week, division, size }) =>
          sql
            .withTransaction(
              Effect.gen(function* () {
                // One join at a time per week and Division, so no League goes past `size`.
                yield* sql`SELECT pg_advisory_xact_lock(hashtext(${`league:${week}:${division}`}))`;
                const joined = yield* sql`
                  SELECT 1 FROM league_member WHERE account_id = ${accountId} AND week = ${week}
                `;
                if (joined.length > 0) return;
                const open = yield* sql<{ readonly id: string | number }>`
                  SELECT l.id FROM league l
                  WHERE l.week = ${week} AND l.division = ${division}
                    AND (SELECT count(*) FROM league_member m WHERE m.league_id = l.id) < ${size}
                  ORDER BY l.id
                  LIMIT 1
                `;
                const leagueId =
                  open[0]?.id ??
                  (yield* sql<{ readonly id: string | number }>`
                    INSERT INTO league (week, division) VALUES (${week}, ${division}) RETURNING id
                  `)[0]!.id;
                yield* sql`
                  INSERT INTO league_member (league_id, account_id, learner_id, week)
                  VALUES (${leagueId}, ${accountId}, ${learnerId}, ${week})
                `;
              }),
            )
            .pipe(Effect.orDie),
        lastWeekBefore: (accountId, week) =>
          sql<{ readonly week: string }>`
            SELECT week FROM league_member
            WHERE account_id = ${accountId} AND week < ${week}
            ORDER BY week DESC
            LIMIT 1
          `.pipe(
            Effect.map((rows) => Option.fromUndefinedOr(rows[0]?.week)),
            Effect.orDie,
          ),
        record: (results) =>
          !Arr.isReadonlyArrayNonEmpty(results)
            ? Effect.void
            : sql`
                INSERT INTO league_result ${sql.insert(
                  Arr.map(results, ({ accountId, week, place, from, to }) => ({
                    account_id: accountId,
                    week,
                    place,
                    from_division: from,
                    to_division: to,
                  })),
                )}
                ON CONFLICT (account_id, week) DO NOTHING
              `.pipe(Effect.asVoid, Effect.orDie),
        resultOf: (accountId, week) =>
          sql<{
            readonly place: number;
            readonly from: Division;
            readonly to: Division;
            readonly shown: boolean;
          }>`
            SELECT place, from_division AS "from", to_division AS "to", shown
            FROM league_result
            WHERE account_id = ${accountId} AND week = ${week}
          `.pipe(
            Effect.map((rows) =>
              Option.map(Option.fromUndefinedOr(rows[0]), (row) => ({ accountId, week, ...row })),
            ),
            Effect.orDie,
          ),
        markShown: (accountId, week) =>
          sql`
            UPDATE league_result SET shown = TRUE
            WHERE account_id = ${accountId} AND week = ${week}
          `.pipe(Effect.asVoid, Effect.orDie),
      });
    }),
  );
}
