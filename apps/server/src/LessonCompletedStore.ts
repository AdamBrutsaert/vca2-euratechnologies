import { Array as Arr, Clock, Context, Effect, Layer, Ref } from "effect";
import { SqlClient } from "effect/sql";

/** A Lesson a Learner has Completed, to start the in-memory store with. */
export interface CompletedLesson {
  readonly courseId: string;
  readonly lessonId: string;
}

/** Per Course ID, each Completed Lesson's ID with when it was Completed. */
type CompletedByCourse = ReadonlyMap<string, ReadonlyMap<string, number>>;

/**
 * Keeps which Lessons each Learner has Completed, and when (from `Clock`). A
 * Lesson is Completed once and stays so, whatever its Concepts' Mastery does
 * later: completing it again changes nothing.
 */
export class LessonCompletedStore extends Context.Service<
  LessonCompletedStore,
  {
    /**
     * Records Lessons of a Course as Completed by a Learner, now; returns
     * those that were not Completed yet, in the order given.
     */
    readonly complete: (
      learnerId: string,
      courseId: string,
      lessonIds: ReadonlyArray<string>,
    ) => Effect.Effect<ReadonlyArray<string>>;
    /** The IDs of every Lesson of a Course the Learner has Completed. */
    readonly completed: (learnerId: string, courseId: string) => Effect.Effect<ReadonlySet<string>>;
    /**
     * Adds every Lesson `fromLearnerId` Completed to `intoLearnerId`'s (a
     * device merged into an Account), keeping when each was first Completed
     * on the Account's side. Merging again changes nothing.
     */
    readonly merge: (fromLearnerId: string, intoLearnerId: string) => Effect.Effect<void>;
  }
>()("server/LessonCompletedStore") {
  /** Keeps Completed Lessons in memory, starting from `seed`'s, per Learner ID. */
  static readonly layerMemory = (seed: Record<string, ReadonlyArray<CompletedLesson>> = {}) =>
    Layer.effect(
      LessonCompletedStore,
      Effect.gen(function* () {
        const records = yield* Ref.make(
          new Map(
            Object.entries(seed).map(([learnerId, lessons]): [string, CompletedByCourse] => {
              const byCourse = new Map<string, Map<string, number>>();
              for (const { courseId, lessonId } of lessons) {
                byCourse.set(courseId, (byCourse.get(courseId) ?? new Map()).set(lessonId, 0));
              }
              return [learnerId, byCourse];
            }),
          ),
        );
        return LessonCompletedStore.of({
          complete: (learnerId, courseId, lessonIds) =>
            Effect.flatMap(Clock.currentTimeMillis, (now) =>
              Ref.modify(records, (all) => {
                const mine = new Map(all.get(learnerId)?.get(courseId));
                const fresh = lessonIds.filter((id) => !mine.has(id));
                for (const id of fresh) mine.set(id, now);
                const byCourse = new Map(all.get(learnerId)).set(courseId, mine);
                return [fresh, new Map(all).set(learnerId, byCourse)];
              }),
            ),
          completed: (learnerId, courseId) =>
            Ref.get(records).pipe(
              Effect.map((all) => new Set(all.get(learnerId)?.get(courseId)?.keys() ?? [])),
            ),
          merge: (fromLearnerId, intoLearnerId) =>
            Ref.update(records, (all) => {
              const byCourse = new Map(all.get(intoLearnerId));
              for (const [courseId, theirs] of all.get(fromLearnerId) ?? []) {
                byCourse.set(courseId, new Map([...theirs, ...(byCourse.get(courseId) ?? [])]));
              }
              return new Map(all).set(intoLearnerId, byCourse);
            }),
        });
      }),
    );

  /**
   * Keeps Completed Lessons in the `lesson_completed` table of a migrated
   * Postgres database (see `migrations.ts`). Database failures are defects.
   */
  static readonly layerPostgres = Layer.effect(
    LessonCompletedStore,
    Effect.gen(function* () {
      const sql = yield* SqlClient.SqlClient;
      return LessonCompletedStore.of({
        complete: (learnerId, courseId, lessonIds) =>
          !Arr.isReadonlyArrayNonEmpty(lessonIds)
            ? Effect.succeed([])
            : Effect.flatMap(
                Clock.currentTimeMillis,
                (millis) => sql<{ readonly lesson_id: string }>`
                  INSERT INTO lesson_completed ${sql.insert(
                    Arr.map(lessonIds, (lessonId) => ({
                      learner_id: learnerId,
                      course_id: courseId,
                      lesson_id: lessonId,
                      completed_at: new Date(millis),
                    })),
                  )}
                  ON CONFLICT (learner_id, course_id, lesson_id) DO NOTHING
                  RETURNING lesson_id
                `,
              ).pipe(
                Effect.map((rows) => {
                  const fresh = new Set(rows.map((row) => row.lesson_id));
                  return lessonIds.filter((id) => fresh.has(id));
                }),
                Effect.orDie,
              ),
        completed: (learnerId, courseId) =>
          sql<{ readonly lesson_id: string }>`
            SELECT lesson_id FROM lesson_completed
            WHERE learner_id = ${learnerId} AND course_id = ${courseId}
          `.pipe(
            Effect.map((rows) => new Set(rows.map((row) => row.lesson_id))),
            Effect.orDie,
          ),
        merge: (fromLearnerId, intoLearnerId) =>
          sql`
            INSERT INTO lesson_completed (learner_id, course_id, lesson_id, completed_at)
            SELECT ${intoLearnerId}, course_id, lesson_id, completed_at
            FROM lesson_completed
            WHERE learner_id = ${fromLearnerId}
            ON CONFLICT (learner_id, course_id, lesson_id) DO NOTHING
          `.pipe(Effect.asVoid, Effect.orDie),
      });
    }),
  );
}
