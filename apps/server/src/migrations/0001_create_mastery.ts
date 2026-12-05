import { Effect } from "effect";
import { SqlClient } from "effect/sql";

/** One row of Mastery per Learner and Concept. A missing row means Unseen. */
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE mastery (
      learner_id TEXT NOT NULL,
      concept_id TEXT NOT NULL,
      mastery INTEGER NOT NULL CHECK (mastery >= 0),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (learner_id, concept_id)
    )
  `;
});
