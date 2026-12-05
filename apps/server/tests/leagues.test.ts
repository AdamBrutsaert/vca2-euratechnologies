import type { LeagueStatus } from "@vca2/contracts";
import { Duration, Effect } from "effect";
import { TestClock } from "effect/testing";
import { expect, test } from "vite-plus/test";
import { type Client, choose, playSession, runScenario, signInAs } from "./harness.ts";

test("an anonymous Learner has no League, even after earning XP", async () => {
  const league = await runScenario((client) =>
    Effect.gen(function* () {
      yield* playSession(client, "phone");
      return yield* client.leagues.current();
    }),
  );

  expect(league._tag).toBe("NoAccount");
});

/** Signs in to the Account, plays a Session on its device, perfect unless `wrongAt` says which answer is wrong. */
const playAs = (client: Client, accountId: string, wrongAt?: number) =>
  Effect.gen(function* () {
    let answers = 0;
    yield* signInAs(accountId);
    yield* playSession(client, `${accountId}-phone`, (exercise) =>
      choose(exercise, ++answers !== wrongAt),
    );
  });

const rankingOf = (league: LeagueStatus) => {
  if (league._tag !== "Ranked") throw new Error(`Expected a ranking, got ${league._tag}`);
  return league.standings.map(({ name, xp, you, zone }) => ({ name, xp, you, zone }));
};

test("Accounts that earn XP this week join a Bronze League, ranked by this week's XP, the top third promoted", async () => {
  const { before, after } = await runScenario((client) =>
    Effect.gen(function* () {
      yield* signInAs("bob");
      const before = yield* client.leagues.current();
      yield* playAs(client, "ada");
      yield* playAs(client, "ada");
      yield* playAs(client, "cy");
      yield* playAs(client, "bob", 3);
      return { before, after: yield* client.leagues.current() };
    }),
  );

  expect(before).toMatchObject({ _tag: "NotJoined", division: "Bronze" });
  expect(after).toMatchObject({ _tag: "Ranked", division: "Bronze", place: 3 });
  expect(rankingOf(after)).toEqual([
    // Nobody goes down from Bronze.
    { name: "ada", xp: 40, you: false, zone: "promotion" },
    { name: "cy", xp: 20, you: false, zone: "stay" },
    { name: "bob", xp: 14, you: true, zone: "stay" },
  ]);
});

test("a full League leaves the next Account to a new League of its Division", async () => {
  const { ada, cy } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        yield* playAs(client, "ada");
        yield* playAs(client, "bob");
        yield* playAs(client, "cy");
        const cy = yield* client.leagues.current();
        yield* signInAs("ada");
        return { ada: yield* client.leagues.current(), cy };
      }),
    { tuning: { leagueSize: 2 } },
  );

  expect(rankingOf(ada).map(({ name }) => name)).toEqual(["ada", "bob"]);
  expect(cy).toMatchObject({ _tag: "Ranked", division: "Bronze", place: 1 });
  expect(rankingOf(cy).map(({ name }) => name)).toEqual(["cy"]);
});

test("a new week starts with no League, and ranks only that week's XP", async () => {
  const { lastWeek, newWeekBefore, newWeek } = await runScenario((client) =>
    Effect.gen(function* () {
      yield* playAs(client, "ada");
      yield* playAs(client, "ada");
      yield* playAs(client, "bob");
      const lastWeek = yield* client.leagues.current();
      // The scenario starts on Thursday 15 January 2026: Monday 19 starts a new week.
      yield* TestClock.adjust(Duration.days(4));
      const newWeekBefore = yield* client.leagues.current();
      yield* playAs(client, "bob");
      yield* playAs(client, "ada", 3);
      return { lastWeek, newWeekBefore, newWeek: yield* client.leagues.current() };
    }),
  );

  expect(lastWeek).toMatchObject({ weekEndsAt: Date.UTC(2026, 0, 19) });
  expect(rankingOf(lastWeek).map(({ name, xp }) => ({ name, xp }))).toEqual([
    { name: "ada", xp: 40 },
    { name: "bob", xp: 20 },
  ]);
  expect(newWeekBefore).toMatchObject({ _tag: "NotJoined", weekEndsAt: Date.UTC(2026, 0, 26) });
  expect(rankingOf(newWeek).map(({ name, xp }) => ({ name, xp }))).toEqual([
    { name: "bob", xp: 20 },
    { name: "ada", xp: 14 },
  ]);
});
