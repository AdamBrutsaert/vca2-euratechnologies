import { Migrator } from "effect/sql";
import createMastery from "./migrations/0001_create_mastery.ts";
import addAnswerTimes from "./migrations/0002_add_answer_times.ts";

/**
 * Runs the pending schema migrations, in id order. Add a migration as a new
 * `migrations/<id>_<name>.ts` file and list it here; never edit one that has
 * already run.
 */
export const migrate = Migrator.make({})({
  loader: Migrator.fromRecord({
    "0001_create_mastery": createMastery,
    "0002_add_answer_times": addAnswerTimes,
  }),
});
