import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, Option, Redacted } from "effect";
import { describe, expect, test } from "vite-plus/test";
import { LeagueStore } from "../src/LeagueStore.ts";
import { migrate } from "../src/migrations.ts";

/**
 * The behaviour every League store shares, so the Postgres store can be
 * checked against the in-memory one.
 */
const behavesLikeALeagueStore = (layer: Layer.Layer<LeagueStore, unknown>) => {
  test("Accounts fill a League of their week and Division up to its size, once each", async () => {
    // Fresh IDs and week, so runs against the same database don't meet.
    const [ada, bob, cy, week] = Array.from({ length: 4 }, () => crypto.randomUUID());
    const leagues = await Effect.gen(function* () {
      const store = yield* LeagueStore;
      const join = (accountId: string, joinWeek = week!) =>
        store.join({
          accountId,
          learnerId: `${accountId}-learner`,
          week: joinWeek,
          division: "Bronze",
          size: 2,
        });
      yield* join(ada!);
      yield* join(ada!);
      yield* join(bob!);
      yield* join(cy!);
      yield* join(ada!, `${week}-next`);
      const membersOf = (accountId: string, ofWeek = week!) =>
        Effect.map(store.leagueOf(accountId, ofWeek), (league) =>
          Option.map(league, ({ division, members }) => ({
            division,
            members: members.map((member) => member.accountId),
          })),
        );
      return {
        ada: yield* membersOf(ada!),
        cy: yield* membersOf(cy!),
        adaNext: yield* membersOf(ada!, `${week}-next`),
        bobNext: yield* membersOf(bob!, `${week}-next`),
      };
    }).pipe(Effect.provide(layer), Effect.scoped, Effect.runPromise);

    expect(leagues).toEqual({
      ada: Option.some({ division: "Bronze", members: [ada, bob] }),
      cy: Option.some({ division: "Bronze", members: [cy] }),
      adaNext: Option.some({ division: "Bronze", members: [ada] }),
      bobNext: Option.none(),
    });
  });
};

describe("in-memory League store", () => {
  behavesLikeALeagueStore(LeagueStore.layerMemory);
});

// Opt-in: needs a throwaway Postgres, e.g.
// TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres vp test
const testDatabaseUrl = process.env.TEST_DATABASE_URL;

describe.skipIf(testDatabaseUrl === undefined)("Postgres League store", () => {
  const client = PgClient.layer({ url: Redacted.make(testDatabaseUrl ?? "") });
  behavesLikeALeagueStore(
    LeagueStore.layerPostgres.pipe(
      Layer.provide(Layer.effectDiscard(migrate)),
      Layer.provide(client),
    ),
  );
});
