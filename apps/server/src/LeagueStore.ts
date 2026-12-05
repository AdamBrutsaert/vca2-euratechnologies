import type { Division } from "@vca2/contracts";
import { Context, Effect, Layer, Option, Ref } from "effect";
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

/**
 * Which League each Account is in, week by week. An Account is in at most
 * one League per week.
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
  }
>()("server/LeagueStore") {
  /** Keeps Leagues in memory, starting from none. */
  static readonly layerMemory = Layer.effect(
    LeagueStore,
    Effect.gen(function* () {
      const leagues = yield* Ref.make<ReadonlyArray<League>>([]);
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
      });
    }),
  );
}
