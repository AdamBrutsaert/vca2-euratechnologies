import { Effect } from "effect";
import { SqlClient } from "effect/sql";

/** Every XP earning of each Learner, with when it was earned: a Learner's XP is the sum. */
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE xp_earned (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      learner_id TEXT NOT NULL,
      amount INTEGER NOT NULL CHECK (amount > 0),
      earned_at TIMESTAMPTZ NOT NULL
    )
  `;
  yield* sql`CREATE INDEX xp_earned_learner_earned_at ON xp_earned (learner_id, earned_at)`;
});
