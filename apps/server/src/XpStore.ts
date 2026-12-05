import { Clock, Context, Effect, Layer, Ref } from "effect";
import { SqlClient } from "effect/sql";

/** XP a Learner earned at one moment, e.g. at the end of a Session. */
export interface XpEarning {
  readonly amount: number;
  /** When it was earned, in epoch milliseconds. */
  readonly earnedAt: number;
}

/**
 * Keeps every XP earning of each Learner, with when it was earned (from
 * `Clock`), so XP never decreases and can be summed over any period.
 */
export class XpStore extends Context.Service<
  XpStore,
  {
    /** Records XP earned now by a Learner. */
    readonly credit: (learnerId: string, amount: number) => Effect.Effect<void>;
    /** Every XP the Learner ever earned, summed; 0 when none. */
    readonly total: (learnerId: string) => Effect.Effect<number>;
    /**
     * XP each Learner earned from `from` (included) to `to` (excluded), in
     * epoch milliseconds; Learners who earned none are left out.
     */
    readonly earnedBetween: (
      learnerIds: ReadonlyArray<string>,
      from: number,
      to: number,
    ) => Effect.Effect<ReadonlyMap<string, number>>;
    /**
     * Adds every XP earning of one Learner to another's, keeping when each was
     * earned, so the other's total becomes the sum of both. The first keeps its own.
     */
    readonly merge: (fromLearnerId: string, intoLearnerId: string) => Effect.Effect<void>;
  }
>()("server/XpStore") {
  /** Keeps earnings in memory, starting from none. */
  static readonly layerMemory = Layer.effect(
    XpStore,
    Effect.gen(function* () {
      const earnings = yield* Ref.make(new Map<string, ReadonlyArray<XpEarning>>());
      return XpStore.of({
        credit: (learnerId, amount) =>
          Effect.flatMap(Clock.currentTimeMillis, (earnedAt) =>
            Ref.update(earnings, (all) =>
              new Map(all).set(learnerId, [...(all.get(learnerId) ?? []), { amount, earnedAt }]),
            ),
          ),
        total: (learnerId) =>
          Ref.get(earnings).pipe(
            Effect.map((all) =>
              (all.get(learnerId) ?? []).reduce((sum, earning) => sum + earning.amount, 0),
            ),
          ),
        earnedBetween: (learnerIds, from, to) =>
          Effect.map(Ref.get(earnings), (all) => {
            const sums = new Map<string, number>();
            for (const learnerId of learnerIds) {
              for (const { amount, earnedAt } of all.get(learnerId) ?? []) {
                if (earnedAt >= from && earnedAt < to) {
                  sums.set(learnerId, (sums.get(learnerId) ?? 0) + amount);
                }
              }
            }
            return sums;
          }),
        merge: (fromLearnerId, intoLearnerId) =>
          Ref.update(earnings, (all) =>
            new Map(all).set(intoLearnerId, [
              ...(all.get(intoLearnerId) ?? []),
              ...(all.get(fromLearnerId) ?? []),
            ]),
          ),
      });
    }),
  );

  /**
   * Keeps earnings in the `xp_earned` table of a migrated Postgres database
   * (see `migrations.ts`). Database failures are defects.
   */
  static readonly layerPostgres = Layer.effect(
    XpStore,
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      return XpStore.of({
        credit: (learnerId, amount) =>
          Effect.flatMap(
            Clock.currentTimeMillis,
            (millis) => sql`
              INSERT INTO xp_earned (learner_id, amount, earned_at)
              VALUES (${learnerId}, ${amount}, ${new Date(millis)})
            `,
          ).pipe(Effect.asVoid, Effect.orDie),
        total: (learnerId) =>
          sql<{ readonly total: number | string }>`
            SELECT COALESCE(SUM(amount), 0) AS total
            FROM xp_earned
            WHERE learner_id = ${learnerId}
          `.pipe(
            // SUM of integers comes back as a bigint, i.e. a string.
            Effect.map((rows) => Number(rows[0]!.total)),
            Effect.orDie,
          ),
        earnedBetween: (learnerIds, from, to) =>
          learnerIds.length === 0
            ? Effect.succeed(new Map())
            : sql<{ readonly learnerId: string; readonly total: number | string }>`
                SELECT learner_id AS "learnerId", SUM(amount) AS total
                FROM xp_earned
                WHERE ${sql.in("learner_id", learnerIds)}
                  AND earned_at >= ${new Date(from)} AND earned_at < ${new Date(to)}
                GROUP BY learner_id
              `.pipe(
                Effect.map(
                  (rows) => new Map(rows.map((row) => [row.learnerId, Number(row.total)] as const)),
                ),
                Effect.orDie,
              ),
        merge: (fromLearnerId, intoLearnerId) =>
          sql`
            INSERT INTO xp_earned (learner_id, amount, earned_at)
            SELECT ${intoLearnerId}, amount, earned_at
            FROM xp_earned
            WHERE learner_id = ${fromLearnerId}
          `.pipe(Effect.asVoid, Effect.orDie),
      });
    }),
  );
}
