import { Array as Arr, Clock, Context, Effect, Layer, Ref } from "effect";
import { SqlClient } from "effect/sql";

/**
 * Keeps which Achievements each Learner has unlocked, and when (from
 * `Clock`). An Achievement unlocks once: unlocking it again changes nothing.
 */
export class AchievementStore extends Context.Service<
  AchievementStore,
  {
    /**
     * Unlocks Achievements for a Learner, now; returns those that were not
     * unlocked yet, in the order given.
     */
    readonly unlock: (
      learnerId: string,
      achievementIds: ReadonlyArray<string>,
    ) => Effect.Effect<ReadonlyArray<string>>;
    /** The IDs of every Achievement the Learner has unlocked. */
    readonly unlocked: (learnerId: string) => Effect.Effect<ReadonlySet<string>>;
    /**
     * Unlocks for one Learner every Achievement another has unlocked, with when
     * it was, keeping the first's own time for those both have.
     */
    readonly merge: (fromLearnerId: string, intoLearnerId: string) => Effect.Effect<void>;
  }
>()("server/AchievementStore") {
  /** Keeps unlocks in memory, starting from none. */
  static readonly layerMemory = Layer.effect(
    AchievementStore,
    Effect.gen(function* () {
      // Per Learner, each unlocked Achievement ID with when it was unlocked.
      const unlocks = yield* Ref.make(new Map<string, ReadonlyMap<string, number>>());
      return AchievementStore.of({
        unlock: (learnerId, achievementIds) =>
          Effect.flatMap(Clock.currentTimeMillis, (now) =>
            Ref.modify(unlocks, (all) => {
              const mine = new Map(all.get(learnerId));
              const fresh = achievementIds.filter((id) => !mine.has(id));
              for (const id of fresh) mine.set(id, now);
              return [fresh, new Map(all).set(learnerId, mine)];
            }),
          ),
        unlocked: (learnerId) =>
          Ref.get(unlocks).pipe(Effect.map((all) => new Set(all.get(learnerId)?.keys() ?? []))),
        merge: (fromLearnerId, intoLearnerId) =>
          Ref.update(unlocks, (all) =>
            new Map(all).set(
              intoLearnerId,
              new Map([...(all.get(fromLearnerId) ?? []), ...(all.get(intoLearnerId) ?? [])]),
            ),
          ),
      });
    }),
  );

  /**
   * Keeps unlocks in the `achievement_unlocked` table of a migrated Postgres
   * database (see `migrations.ts`). Database failures are defects.
   */
  static readonly layerPostgres = Layer.effect(
    AchievementStore,
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      return AchievementStore.of({
        unlock: (learnerId, achievementIds) =>
          !Arr.isReadonlyArrayNonEmpty(achievementIds)
            ? Effect.succeed([])
            : Effect.flatMap(
                Clock.currentTimeMillis,
                (millis) => sql<{ readonly achievement_id: string }>`
                  INSERT INTO achievement_unlocked ${sql.insert(
                    Arr.map(achievementIds, (achievementId) => ({
                      learner_id: learnerId,
                      achievement_id: achievementId,
                      unlocked_at: new Date(millis),
                    })),
                  )}
                  ON CONFLICT (learner_id, achievement_id) DO NOTHING
                  RETURNING achievement_id
                `,
              ).pipe(
                Effect.map((rows) => {
                  const fresh = new Set(rows.map((row) => row.achievement_id));
                  return achievementIds.filter((id) => fresh.has(id));
                }),
                Effect.orDie,
              ),
        unlocked: (learnerId) =>
          sql<{ readonly achievement_id: string }>`
            SELECT achievement_id FROM achievement_unlocked WHERE learner_id = ${learnerId}
          `.pipe(
            Effect.map((rows) => new Set(rows.map((row) => row.achievement_id))),
            Effect.orDie,
          ),
        merge: (fromLearnerId, intoLearnerId) =>
          sql`
            INSERT INTO achievement_unlocked (learner_id, achievement_id, unlocked_at)
            SELECT ${intoLearnerId}, achievement_id, unlocked_at
            FROM achievement_unlocked
            WHERE learner_id = ${fromLearnerId}
            ON CONFLICT (learner_id, achievement_id) DO NOTHING
          `.pipe(Effect.asVoid, Effect.orDie),
      });
    }),
  );
}
