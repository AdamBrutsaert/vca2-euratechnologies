import type { TipId } from "@vca2/contracts";
import { Array as Arr, Context, Effect, Layer, Ref } from "effect";
import { SqlClient } from "effect/sql";

/**
 * Keeps which Tips each Learner has seen. A Tip is seen once and stays so:
 * marking it again changes nothing.
 */
export class TipStore extends Context.Service<
  TipStore,
  {
    /** Marks Tips seen by a Learner. */
    readonly markSeen: (learnerId: string, tipIds: ReadonlyArray<TipId>) => Effect.Effect<void>;
    /** The IDs of every Tip the Learner has seen. */
    readonly seen: (learnerId: string) => Effect.Effect<ReadonlySet<TipId>>;
    /**
     * Adds every Tip `fromLearnerId` has seen to `intoLearnerId`'s (a device
     * signing in to an Account). Merging again changes nothing.
     */
    readonly merge: (fromLearnerId: string, intoLearnerId: string) => Effect.Effect<void>;
    /** Marks every Tip unseen for a Learner: "Revoir les Tips". */
    readonly reset: (learnerId: string) => Effect.Effect<void>;
  }
>()("server/TipStore") {
  /** Keeps the Tips seen in memory, starting from none. */
  static readonly layerMemory = Layer.effect(
    TipStore,
    Effect.gen(function* () {
      // Per Learner, the Tips seen.
      const records = yield* Ref.make(new Map<string, ReadonlySet<TipId>>());
      const add = (learnerId: string, tipIds: Iterable<TipId>) =>
        Ref.update(records, (all) =>
          new Map(all).set(learnerId, new Set([...(all.get(learnerId) ?? []), ...tipIds])),
        );
      return TipStore.of({
        markSeen: add,
        seen: (learnerId) =>
          Ref.get(records).pipe(Effect.map((all) => all.get(learnerId) ?? new Set())),
        merge: (fromLearnerId, intoLearnerId) =>
          Effect.flatMap(Ref.get(records), (all) =>
            add(intoLearnerId, all.get(fromLearnerId) ?? []),
          ),
        reset: (learnerId) =>
          Ref.update(records, (all) => {
            const rest = new Map(all);
            rest.delete(learnerId);
            return rest;
          }),
      });
    }),
  );

  /**
   * Keeps the Tips seen in the `tip_seen` table of a migrated Postgres
   * database (see `migrations.ts`). Database failures are defects.
   */
  static readonly layerPostgres = Layer.effect(
    TipStore,
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      return TipStore.of({
        markSeen: (learnerId, tipIds) =>
          !Arr.isReadonlyArrayNonEmpty(tipIds)
            ? Effect.void
            : sql`
                INSERT INTO tip_seen ${sql.insert(
                  Arr.map(tipIds, (tipId) => ({ learner_id: learnerId, tip_id: tipId })),
                )}
                ON CONFLICT (learner_id, tip_id) DO NOTHING
              `.pipe(Effect.asVoid, Effect.orDie),
        seen: (learnerId) =>
          sql<{ readonly tip_id: TipId }>`
            SELECT tip_id FROM tip_seen WHERE learner_id = ${learnerId}
          `.pipe(
            Effect.map((rows) => new Set(rows.map((row) => row.tip_id))),
            Effect.orDie,
          ),
        merge: (fromLearnerId, intoLearnerId) =>
          sql`
            INSERT INTO tip_seen (learner_id, tip_id)
            SELECT ${intoLearnerId}, tip_id
            FROM tip_seen
            WHERE learner_id = ${fromLearnerId}
            ON CONFLICT (learner_id, tip_id) DO NOTHING
          `.pipe(Effect.asVoid, Effect.orDie),
        reset: (learnerId) =>
          sql`DELETE FROM tip_seen WHERE learner_id = ${learnerId}`.pipe(
            Effect.asVoid,
            Effect.orDie,
          ),
      });
    }),
  );
}
