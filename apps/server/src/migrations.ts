import { Migrator } from "effect/sql";
import createMastery from "./migrations/0001_create_mastery.ts";
import addAnswerTimes from "./migrations/0002_add_answer_times.ts";
import createFinishedSessions from "./migrations/0003_create_finished_sessions.ts";
import createLiveSession from "./migrations/0004_create_live_session.ts";
import createXpEarned from "./migrations/0005_create_xp_earned.ts";
// 0006 is #44's Accounts migration.
import createAchievementUnlocked from "./migrations/0007_create_achievement_unlocked.ts";

/**
 * Runs the pending schema migrations, in id order. Add a migration as a new
 * `migrations/<id>_<name>.ts` file and list it here; never edit one that has
 * already run.
 */
export const migrate = Migrator.make({})({
  loader: Migrator.fromRecord({
    "0001_create_mastery": createMastery,
    "0002_add_answer_times": addAnswerTimes,
    "0003_create_finished_sessions": createFinishedSessions,
    "0004_create_live_session": createLiveSession,
    "0005_create_xp_earned": createXpEarned,
    "0007_create_achievement_unlocked": createAchievementUnlocked,
  }),
});
