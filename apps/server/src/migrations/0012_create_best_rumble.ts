import { Effect } from "effect";
import { SqlClient } from "effect/sql";

/** Each Learner's best Rumble per Course. No backfill: nobody has played a Rumble yet. */
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE best_rumble (
      learner_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      correct INTEGER NOT NULL,
      cleared BOOLEAN NOT NULL,
      length INTEGER NOT NULL,
      PRIMARY KEY (learner_id, course_id)
    )
  `;
});
