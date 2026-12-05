import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, Redacted } from "effect";
import { describe, expect, test } from "vite-plus/test";
import { migrate } from "../src/migrations.ts";
import { TipStore } from "../src/TipStore.ts";

// In memory, tips.test.ts checks the store through the HTTP API already.
// Opt-in: needs a throwaway Postgres, e.g.
// TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres vp test
const testDatabaseUrl = process.env.TEST_DATABASE_URL;

describe.skipIf(testDatabaseUrl === undefined)("Postgres Tip store", () => {
  const layer = TipStore.layerPostgres.pipe(
    Layer.provide(Layer.effectDiscard(migrate)),
    Layer.provide(PgClient.layer({ url: Redacted.make(testDatabaseUrl ?? "") })),
  );

  test("a Tip is seen once per Learner, and marking it again changes nothing", async () => {
    const learner = crypto.randomUUID();
    const result = await Effect.gen(function* () {
      const store = yield* TipStore;
      yield* store.markSeen(learner, ["courses"]);
      yield* store.markSeen(learner, ["courses", "lessons"]);
      yield* store.markSeen(learner, []);
      return {
        mine: [...(yield* store.seen(learner))].sort(),
        none: [...(yield* store.seen(crypto.randomUUID()))],
      };
    }).pipe(Effect.provide(layer), Effect.scoped, Effect.runPromise);
    expect(result).toEqual({ mine: ["courses", "lessons"], none: [] });
  });

  test("merging adds the Tips seen on the device, and resetting forgets them all", async () => {
    const [device, account] = [crypto.randomUUID(), crypto.randomUUID()];
    const result = await Effect.gen(function* () {
      const store = yield* TipStore;
      yield* store.markSeen(device, ["courses", "xp"]);
      yield* store.markSeen(account, ["xp", "league"]);
      yield* store.merge(device, account);
      yield* store.merge(device, account);
      const merged = [...(yield* store.seen(account))].sort();
      yield* store.reset(account);
      return { merged, reset: [...(yield* store.seen(account))] };
    }).pipe(Effect.provide(layer), Effect.scoped, Effect.runPromise);
    expect(result).toEqual({ merged: ["courses", "league", "xp"], reset: [] });
  });
});
