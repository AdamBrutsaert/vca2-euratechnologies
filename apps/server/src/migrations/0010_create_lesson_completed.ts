import { Effect } from "effect";
import { SqlClient } from "effect/sql";

/** The Lessons each Learner has Completed, once each, with when. */
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE lesson_completed (
      learner_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      completed_at TIMESTAMPTZ NOT NULL,
      PRIMARY KEY (learner_id, course_id, lesson_id)
    )
  `;
});
