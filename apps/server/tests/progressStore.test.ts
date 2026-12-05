import { PgClient } from "@effect/sql-pg";
import { Duration, Effect, Layer, Redacted } from "effect";
import { TestClock } from "effect/testing";
import { describe, expect, test } from "vite-plus/test";
import { migrate } from "../src/migrations.ts";
import { ProgressStore } from "../src/ProgressStore.ts";

/**
 * The behaviour every Progress store shares, so the Postgres store can be
 * checked against the in-memory one.
 */
const behavesLikeAProgressStore = (
  layer: Layer.Layer<ProgressStore, unknown>,
  kind: "memory" | "Postgres",
) => {
  const start = Date.UTC(2026, 0, 15, 12);
  const later = (hours: number) => start + Duration.toMillis(Duration.hours(hours));
  /**
   * Runs on a `TestClock` set to `start`. The store is built outside it, so
   * the Postgres client's own timers still run on the real clock.
   */
  const run = <A>(program: Effect.Effect<A, never, ProgressStore>) =>
    Effect.andThen(TestClock.setTime(start), program).pipe(
      Effect.provide(TestClock.layer()),
      Effect.provide(layer),
      Effect.scoped,
      Effect.runPromise,
    );
  const byConcept = (a: { conceptId: string }, b: { conceptId: string }) =>
    a.conceptId.localeCompare(b.conceptId);

  test("a Learner with no rows has every Concept Unseen", async () => {
    const rows = await run(ProgressStore.use((store) => store.read(crypto.randomUUID())));
    expect(rows).toEqual([]);
  });

  test("upsert inserts new rows and replaces the Mastery of existing ones, per Learner, answered now", async () => {
    const learner = crypto.randomUUID();
    const other = crypto.randomUUID();
    const { mine, theirs } = await run(
      Effect.gen(function* () {
        const store = yield* ProgressStore;
        yield* store.upsert(learner, [
          { conceptId: "FR:flag", mastery: 0 },
          { conceptId: "DE:capital", mastery: 3 },
        ]);
        yield* TestClock.adjust(Duration.hours(1));
        yield* store.upsert(learner, [
          { conceptId: "FR:flag", mastery: 1 },
          { conceptId: "IT:location", mastery: 0 },
        ]);
        yield* store.upsert(other, [{ conceptId: "FR:flag", mastery: 5 }]);
        return { mine: yield* store.read(learner), theirs: yield* store.read(other) };
      }),
    );
    expect([...mine].sort(byConcept)).toEqual([
      { conceptId: "DE:capital", mastery: 3, lastAnsweredAt: start, lastWrongAt: null },
      { conceptId: "FR:flag", mastery: 1, lastAnsweredAt: later(1), lastWrongAt: null },
      { conceptId: "IT:location", mastery: 0, lastAnsweredAt: later(1), lastWrongAt: null },
    ]);
    expect(theirs).toEqual([
      { conceptId: "FR:flag", mastery: 5, lastAnsweredAt: later(1), lastWrongAt: null },
    ]);
  });

  test("a wrong answer records when it happened, kept through right answers until the next wrong one", async () => {
    const learner = crypto.randomUUID();
    const snapshots = await run(
      Effect.gen(function* () {
        const store = yield* ProgressStore;
        const snapshots = [];
        for (const wrong of [true, false, true]) {
          yield* store.upsert(learner, [{ conceptId: "FR:flag", mastery: 2, wrong }]);
          snapshots.push(yield* store.read(learner));
          yield* TestClock.adjust(Duration.hours(1));
        }
        return snapshots;
      }),
    );
    const row = (answered: number, wrong: number) => [
      {
        conceptId: "FR:flag",
        mastery: 2,
        lastAnsweredAt: later(answered),
        lastWrongAt: later(wrong),
      },
    ];
    expect(snapshots).toEqual([row(0, 0), row(1, 0), row(2, 2)]);
  });

  test("finished Sessions are counted per Learner and local date, oldest date first", async () => {
    const learner = crypto.randomUUID();
    const other = crypto.randomUUID();
    const { counts, mine, theirs } = await run(
      Effect.gen(function* () {
        const store = yield* ProgressStore;
        const counts = [
          yield* store.finishSession(learner, "2026-01-15"),
          yield* store.finishSession(learner, "2026-01-14"),
          yield* store.finishSession(learner, "2026-01-15"),
          yield* store.finishSession(other, "2026-01-15"),
        ];
        return {
          counts,
          mine: yield* store.finishedSessions(learner),
          theirs: yield* store.finishedSessions(other),
        };
      }),
    );
    expect(counts).toEqual([1, 1, 2, 1]);
    expect(mine).toEqual([
      { date: "2026-01-14", count: 1 },
      { date: "2026-01-15", count: 2 },
    ]);
    expect(theirs).toEqual([{ date: "2026-01-15", count: 1 }]);
  });

  // In memory, accounts.test.ts checks this through the HTTP API already.
  test.skipIf(kind === "memory")(
    "merge keeps per Concept the higher Mastery and later times, and adds up finished Sessions per date",
    async () => {
      const device = crypto.randomUUID();
      const account = crypto.randomUUID();
      const { merged, finished, deviceAfter } = await run(
        Effect.gen(function* () {
          const store = yield* ProgressStore;
          yield* store.upsert(account, [
            { conceptId: "FR:flag", mastery: 5, wrong: true },
            { conceptId: "DE:capital", mastery: 1 },
          ]);
          yield* store.finishSession(account, "2026-01-15");
          yield* TestClock.adjust(Duration.hours(1));
          yield* store.upsert(device, [
            { conceptId: "FR:flag", mastery: 2 },
            { conceptId: "DE:capital", mastery: 4, wrong: true },
            { conceptId: "IT:location", mastery: 3 },
          ]);
          yield* store.finishSession(device, "2026-01-14");
          yield* store.finishSession(device, "2026-01-15");
          yield* store.merge(device, account);
          return {
            merged: yield* store.read(account),
            finished: yield* store.finishedSessions(account),
            deviceAfter: yield* store.read(device),
          };
        }),
      );
      expect([...merged].sort(byConcept)).toEqual([
        { conceptId: "DE:capital", mastery: 4, lastAnsweredAt: later(1), lastWrongAt: later(1) },
        { conceptId: "FR:flag", mastery: 5, lastAnsweredAt: later(1), lastWrongAt: start },
        { conceptId: "IT:location", mastery: 3, lastAnsweredAt: later(1), lastWrongAt: null },
      ]);
      expect(finished).toEqual([
        { date: "2026-01-14", count: 1 },
        { date: "2026-01-15", count: 2 },
      ]);
      expect(deviceAfter).toHaveLength(3);
    },
  );
};

describe("in-memory Progress store", () => {
  behavesLikeAProgressStore(ProgressStore.layerMemory(), "memory");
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
    "Postgres",
  );
});
