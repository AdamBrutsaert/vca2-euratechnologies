import type { TipId } from "@vca2/contracts";
import { Array as Arr, Clock, Context, Effect, Layer, Ref } from "effect";
import { SqlClient } from "effect/sql";

/**
 * Keeps which Tips each Learner has seen, and when (from `Clock`). A Tip is
 * seen once and stays so: marking it again changes nothing.
 */
export class TipStore extends Context.Service<
  TipStore,
  {
    /** Marks Tips seen by a Learner, now. */
    readonly markSeen: (learnerId: string, tipIds: ReadonlyArray<TipId>) => Effect.Effect<void>;
    /** The IDs of every Tip the Learner has seen. */
    readonly seen: (learnerId: string) => Effect.Effect<ReadonlySet<TipId>>;
    /**
     * Adds every Tip `fromLearnerId` has seen to `intoLearnerId`'s (a device
     * merged into an Account), keeping when each was first seen on the
     * Account's side. Merging again changes nothing.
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
      // Per Learner, each Tip seen with when it was seen.
      const records = yield* Ref.make(new Map<string, ReadonlyMap<TipId, number>>());
      return TipStore.of({
        markSeen: (learnerId, tipIds) =>
          Effect.flatMap(Clock.currentTimeMillis, (now) =>
            Ref.update(records, (all) => {
              const mine = new Map(all.get(learnerId));
              for (const id of tipIds) if (!mine.has(id)) mine.set(id, now);
              return new Map(all).set(learnerId, mine);
            }),
          ),
        seen: (learnerId) =>
          Ref.get(records).pipe(Effect.map((all) => new Set(all.get(learnerId)?.keys() ?? []))),
        merge: (fromLearnerId, intoLearnerId) =>
          Ref.update(records, (all) =>
            new Map(all).set(
              intoLearnerId,
              new Map([...(all.get(fromLearnerId) ?? []), ...(all.get(intoLearnerId) ?? [])]),
            ),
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
            : Effect.flatMap(
                Clock.currentTimeMillis,
                (millis) => sql`
                  INSERT INTO tip_seen ${sql.insert(
                    Arr.map(tipIds, (tipId) => ({
                      learner_id: learnerId,
                      tip_id: tipId,
                      seen_at: new Date(millis),
                    })),
                  )}
                  ON CONFLICT (learner_id, tip_id) DO NOTHING
                `,
              ).pipe(Effect.asVoid, Effect.orDie),
        seen: (learnerId) =>
          sql<{ readonly tip_id: TipId }>`
            SELECT tip_id FROM tip_seen WHERE learner_id = ${learnerId}
          `.pipe(
            Effect.map((rows) => new Set(rows.map((row) => row.tip_id))),
            Effect.orDie,
          ),
        merge: (fromLearnerId, intoLearnerId) =>
          sql`
            INSERT INTO tip_seen (learner_id, tip_id, seen_at)
            SELECT ${intoLearnerId}, tip_id, seen_at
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
