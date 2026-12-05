import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, Redacted } from "effect";
import { describe, expect, test } from "vite-plus/test";
import { AchievementStore } from "../src/AchievementStore.ts";
import { migrate } from "../src/migrations.ts";

/**
 * The behaviour every Achievement store shares, so the Postgres store can be
 * checked against the in-memory one.
 */
const behavesLikeAnAchievementStore = (layer: Layer.Layer<AchievementStore, unknown>) => {
  test("an Achievement unlocks once per Learner, and only the fresh ones come back", async () => {
    const learner = crypto.randomUUID();
    const other = crypto.randomUUID();
    const result = await Effect.gen(function* () {
      const store = yield* AchievementStore;
      const first = yield* store.unlock(learner, ["first-session", "streak-3"]);
      const again = yield* store.unlock(learner, ["first-session", "xp-100", "streak-3"]);
      const theirs = yield* store.unlock(other, ["streak-3"]);
      return {
        first,
        again,
        theirs,
        mine: [...(yield* store.unlocked(learner))].sort(),
        none: [...(yield* store.unlocked(crypto.randomUUID()))],
      };
    }).pipe(Effect.provide(layer), Effect.scoped, Effect.runPromise);
    expect(result).toEqual({
      first: ["first-session", "streak-3"],
      again: ["xp-100"],
      theirs: ["streak-3"],
      mine: ["first-session", "streak-3", "xp-100"],
      none: [],
    });
  });
};

describe("in-memory Achievement store", () => {
  behavesLikeAnAchievementStore(AchievementStore.layerMemory);
});

// Opt-in: needs a throwaway Postgres, e.g.
// TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres vp test
const testDatabaseUrl = process.env.TEST_DATABASE_URL;

describe.skipIf(testDatabaseUrl === undefined)("Postgres Achievement store", () => {
  const client = PgClient.layer({ url: Redacted.make(testDatabaseUrl ?? "") });
  behavesLikeAnAchievementStore(
    AchievementStore.layerPostgres.pipe(
      Layer.provide(Layer.effectDiscard(migrate)),
      Layer.provide(client),
    ),
  );
});
