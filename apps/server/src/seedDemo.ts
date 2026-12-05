import { NodeRuntime } from "@effect/platform-node";
import { tipIds } from "@vca2/contracts";
import { factKinds } from "@vca2/course";
import { hashPassword } from "better-auth/crypto";
import { Array as Arr, Clock, Duration, Effect } from "effect";
import { SqlClient } from "effect/sql";
import { achievements } from "./Achievements.ts";
import { type Course, type CourseLesson, countriesOfTheWorldInCatalogue } from "./Course.ts";
import { dayBefore, today } from "./DailyGoal.ts";
import { PgLive } from "./database.ts";
import { type Week, weekOf, zonesOf } from "./League.ts";
import { migrate } from "./migrations.ts";
import { timeZoneOf } from "./timeZone.ts";
import { Tuning, type TuningShape } from "./Tuning.ts";

/**
 * Dev only, for the live demo: `vp run seed-demo`. Replaces the demo state in
 * the DATABASE_URL database so that one Session, played in the near-Completed
 * Lesson, sets off every beat: the Daily goal met, the Streak going to 7
 * (`streak-7`), the Lesson Completed (`lesson-mastered`) and the next one
 * opened, and the demo Account moving into its League's promotion zone. Then
 * prints how to open the app signed in. Writes the same tables the server
 * uses; the app itself has no demo code path. Its numbers come from `Tuning`.
 *
 * Days are counted in DEMO_TIME_ZONE (default: this machine's time zone),
 * which must be the demo browser's for the Streak and Daily goal to be right.
 */

const learnerId = process.env.DEMO_LEARNER_ID ?? "demo-learner";
const timeZoneName = process.env.DEMO_TIME_ZONE ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
const email = process.env.DEMO_EMAIL ?? "demo@curio.test";
const password = process.env.DEMO_PASSWORD ?? "demo-curio";
const accountId = "demo-account";
const accountName = "Camille";

/** The Streak before the demo Session: the Session makes it 7. */
const streakDays = 6;
/** An older Streak, broken a week ago: what `streak-30` was unlocked for. */
const oldStreakDays = 30;
/** XP earned by each seeded past Session. */
const xpPerPastSession = 14;

const rivalNames = [
  "Léa",
  "Hugo",
  "Inès",
  "Nathan",
  "Chloé",
  "Lucas",
  "Manon",
  "Jules",
  "Sarah",
  "Louis",
  "Emma",
  "Gabriel",
  "Zoé",
  "Arthur",
  "Jade",
  "Raphaël",
  "Lina",
  "Tom",
  "Alice",
  "Noah",
  "Rose",
  "Adam",
  "Anna",
  "Paul",
  "Mila",
  "Sacha",
  "Eva",
  "Théo",
  "Lou",
  "Nina",
];

const ago = (now: number, duration: Duration.Input) => now - Duration.toMillis(duration);

/**
 * The Lesson to Complete on stage: one without Prerequisites, so it is open
 * and no other Lesson has to be Mastered first, that is the only Prerequisite
 * of another. Fewest Lessons opened, then fewest Concepts.
 */
const nearCompletedLesson = (lessons: ReadonlyArray<CourseLesson>) => {
  const opened = (lesson: CourseLesson) =>
    lessons.filter(
      ({ prerequisites }) => prerequisites.length === 1 && prerequisites[0] === lesson.id,
    );
  const [lesson] = lessons
    .filter((lesson) => lesson.prerequisites.length === 0 && opened(lesson).length > 0)
    .toSorted(
      (a, b) => opened(a).length - opened(b).length || a.conceptIds.length - b.conceptIds.length,
    );
  return lesson === undefined ? undefined : { lesson, opened: opened(lesson) };
};

// --- Lessons -------------------------------------------------------------------
/**
 * The near-Completed Lesson, and another open Lesson whose countries show the
 * Knowledge map's other shades.
 */
const demoLessons = (course: Course) =>
  Effect.gen(function* () {
    const picked = nearCompletedLesson(course.lessons);
    if (picked === undefined)
      return yield* Effect.die(new Error("No open Lesson is the only Prerequisite of another"));
    const mapShowcaseLesson = course.lessons.find(
      ({ id, prerequisites }) => id !== picked.lesson.id && prerequisites.length === 0,
    );
    if (mapShowcaseLesson === undefined)
      return yield* Effect.die(new Error("The Course has one open Lesson"));
    return { picked, mapShowcaseLesson };
  });

// --- Mastery -------------------------------------------------------------------
// A type, not an interface, so the rows fit `insertAll`.
type MasteryRow = {
  readonly learner_id: string;
  readonly concept_id: string;
  readonly mastery: number;
  readonly last_answered_at: Date;
  readonly last_wrong_at: Date | null;
};

/**
 * The near-Completed Lesson every Concept Mastered but its last, and the map
 * showcase Lesson's first countries in every shade. Also names the near-Mastered
 * Concept.
 */
const masteryRows = (
  course: Course,
  lesson: CourseLesson,
  mapShowcaseLesson: CourseLesson,
  masteryThreshold: number,
  now: number,
) =>
  Effect.gen(function* () {
    const mastery: Array<MasteryRow> = [];
    const answered = (conceptId: string, value: number, at: number, wrongAt?: number) =>
      mastery.push({
        learner_id: learnerId,
        concept_id: conceptId,
        mastery: value,
        last_answered_at: new Date(at),
        last_wrong_at: wrongAt === undefined ? null : new Date(wrongAt),
      });

    // The near-Completed Lesson: every Concept Mastered but its last, one right
    // answer from Mastered. Being the Lesson's only Concept In progress, with
    // none Unseen, the Session builder practices it in every Session there.
    const nearlyMastered = lesson.conceptIds.at(-1)!;
    for (const [i, conceptId] of lesson.conceptIds.entries()) {
      if (conceptId === nearlyMastered)
        answered(conceptId, masteryThreshold - 1, ago(now, Duration.days(1)));
      else answered(conceptId, masteryThreshold, ago(now, Duration.days(2 + (i % streakDays))));
    }

    // The map showcase Lesson's first countries, for the Knowledge map: gold
    // (every Fact Mastered), deeper shades (one Fact fewer each, down to 1),
    // then warm ones (In progress, none Mastered). The rest stay Unseen, grey
    // like Locked Lessons.
    const countries = Object.values(Arr.groupBy(mapShowcaseLesson.conceptIds, course.subject));
    const masteredFacts = [...Arr.makeBy(factKinds.length, (i) => factKinds.length - i), 0, 0];
    if (countries.length <= masteredFacts.length)
      return yield* Effect.die(
        new Error(`Lesson ${mapShowcaseLesson.id} has too few countries for the demo`),
      );
    for (const [i, count] of masteredFacts.entries()) {
      for (const [j, conceptId] of countries[i]!.entries()) {
        if (j < count) answered(conceptId, masteryThreshold, ago(now, Duration.days(3 + i)));
        else if (count === 0 || j < count + 2)
          answered(
            conceptId,
            1 + (j % 3),
            ago(now, Duration.days(1 + (j % 2))),
            ago(now, Duration.days(2)),
          );
      }
    }
    return { mastery, nearlyMastered };
  });

// --- Daily goal and Streak -------------------------------------------------------
/**
 * The goal met on each of the past `streakDays` local days and today one
 * Session short; before them a day missed, and an older 30-day Streak.
 */
const finishedSessions = (todayDate: string, dailyGoal: number) =>
  [
    ...Arr.makeBy(oldStreakDays, (i) => ({
      local_date: dayBefore(todayDate, streakDays + 1 + oldStreakDays - i),
      count: dailyGoal,
    })),
    ...Arr.makeBy(streakDays, (i) => ({
      local_date: dayBefore(todayDate, streakDays - i),
      count: dailyGoal + (i % 3 === 0 ? 1 : 0),
    })),
    ...(dailyGoal > 1 ? [{ local_date: todayDate, count: dailyGoal - 1 }] : []),
  ].map((row) => ({ learner_id: learnerId, ...row }));

// --- XP ----------------------------------------------------------------------------
/**
 * One earning per Session finished, that many days ago (today's within the
 * hour, but not before the League week started), and the XP of this week.
 */
const xpEarned = (
  finished: ReadonlyArray<{ readonly local_date: string; readonly count: number }>,
  todayDate: string,
  now: number,
) => {
  const week = weekOf(now);
  const dayLength = Duration.toMillis(Duration.days(1));
  const xp = finished.flatMap(({ local_date, count }) => {
    const daysAgo = Math.round((Date.parse(todayDate) - Date.parse(local_date)) / dayLength);
    const at = daysAgo === 0 ? ago(now, Duration.hours(1)) : now - daysAgo * dayLength;
    return Arr.makeBy(count, (i) => ({
      learner_id: learnerId,
      amount: xpPerPastSession + (i % 2) * 4,
      earned_at: new Date(daysAgo === 0 ? Math.max(week.start, at - i * 60_000) : at - i * 60_000),
    }));
  });
  const xpThisWeek = xp
    .filter(({ earned_at }) => earned_at.getTime() >= week.start)
    .reduce((sum, { amount }) => sum + amount, 0);
  return { week, xp, xpThisWeek };
};

// --- League ------------------------------------------------------------------------
/**
 * The week's Bronze League, full, the demo Account first in join order (so
 * it ranks above anyone it ties), just below the promotion zone by less
 * than the XP for finishing a Session.
 */
const league = (tuning: TuningShape, xpThisWeek: number) =>
  Effect.gen(function* () {
    const { leagueSize, xpSessionFinished } = tuning;
    const division = "Bronze" as const;
    const { promoted } = zonesOf(leagueSize, division, tuning);
    if (promoted === 0 || leagueSize <= promoted)
      return yield* Effect.die(new Error("A Bronze League has no promotion zone to move into"));
    const gap = Math.max(1, Math.ceil(xpSessionFinished / 2));
    const rivals = Arr.makeBy(leagueSize - 1, (i) => {
      const place = i < promoted ? i + 1 : i + 2;
      const weekXp =
        place <= promoted
          ? xpThisWeek + gap + (promoted - place) * 9
          : Math.max(0, xpThisWeek - 1 - (place - promoted - 2) * 4);
      const id = `demo-rival-${String(i + 1).padStart(2, "0")}`;
      return { id, name: rivalNames[i % rivalNames.length]!, weekXp };
    });
    return { division, promoted, gap, rivals };
  });

// --- Achievements and Tips -----------------------------------------------------------
/**
 * Every Achievement unlocked but the two the demo Session unlocks; every
 * Tip seen, so Lolo doesn't interrupt the demo.
 */
const achievementsAndTips = (now: number) => ({
  unlocked: achievements
    .filter(({ achievementId }) => !["streak-7", "lesson-mastered"].includes(achievementId))
    .map(({ achievementId }, i) => ({
      learner_id: learnerId,
      achievement_id: achievementId,
      unlocked_at: new Date(ago(now, Duration.days(streakDays + 2 + i))),
    })),
  tipsSeen: tipIds.map((tip_id) => ({ learner_id: learnerId, tip_id })),
});

// --- Accounts and writing ---------------------------------------------------------------
interface DemoState {
  readonly now: number;
  readonly credential: string;
  readonly mastery: ReadonlyArray<MasteryRow>;
  readonly finished: ReadonlyArray<Record<string, unknown>>;
  readonly xp: ReadonlyArray<Record<string, unknown>>;
  readonly unlocked: ReadonlyArray<Record<string, unknown>>;
  readonly tipsSeen: ReadonlyArray<Record<string, unknown>>;
  readonly week: Week;
  readonly division: string;
  readonly rivals: ReadonlyArray<{
    readonly id: string;
    readonly name: string;
    readonly weekXp: number;
  }>;
}

/** Replaces the demo Learner's and every seeded Account's state with `state`, in one transaction. */
const writeDemo = (state: DemoState) =>
  Effect.gen(function* () {
    const sql = yield* SqlClient.SqlClient;
    const { now, credential, mastery, finished, xp, unlocked, tipsSeen, week, division, rivals } =
      state;
    const accountIds = [accountId, ...rivals.map(({ id }) => id)];
    const learnerIds = [learnerId, ...rivals.map(({ id }) => id)];
    // Halfway through the week so far.
    const rivalXpAt = new Date(week.start + Math.floor((now - week.start) / 2));

    yield* sql.withTransaction(
      Effect.gen(function* () {
        // Clear the demo state: the demo Learner's and every seeded Account's.
        for (const table of [
          "mastery",
          "finished_sessions",
          "xp_earned",
          "achievement_unlocked",
          "lesson_completed",
          "tip_seen",
        ])
          yield* sql`DELETE FROM ${sql(table)} WHERE learner_id IN ${sql.in(learnerIds)}`;
        yield* sql`DELETE FROM live_session WHERE state->>'learnerId' = ${learnerId}`;
        const left = yield* sql<{ readonly league_id: string }>`
          DELETE FROM league_member WHERE account_id IN ${sql.in(accountIds)} RETURNING league_id
        `;
        if (left.length > 0)
          yield* sql`
            DELETE FROM league l
            WHERE l.id IN ${sql.in(left.map(({ league_id }) => league_id))}
              AND NOT EXISTS (SELECT 1 FROM league_member m WHERE m.league_id = l.id)
          `;
        yield* sql`DELETE FROM league_result WHERE account_id IN ${sql.in(accountIds)}`;
        yield* sql`
          DELETE FROM account_learner
          WHERE account_id IN ${sql.in(accountIds)} OR learner_id = ${learnerId}
        `;

        // The Accounts. The demo one signs in with an e-mail and a password;
        // its Better Auth sessions are kept, so a signed-in browser stays so.
        yield* sql`
          INSERT INTO "user" ${sql.insert([
            { id: accountId, name: accountName, email, emailVerified: true },
            ...rivals.map(({ id, name }) => ({
              id,
              name,
              email: `${id}@curio.test`,
              emailVerified: true,
            })),
          ])}
          ON CONFLICT ("id") DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email
        `;
        yield* sql`DELETE FROM "account" WHERE "userId" = ${accountId}`;
        yield* sql`
          INSERT INTO "account" ${sql.insert({
            id: `${accountId}-credential`,
            accountId,
            providerId: "credential",
            userId: accountId,
            password: credential,
            updatedAt: new Date(now),
          })}
        `;
        yield* sql`
          INSERT INTO account_learner ${sql.insert({
            learner_id: learnerId,
            account_id: accountId,
            owns_progress: true,
          })}
        `;

        // Progress.
        const insertAll = (table: string, rows: ReadonlyArray<Record<string, unknown>>) =>
          Arr.isReadonlyArrayNonEmpty(rows)
            ? sql`INSERT INTO ${sql(table)} ${sql.insert(rows)}`
            : Effect.void;
        yield* insertAll("mastery", mastery);
        yield* insertAll("finished_sessions", finished);
        yield* insertAll("achievement_unlocked", unlocked);
        yield* insertAll("tip_seen", tipsSeen);
        const rivalXp = rivals
          .filter(({ weekXp }) => weekXp > 0)
          .map(({ id, weekXp }) => ({ learner_id: id, amount: weekXp, earned_at: rivalXpAt }));
        yield* insertAll("xp_earned", [...xp, ...rivalXp]);

        // The League.
        const [created] = yield* sql<{ readonly id: string }>`
          INSERT INTO league (week, division) VALUES (${week.key}, ${division}) RETURNING id
        `;
        yield* sql`
          INSERT INTO league_member ${sql.insert([
            {
              league_id: created!.id,
              account_id: accountId,
              learner_id: learnerId,
              week: week.key,
            },
            ...rivals.map(({ id }) => ({
              league_id: created!.id,
              account_id: id,
              learner_id: id,
              week: week.key,
            })),
          ])}
        `;
      }),
    );
  });

const seed = Effect.gen(function* () {
  const course = countriesOfTheWorldInCatalogue;
  const tuning = yield* Tuning;
  const { dailyGoal, masteryThreshold } = tuning;
  const now = yield* Clock.currentTimeMillis;
  const todayDate = yield* today(timeZoneOf(timeZoneName));

  const { picked, mapShowcaseLesson } = yield* demoLessons(course);
  const { lesson } = picked;
  const { mastery, nearlyMastered } = yield* masteryRows(
    course,
    lesson,
    mapShowcaseLesson,
    masteryThreshold,
    now,
  );
  const finished = finishedSessions(todayDate, dailyGoal);
  const { week, xp, xpThisWeek } = xpEarned(finished, todayDate, now);
  const { division, promoted, gap, rivals } = yield* league(tuning, xpThisWeek);
  const { unlocked, tipsSeen } = achievementsAndTips(now);
  const credential = yield* Effect.promise(() => hashPassword(password));

  yield* writeDemo({
    now,
    credential,
    mastery,
    finished,
    xp,
    unlocked,
    tipsSeen,
    week,
    division,
    rivals,
  });

  const lines = [
    `Demo seeded for ${learnerId} (days in ${timeZoneName}):`,
    `  Streak ${streakDays}, ${dailyGoal - 1}/${dailyGoal} Sessions today`,
    `  Play a Session in « ${lesson.title} »: ${course.name(nearlyMastered)} is one right answer from Mastered;`,
    `  it Completes the Lesson and opens « ${picked.opened.map(({ title }) => title).join(" », « ")} »`,
    `  League ${division}: ${xpThisWeek} XP this week, place ${promoted + 1}, ${gap} XP behind place ${promoted}`,
    "To open the app signed in as the demo Account:",
    `  1. In the browser console of the web app, run: localStorage.setItem("vca2.learnerId", "${learnerId}")`,
    `  2. Reload, then sign in with ${email} / ${password}`,
  ];
  yield* Effect.sync(() => console.log(lines.join("\n")));
});

migrate.pipe(Effect.andThen(seed), Effect.provide(PgLive), NodeRuntime.runMain);
