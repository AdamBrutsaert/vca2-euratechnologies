import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, Redacted } from "effect";
import { describe, expect, test } from "vite-plus/test";
import { migrate } from "../src/migrations.ts";
import { XpStore } from "../src/XpStore.ts";

/**
 * The behaviour every XP store shares, so the Postgres store can be checked
 * against the in-memory one.
 */
const behavesLikeAnXpStore = (layer: Layer.Layer<XpStore, unknown>) => {
  test("XP credited is summed per Learner, and is 0 for a Learner who earned none", async () => {
    const learner = crypto.randomUUID();
    const other = crypto.randomUUID();
    const totals = await Effect.gen(function* () {
      const store = yield* XpStore;
      yield* store.credit(learner, 20);
      yield* store.credit(learner, 14);
      yield* store.credit(other, 6);
      return [yield* store.total(learner), yield* store.total(other)];
    }).pipe(Effect.provide(layer), Effect.scoped, Effect.runPromise);
    expect(totals).toEqual([34, 6]);
    const none = await XpStore.use((store) => store.total(crypto.randomUUID())).pipe(
      Effect.provide(layer),
      Effect.runPromise,
    );
    expect(none).toBe(0);
  });

  test("merging one Learner's XP into another's adds it to theirs and leaves the first's alone", async () => {
    const device = crypto.randomUUID();
    const account = crypto.randomUUID();
    const totals = await Effect.gen(function* () {
      const store = yield* XpStore;
      yield* store.credit(device, 14);
      yield* store.credit(device, 6);
      yield* store.credit(account, 20);
      yield* store.merge(device, account);
      return [yield* store.total(account), yield* store.total(device)];
    }).pipe(Effect.provide(layer), Effect.scoped, Effect.runPromise);
    expect(totals).toEqual([40, 20]);
  });
};

describe("in-memory XP store", () => {
  behavesLikeAnXpStore(XpStore.layerMemory);
});

// Opt-in: needs a throwaway Postgres, e.g.
// TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres vp test
const testDatabaseUrl = process.env.TEST_DATABASE_URL;

describe.skipIf(testDatabaseUrl === undefined)("Postgres XP store", () => {
  const client = PgClient.layer({ url: Redacted.make(testDatabaseUrl ?? "") });
  behavesLikeAnXpStore(
    XpStore.layerPostgres.pipe(Layer.provide(Layer.effectDiscard(migrate)), Layer.provide(client)),
  );
});
