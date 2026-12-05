import { Effect } from "effect";
import { SqlClient } from "effect/sql";

/** The Achievements each Learner has unlocked, once each, with when. */
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE achievement_unlocked (
      learner_id TEXT NOT NULL,
      achievement_id TEXT NOT NULL,
      unlocked_at TIMESTAMPTZ NOT NULL,
      PRIMARY KEY (learner_id, achievement_id)
    )
  `;
});
