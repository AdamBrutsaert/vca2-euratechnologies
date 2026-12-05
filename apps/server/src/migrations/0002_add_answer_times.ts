import { Effect } from "effect";
import { SqlClient } from "effect/sql";

/**
 * When each Concept was last answered, and last answered wrong (null if
 * never). Existing rows count as last answered when they were last updated.
 */
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    ALTER TABLE mastery
      ADD COLUMN last_answered_at TIMESTAMPTZ,
      ADD COLUMN last_wrong_at TIMESTAMPTZ
  `;
  yield* sql`UPDATE mastery SET last_answered_at = updated_at`;
  yield* sql`ALTER TABLE mastery ALTER COLUMN last_answered_at SET NOT NULL`;
});
