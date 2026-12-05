import type { LeagueStatus } from "@vca2/contracts";
import { Duration, Effect } from "effect";
import { TestClock } from "effect/testing";
import { expect, test } from "vite-plus/test";
import { type Client, choose, playSession, runScenario, signInAs, type Turn } from "./harness.ts";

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
    return yield* playSession(client, `${accountId}-phone`, (exercise) =>
      choose(exercise, ++answers !== wrongAt),
    );
  });

/** The League part of the summary of the Session just played. */
const leagueOfSummary = (turns: ReadonlyArray<Turn>) => {
  const last = turns[turns.length - 1]!.answered.next;
  if (last._tag !== "Finished") throw new Error("The Session did not finish");
  return last.summary.league;
};

test("an anonymous Learner's summary has no League", async () => {
  const turns = await runScenario((client) => playSession(client, "phone"));

  expect(leagueOfSummary(turns)).toBeNull();
});

test("the summary gives the League place and zone before and after the Session, with no place before on the Session that joins the week", async () => {
  const { joined, climbed } = await runScenario((client) =>
    Effect.gen(function* () {
      const joined = leagueOfSummary(yield* playAs(client, "ada"));
      yield* playAs(client, "bob");
      yield* playAs(client, "cy", 3);
      // cy is last, out of the top third, the promotion zone.
      const climbed = leagueOfSummary(yield* playAs(client, "cy"));
      return { joined, climbed };
    }),
  );

  expect(joined).toEqual({
    division: "Bronze",
    before: null,
    // Alone in the League: a third of one promotes nobody.
    after: { place: 1, zone: "stay" },
  });
  expect(climbed).toEqual({
    division: "Bronze",
    before: { place: 3, zone: "stay" },
    after: { place: 1, zone: "promotion" },
  });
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

/** Moves the `TestClock` to the same time of day, `weeks` weeks later. */
const weeksLater = (weeks: number) => TestClock.adjust(Duration.weeks(weeks));

/** The signed-in status of each Account, by name. */
const statusesOf = (client: Client, accountIds: ReadonlyArray<string>) =>
  Effect.gen(function* () {
    const statuses: Record<string, LeagueStatus> = {};
    for (const accountId of accountIds) {
      yield* signInAs(accountId);
      statuses[accountId] = yield* client.leagues.current();
    }
    return statuses;
  });

test("at the week's end the top of each League moves up a Division and the bottom down, never below Bronze, and next week's Leagues use the new Divisions", async () => {
  const { secondWeek, secondWeekLeagues, thirdWeek } = await runScenario((client) =>
    Effect.gen(function* () {
      // Week 1, in Bronze: 9 Accounts, so the top 3 go up and nobody goes down.
      for (const accountId of ["ada", "bob", "cy"]) yield* playAs(client, accountId);
      for (const accountId of ["ada", "bob", "cy", "dan", "eve", "fay", "gus", "hal", "ivy"]) {
        yield* playAs(client, accountId);
      }
      yield* weeksLater(1);
      const secondWeek = yield* statusesOf(client, ["ada", "bob", "cy", "ivy"]);
      // Week 2: ada, bob and cy share a Silver League; the top one goes up, the bottom one down.
      yield* playAs(client, "ada", 3);
      yield* playAs(client, "bob");
      yield* playAs(client, "cy");
      yield* playAs(client, "cy");
      yield* playAs(client, "ivy");
      const secondWeekLeagues = yield* statusesOf(client, ["ada", "ivy"]);
      yield* weeksLater(1);
      return {
        secondWeek,
        secondWeekLeagues,
        thirdWeek: yield* statusesOf(client, ["ada", "bob", "cy", "ivy"]),
      };
    }),
  );

  expect(secondWeek).toMatchObject({
    ada: { _tag: "NotJoined", division: "Silver" },
    bob: { _tag: "NotJoined", division: "Silver" },
    cy: { _tag: "NotJoined", division: "Silver" },
    ivy: { _tag: "NotJoined", division: "Bronze" },
  });
  expect(secondWeekLeagues.ada).toMatchObject({ _tag: "Ranked", division: "Silver" });
  // cy played twice, ada got one answer wrong.
  expect(rankingOf(secondWeekLeagues.ada!).map(({ name, zone }) => ({ name, zone }))).toEqual([
    { name: "cy", zone: "promotion" },
    { name: "bob", zone: "stay" },
    { name: "ada", zone: "demotion" },
  ]);
  expect(rankingOf(secondWeekLeagues.ivy!).map(({ name }) => name)).toEqual(["ivy"]);
  expect(thirdWeek).toMatchObject({
    ada: { _tag: "NotJoined", division: "Bronze" },
    bob: { _tag: "NotJoined", division: "Silver" },
    cy: { _tag: "NotJoined", division: "Gold" },
    // Alone in its League, nobody moves.
    ivy: { _tag: "NotJoined", division: "Bronze" },
  });
});

test("the League page tells how last week's League ended, once", async () => {
  const { ada, adaAgain, bob } = await runScenario((client) =>
    Effect.gen(function* () {
      // 3 Accounts in Bronze: the top one goes up, nobody goes down.
      yield* playAs(client, "ada");
      for (const accountId of ["ada", "bob", "cy"]) yield* playAs(client, accountId);
      yield* weeksLater(1);
      const { ada, bob } = yield* statusesOf(client, ["ada", "bob"]);
      yield* playAs(client, "ada");
      return { ada, bob, adaAgain: (yield* statusesOf(client, ["ada"])).ada! };
    }),
  );

  expect(ada).toMatchObject({
    _tag: "NotJoined",
    lastWeek: { place: 1, outcome: "promoted", from: "Bronze", to: "Silver" },
  });
  expect(bob).toMatchObject({
    _tag: "NotJoined",
    lastWeek: { place: 2, outcome: "stayed", from: "Bronze", to: "Bronze" },
  });
  expect(adaAgain).toMatchObject({ _tag: "Ranked", division: "Silver" });
  expect(adaAgain).not.toHaveProperty("lastWeek");
});
