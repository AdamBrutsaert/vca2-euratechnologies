import { Array as Arr, Clock, Context, Effect, Layer, Ref } from "effect";
import { SqlClient } from "effect/sql";

/** A Learner's Mastery of one Concept, and when it was answered. A Concept with no row is Unseen. */
export interface MasteryRow {
  readonly conceptId: string;
  readonly mastery: number;
  /** When it was last answered (or introduced, if never answered), in epoch milliseconds. */
  readonly lastAnsweredAt: number;
  /** When it was last answered wrong, in epoch milliseconds; null if never. */
  readonly lastWrongAt: number | null;
}

/** A change to one Concept's Mastery, made now. */
export interface MasteryUpdate {
  readonly conceptId: string;
  readonly mastery: number;
  /** Whether it was just answered wrong; the last wrong time is kept otherwise. */
  readonly wrong?: boolean;
}

/** A row to start the in-memory store with; missing times are the epoch and never wrong. */
export interface SeededRow {
  readonly conceptId: string;
  readonly mastery: number;
  readonly lastAnsweredAt?: number;
  readonly lastWrongAt?: number | null;
}

/** Reads and writes each Learner's Mastery per Concept, with answer times from `Clock`. */
export class ProgressStore extends Context.Service<
  ProgressStore,
  {
    /** Every Mastery row of a Learner. */
    readonly read: (learnerId: string) => Effect.Effect<ReadonlyArray<MasteryRow>>;
    /**
     * Inserts rows, or replaces the Mastery of rows that exist. Each row's last
     * answered time becomes now, and so does its last wrong time when `wrong`.
     */
    readonly upsert: (learnerId: string, rows: ReadonlyArray<MasteryUpdate>) => Effect.Effect<void>;
  }
>()("server/ProgressStore") {
  /** Keeps rows in memory, starting from `initial` (rows per Learner ID). */
  static readonly layerMemory = (initial: Record<string, ReadonlyArray<SeededRow>> = {}) =>
    Layer.effect(
      ProgressStore,
      Effect.gen(function* () {
        const learners = yield* Ref.make(
          new Map(
            Object.entries(initial).map(([learnerId, rows]) => [
              learnerId,
              new Map(
                rows.map((row): [string, MasteryRow] => [
                  row.conceptId,
                  {
                    conceptId: row.conceptId,
                    mastery: row.mastery,
                    lastAnsweredAt: row.lastAnsweredAt ?? 0,
                    lastWrongAt: row.lastWrongAt ?? null,
                  },
                ]),
              ),
            ]),
          ),
        );
        return ProgressStore.of({
          read: (learnerId) =>
            Ref.get(learners).pipe(
              Effect.map((all) => Array.from(all.get(learnerId)?.values() ?? [])),
            ),
          upsert: (learnerId, rows) =>
            Effect.flatMap(Clock.currentTimeMillis, (now) =>
              Ref.update(learners, (all) => {
                const next = new Map(all);
                const learner = new Map(all.get(learnerId));
                for (const row of rows) {
                  learner.set(row.conceptId, {
                    conceptId: row.conceptId,
                    mastery: row.mastery,
                    lastAnsweredAt: now,
                    lastWrongAt: row.wrong
                      ? now
                      : (learner.get(row.conceptId)?.lastWrongAt ?? null),
                  });
                }
                next.set(learnerId, learner);
                return next;
              }),
            ),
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
          sql<{
            readonly conceptId: string;
            readonly mastery: number;
            readonly lastAnsweredAt: Date | string;
            readonly lastWrongAt: Date | string | null;
          }>`
            SELECT
              concept_id AS "conceptId",
              mastery,
              last_answered_at AS "lastAnsweredAt",
              last_wrong_at AS "lastWrongAt"
            FROM mastery
            WHERE learner_id = ${learnerId}
          `.pipe(
            Effect.map(
              Arr.map((row): MasteryRow => ({
                conceptId: row.conceptId,
                mastery: row.mastery,
                lastAnsweredAt: new Date(row.lastAnsweredAt).getTime(),
                lastWrongAt: row.lastWrongAt === null ? null : new Date(row.lastWrongAt).getTime(),
              })),
            ),
            Effect.orDie,
          ),
        upsert: (learnerId, rows) =>
          !Arr.isReadonlyArrayNonEmpty(rows)
            ? Effect.void
            : Effect.flatMap(Clock.currentTimeMillis, (millis) => {
                const now = new Date(millis);
                return sql`
                  INSERT INTO mastery ${sql.insert(
                    Arr.map(rows, (row) => ({
                      learner_id: learnerId,
                      concept_id: row.conceptId,
                      mastery: row.mastery,
                      last_answered_at: now,
                      last_wrong_at: row.wrong ? now : null,
                    })),
                  )}
                  ON CONFLICT (learner_id, concept_id)
                  DO UPDATE SET
                    mastery = EXCLUDED.mastery,
                    last_answered_at = EXCLUDED.last_answered_at,
                    last_wrong_at = COALESCE(EXCLUDED.last_wrong_at, mastery.last_wrong_at),
                    updated_at = now()
                `.pipe(Effect.asVoid, Effect.orDie);
              }),
      });
    }),
  );
}
