import { Effect } from "effect";
import { SqlClient } from "effect/sql";

/** One row per Session in play, holding its state as JSON. */
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE live_session (
      session_id TEXT PRIMARY KEY,
      state JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  yield* sql`CREATE INDEX live_session_updated_at ON live_session (updated_at)`;
});
