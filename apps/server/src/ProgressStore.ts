import { Context, Effect, Layer, Ref } from "effect";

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
}
