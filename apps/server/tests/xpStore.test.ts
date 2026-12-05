import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, Redacted } from "effect";
import { TestClock } from "effect/testing";
import { describe, expect, test } from "vite-plus/test";
import { migrate } from "../src/migrations.ts";
import { XpStore } from "../src/XpStore.ts";

/**
 * The behaviour every XP store shares, so the Postgres store can be checked
 * against the in-memory one.
 */
const behavesLikeAnXpStore = (
  layer: Layer.Layer<XpStore, unknown>,
  kind: "memory" | "Postgres",
) => {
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

  // In memory, accounts.test.ts checks this through the HTTP API already.
  test.skipIf(kind === "memory")(
    "merging one Learner's XP into another's adds it to theirs and leaves the first's alone",
    async () => {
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
    },
  );

  // In memory, leagues.test.ts checks this through the HTTP API already.
  test.skipIf(kind === "memory")(
    "XP earned within a period is summed per Learner, leaving out those who earned none",
    async () => {
      const [ada, bob, cy] = Array.from({ length: 3 }, () => crypto.randomUUID());
      const at = (millis: number) => TestClock.setTime(millis);
      const earned = await Effect.gen(function* () {
        const store = yield* XpStore;
        yield* at(999);
        yield* store.credit(ada!, 1);
        yield* at(1000);
        yield* store.credit(ada!, 2);
        yield* store.credit(bob!, 4);
        yield* at(1999);
        yield* store.credit(ada!, 8);
        yield* at(2000);
        yield* store.credit(cy!, 16);
        return yield* store.earnedBetween([ada!, bob!, cy!], 1000, 2000);
      }).pipe(
        Effect.provide(layer),
        Effect.provide(TestClock.layer()),
        Effect.scoped,
        Effect.runPromise,
      );
      expect(earned).toEqual(
        new Map([
          [ada, 10],
          [bob, 4],
        ]),
      );
    },
  );
};

describe("in-memory XP store", () => {
  behavesLikeAnXpStore(XpStore.layerMemory, "memory");
});

// Opt-in: needs a throwaway Postgres, e.g.
// TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres vp test
const testDatabaseUrl = process.env.TEST_DATABASE_URL;

describe.skipIf(testDatabaseUrl === undefined)("Postgres XP store", () => {
  const client = PgClient.layer({ url: Redacted.make(testDatabaseUrl ?? "") });
  behavesLikeAnXpStore(
    XpStore.layerPostgres.pipe(Layer.provide(Layer.effectDiscard(migrate)), Layer.provide(client)),
    "Postgres",
  );
});
