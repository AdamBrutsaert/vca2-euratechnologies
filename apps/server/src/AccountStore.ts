import { Context, Effect, Layer, Option, Ref } from "effect";
import { SqlClient } from "effect/sql";

/**
 * Which Learner IDs belong to which Account. An Account's progress is kept,
 * like any Learner's, under one Learner ID: the one it took over.
 */
export class AccountStore extends Context.Service<
  AccountStore,
  {
    /** The Learner ID the Account's progress is kept under; none until it takes one over. */
    readonly learnerOf: (accountId: string) => Effect.Effect<Option.Option<string>>;
    /** The Account a Learner ID belongs to, if any. */
    readonly accountOf: (learnerId: string) => Effect.Effect<Option.Option<string>>;
    /**
     * Keeps the Account's progress under `learnerId` from now on, unless the
     * Account already has a Learner ID. Returns the Account's Learner ID, or
     * none when `learnerId` belongs to another Account.
     */
    readonly takeOver: (
      accountId: string,
      learnerId: string,
    ) => Effect.Effect<Option.Option<string>>;
    /**
     * Makes `learnerId` belong to the Account without keeping its progress
     * there (a device merged into the Account). Returns whether it was just
     * linked: false when it already belongs to an Account, this one included.
     */
    readonly link: (accountId: string, learnerId: string) => Effect.Effect<boolean>;
  }
>()("server/AccountStore") {
  /** Keeps the links in memory, so they last as long as the process. */
  static readonly layerMemory = Layer.effect(
    AccountStore,
    Effect.gen(function* () {
      /** Account ID per Learner ID, and Learner ID per Account ID. */
      const links = yield* Ref.make({
        accountOf: new Map<string, string>(),
        learnerOf: new Map<string, string>(),
      });
      return AccountStore.of({
        learnerOf: (accountId) =>
          Effect.map(Ref.get(links), (all) => Option.fromUndefinedOr(all.learnerOf.get(accountId))),
        accountOf: (learnerId) =>
          Effect.map(Ref.get(links), (all) => Option.fromUndefinedOr(all.accountOf.get(learnerId))),
        takeOver: (accountId, learnerId) =>
          Ref.modify(links, (all) => {
            const owned = all.learnerOf.get(accountId);
            if (owned !== undefined) return [Option.some(owned), all];
            if (all.accountOf.has(learnerId)) return [Option.none(), all];
            return [
              Option.some(learnerId),
              {
                accountOf: new Map(all.accountOf).set(learnerId, accountId),
                learnerOf: new Map(all.learnerOf).set(accountId, learnerId),
              },
            ];
          }),
        link: (accountId, learnerId) =>
          Ref.modify(links, (all) =>
            all.accountOf.has(learnerId)
              ? [false, all]
              : [true, { ...all, accountOf: new Map(all.accountOf).set(learnerId, accountId) }],
          ),
      });
    }),
  );

  /**
   * Keeps the links in the `account_learner` table of a migrated Postgres
   * database (see `migrations.ts`). Database failures are defects.
   */
  static readonly layerPostgres = Layer.effect(
    AccountStore,
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      const learnerOf = (accountId: string) =>
        sql<{ readonly learnerId: string }>`
          SELECT learner_id AS "learnerId" FROM account_learner
          WHERE account_id = ${accountId} AND owns_progress
        `.pipe(
          Effect.map((rows) => Option.fromUndefinedOr(rows[0]?.learnerId)),
          Effect.orDie,
        );
      return AccountStore.of({
        learnerOf,
        accountOf: (learnerId) =>
          sql<{ readonly accountId: string }>`
            SELECT account_id AS "accountId" FROM account_learner WHERE learner_id = ${learnerId}
          `.pipe(
            Effect.map((rows) => Option.fromUndefinedOr(rows[0]?.accountId)),
            Effect.orDie,
          ),
        // Conflicts on either the Learner ID or the Account's own Learner ID insert nothing.
        takeOver: (accountId, learnerId) =>
          sql`
            INSERT INTO account_learner (learner_id, account_id, owns_progress)
            VALUES (${learnerId}, ${accountId}, true)
            ON CONFLICT DO NOTHING
          `.pipe(Effect.orDie, Effect.andThen(learnerOf(accountId))),
        link: (accountId, learnerId) =>
          sql`
            INSERT INTO account_learner (learner_id, account_id, owns_progress)
            VALUES (${learnerId}, ${accountId}, false)
            ON CONFLICT DO NOTHING
            RETURNING learner_id
          `.pipe(
            Effect.map((rows) => rows.length > 0),
            Effect.orDie,
          ),
      });
    }),
  );
}
