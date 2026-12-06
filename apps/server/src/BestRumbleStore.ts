import type { BestRumble } from "@vca2/contracts";
import { Context, Effect, Layer, Option, Ref } from "effect";
import { SqlClient } from "effect/sql";

/** Whether `candidate` beats `best`: a Clear beats any non-Clear, then the higher count wins. */
export const beats = (candidate: BestRumble, best: BestRumble | undefined): boolean =>
  best === undefined ||
  (candidate.cleared === best.cleared ? candidate.correct > best.correct : candidate.cleared);

/**
 * Keeps each Learner's best Rumble per Course. Recording a Rumble keeps the
 * better of it and the best so far; a worse one changes nothing.
 */
export class BestRumbleStore extends Context.Service<
  BestRumbleStore,
  {
    /** The Learner's best Rumble in a Course, if they have played one. */
    readonly best: (
      learnerId: string,
      courseId: string,
    ) => Effect.Effect<Option.Option<BestRumble>>;
    /** Records a Rumble the Learner ended in a Course, kept if it beats the best so far. */
    readonly record: (
      learnerId: string,
      courseId: string,
      rumble: BestRumble,
    ) => Effect.Effect<void>;
    /**
     * Records every best of `fromLearnerId` for `intoLearnerId` (a device
     * merged into an Account), keeping the better one per Course. Merging
     * again changes nothing.
     */
    readonly merge: (fromLearnerId: string, intoLearnerId: string) => Effect.Effect<void>;
  }
>()("server/BestRumbleStore") {
  /** Keeps the best Rumbles in memory, starting from none. */
  static readonly layerMemory = Layer.effect(
    BestRumbleStore,
    Effect.gen(function* () {
      // Per Learner, per Course ID, the best Rumble.
      const records = yield* Ref.make(new Map<string, ReadonlyMap<string, BestRumble>>());
      const keep = (
        all: ReadonlyMap<string, ReadonlyMap<string, BestRumble>>,
        learnerId: string,
        rumbles: Iterable<readonly [string, BestRumble]>,
      ) => {
        const mine = new Map(all.get(learnerId));
        for (const [courseId, rumble] of rumbles) {
          if (beats(rumble, mine.get(courseId))) mine.set(courseId, rumble);
        }
        return new Map(all).set(learnerId, mine);
      };
      return BestRumbleStore.of({
        best: (learnerId, courseId) =>
          Ref.get(records).pipe(
            Effect.map((all) => Option.fromUndefinedOr(all.get(learnerId)?.get(courseId))),
          ),
        record: (learnerId, courseId, rumble) =>
          Ref.update(records, (all) => keep(all, learnerId, [[courseId, rumble]])),
        merge: (fromLearnerId, intoLearnerId) =>
          Ref.update(records, (all) => keep(all, intoLearnerId, all.get(fromLearnerId) ?? [])),
      });
    }),
  );

  /**
   * Keeps the best Rumbles in the `best_rumble` table of a migrated Postgres
   * database (see `migrations.ts`). Database failures are defects.
   */
  static readonly layerPostgres = Layer.effect(
    BestRumbleStore,
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      // A Clear beats any non-Clear, then the higher count wins: false sorts before true.
      const keepBetter = sql`
        ON CONFLICT (learner_id, course_id) DO UPDATE
        SET correct = EXCLUDED.correct, cleared = EXCLUDED.cleared, length = EXCLUDED.length
        WHERE (EXCLUDED.cleared, EXCLUDED.correct) > (best_rumble.cleared, best_rumble.correct)
      `;
      return BestRumbleStore.of({
        best: (learnerId, courseId) =>
          sql<BestRumble>`
            SELECT correct, cleared, length FROM best_rumble
            WHERE learner_id = ${learnerId} AND course_id = ${courseId}
          `.pipe(
            Effect.map((rows) => Option.fromUndefinedOr(rows[0])),
            Effect.orDie,
          ),
        record: (learnerId, courseId, { correct, cleared, length }) =>
          sql`
            INSERT INTO best_rumble ${sql.insert({
              learner_id: learnerId,
              course_id: courseId,
              correct,
              cleared,
              length,
            })}
            ${keepBetter}
          `.pipe(Effect.asVoid, Effect.orDie),
        merge: (fromLearnerId, intoLearnerId) =>
          sql`
            INSERT INTO best_rumble (learner_id, course_id, correct, cleared, length)
            SELECT ${intoLearnerId}, course_id, correct, cleared, length
            FROM best_rumble
            WHERE learner_id = ${fromLearnerId}
            ${keepBetter}
          `.pipe(Effect.asVoid, Effect.orDie),
      });
    }),
  );
}
