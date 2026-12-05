import { Effect } from "effect";
import { SqlClient } from "effect/sql";

/** How many Sessions each Learner finished on each of their local dates. A missing row means none. */
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE finished_sessions (
      learner_id TEXT NOT NULL,
      local_date DATE NOT NULL,
      count INTEGER NOT NULL CHECK (count > 0),
      PRIMARY KEY (learner_id, local_date)
    )
  `;
});
