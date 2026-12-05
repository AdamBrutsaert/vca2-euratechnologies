import { Effect } from "effect";
import { SqlClient } from "effect/sql";

/**
 * Weekly Leagues and the Accounts in them. `week` is the Monday the week
 * starts on ("2026-01-12", UTC). An Account is in one League per week; its XP
 * this week is summed from `xp_earned` under `learner_id`.
 */
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE league (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      week TEXT NOT NULL,
      division TEXT NOT NULL
    )
  `;
  yield* sql`CREATE INDEX league_week_division ON league (week, division)`;
  yield* sql`
    CREATE TABLE league_member (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      league_id BIGINT NOT NULL REFERENCES league (id) ON DELETE CASCADE,
      account_id TEXT NOT NULL,
      learner_id TEXT NOT NULL,
      week TEXT NOT NULL,
      UNIQUE (account_id, week)
    )
  `;
  yield* sql`CREATE INDEX league_member_league ON league_member (league_id)`;
});
