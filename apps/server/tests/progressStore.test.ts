import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, Redacted } from "effect";
import { describe, expect, test } from "vite-plus/test";
import { migrate } from "../src/migrations.ts";
import { ProgressStore } from "../src/ProgressStore.ts";

/**
 * The behaviour every Progress store shares, so the Postgres store can be
 * checked against the in-memory one.
 */
const behavesLikeAProgressStore = (layer: Layer.Layer<ProgressStore, unknown>) => {
  const run = <A>(program: Effect.Effect<A, never, ProgressStore>) =>
    program.pipe(Effect.provide(layer), Effect.scoped, Effect.runPromise);

  test("a Learner with no rows has every Concept Unseen", async () => {
    const rows = await run(ProgressStore.use((store) => store.read(crypto.randomUUID())));
    expect(rows).toEqual([]);
  });

  test("upsert inserts new rows and replaces the Mastery of existing ones, per Learner", async () => {
    const learner = crypto.randomUUID();
    const other = crypto.randomUUID();
    const { mine, theirs } = await run(
      Effect.gen(function* () {
        const store = yield* ProgressStore;
        yield* store.upsert(learner, [
          { conceptId: "FR:flag", mastery: 0 },
          { conceptId: "DE:capital", mastery: 3 },
        ]);
        yield* store.upsert(learner, [
          { conceptId: "FR:flag", mastery: 1 },
          { conceptId: "IT:location", mastery: 0 },
        ]);
        yield* store.upsert(other, [{ conceptId: "FR:flag", mastery: 5 }]);
        return { mine: yield* store.read(learner), theirs: yield* store.read(other) };
      }),
    );
    const byConcept = (a: { conceptId: string }, b: { conceptId: string }) =>
      a.conceptId.localeCompare(b.conceptId);
    expect([...mine].sort(byConcept)).toEqual([
      { conceptId: "DE:capital", mastery: 3 },
      { conceptId: "FR:flag", mastery: 1 },
      { conceptId: "IT:location", mastery: 0 },
    ]);
    expect(theirs).toEqual([{ conceptId: "FR:flag", mastery: 5 }]);
  });
};

describe("in-memory Progress store", () => {
  behavesLikeAProgressStore(ProgressStore.layerMemory());
});

// Opt-in: needs a throwaway Postgres, e.g.
// TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres vp test
const testDatabaseUrl = process.env.TEST_DATABASE_URL;

describe.skipIf(testDatabaseUrl === undefined)("Postgres Progress store", () => {
  const client = PgClient.layer({ url: Redacted.make(testDatabaseUrl ?? "") });
  behavesLikeAProgressStore(
    ProgressStore.layerPostgres.pipe(
      Layer.provide(Layer.effectDiscard(migrate)),
      Layer.provide(client),
    ),
  );
});
