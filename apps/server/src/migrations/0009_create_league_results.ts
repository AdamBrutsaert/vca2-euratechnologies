import { Effect } from "effect";
import { SqlClient } from "effect/sql";

/**
 * How each Account's League ended: its final place and the Division it moved
 * to, written once when the week is over (on the first request of a later
 * week). `shown` turns true once the League page has told the Account.
 */
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE league_result (
      account_id TEXT NOT NULL,
      week TEXT NOT NULL,
      place INTEGER NOT NULL,
      from_division TEXT NOT NULL,
      to_division TEXT NOT NULL,
      shown BOOLEAN NOT NULL DEFAULT FALSE,
      PRIMARY KEY (account_id, week)
    )
  `;
});
