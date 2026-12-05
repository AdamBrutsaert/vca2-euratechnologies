import { Array as Arr, Context, Effect, Layer, Ref } from "effect";
import { SqlClient } from "effect/sql";

/** A Learner's Mastery of one Concept. A Concept with no row is Unseen. */
export interface MasteryRow {
  readonly conceptId: string;
  readonly mastery: number;
}

/** Reads and writes each Learner's Mastery per Concept. */
export class ProgressStore extends Context.Service<
  ProgressStore,
  {
    /** Every Mastery row of a Learner. */
    readonly read: (learnerId: string) => Effect.Effect<ReadonlyArray<MasteryRow>>;
    /** Inserts rows, or replaces the Mastery of rows that exist. */
    readonly upsert: (learnerId: string, rows: ReadonlyArray<MasteryRow>) => Effect.Effect<void>;
  }
>()("server/ProgressStore") {
  /** Keeps rows in memory, starting from `initial` (rows per Learner ID). */
  static readonly layerMemory = (initial: Record<string, ReadonlyArray<MasteryRow>> = {}) =>
    Layer.effect(
      ProgressStore,
      Effect.gen(function* () {
        const learners = yield* Ref.make(
          new Map(
            Object.entries(initial).map(([learnerId, rows]) => [
              learnerId,
              new Map(rows.map((row) => [row.conceptId, row.mastery])),
            ]),
          ),
        );
        return ProgressStore.of({
          read: (learnerId) =>
            Ref.get(learners).pipe(
              Effect.map((all) =>
                Array.from(all.get(learnerId) ?? [], ([conceptId, mastery]) => ({
                  conceptId,
                  mastery,
                })),
              ),
            ),
          upsert: (learnerId, rows) =>
            Ref.update(learners, (all) => {
              const next = new Map(all);
              const learner = new Map(all.get(learnerId));
              for (const row of rows) learner.set(row.conceptId, row.mastery);
              next.set(learnerId, learner);
              return next;
            }),
        });
      }),
    );

  /**
   * Keeps rows in the `mastery` table of a migrated Postgres database (see
   * `migrations.ts`). Database failures are defects: a Session can't go on
   * without its Learner's progress.
   */
  static readonly layerPostgres = Layer.effect(
    ProgressStore,
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      return ProgressStore.of({
        read: (learnerId) =>
          sql<MasteryRow>`
            SELECT concept_id AS "conceptId", mastery
            FROM mastery
            WHERE learner_id = ${learnerId}
          `.pipe(Effect.orDie),
        upsert: (learnerId, rows) =>
          !Arr.isReadonlyArrayNonEmpty(rows)
            ? Effect.void
            : sql`
                INSERT INTO mastery ${sql.insert(
                  Arr.map(rows, (row) => ({
                    learner_id: learnerId,
                    concept_id: row.conceptId,
                    mastery: row.mastery,
                  })),
                )}
                ON CONFLICT (learner_id, concept_id)
                DO UPDATE SET mastery = EXCLUDED.mastery, updated_at = now()
              `.pipe(Effect.asVoid, Effect.orDie),
      });
    }),
  );
}
