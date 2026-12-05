import { Effect } from "effect";
import { SqlClient } from "effect/sql";

/** The Tips each Learner has seen, once each, with when. No backfill: everyone starts with none. */
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE tip_seen (
      learner_id TEXT NOT NULL,
      tip_id TEXT NOT NULL,
      seen_at TIMESTAMPTZ NOT NULL,
      PRIMARY KEY (learner_id, tip_id)
    )
  `;
});
