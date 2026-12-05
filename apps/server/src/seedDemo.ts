import { NodeRuntime } from "@effect/platform-node";
import { Array as Arr, Clock, DateTime, Duration, Effect } from "effect";
import { SqlClient } from "effect/sql";
import { Course } from "./Course.ts";
import { today } from "./DailyGoal.ts";
import { PgLive } from "./database.ts";
import { migrate } from "./migrations.ts";
import { timeZoneOf } from "./timeZone.ts";
import { Tuning } from "./Tuning.ts";

/**
 * Dev only, for the live demo: `vp run seed-demo`. Replaces the demo Learner's
 * progress in the DATABASE_URL database with a 12-day Streak, some Mastered
 * Concepts and In progress ones with recent mistakes, then prints how to open
 * the app as that Learner. Writes the same tables the server uses; the app
 * itself has no demo code path.
 *
 * Days are counted in DEMO_TIME_ZONE (default: this machine's time zone), which
 * must be the demo browser's for the Streak to show 12.
 */

const learnerId = process.env.DEMO_LEARNER_ID ?? "demo-learner";
const timeZoneName = process.env.DEMO_TIME_ZONE ?? Intl.DateTimeFormat().resolvedOptions().timeZone;

const streakDays = 12;
const masteredCountries = 4;

const ago = (now: number, duration: Duration.Input) => new Date(now - Duration.toMillis(duration));

const seed = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const course = yield* Course;
  const { dailyGoal, masteryThreshold } = yield* Tuning;
  const now = yield* Clock.currentTimeMillis;
  const todayDate = yield* today(timeZoneOf(timeZoneName));

  // The Course's Concepts grouped by country, in Course order: whatever
  // content is present, the demo uses the first countries a Learner meets.
  const countries = Arr.groupBy(
    course.lessons.flatMap((lesson) => lesson.conceptIds),
    course.subject,
  );
  const byCountry = Object.values(countries);
  if (byCountry.length < masteredCountries + 4)
    return yield* Effect.die(new Error("The Course has too few countries for the demo"));

  // Mastered: every Fact of the first countries, answered over the past days,
  // so Reviews come back oldest first.
  const mastered = byCountry.slice(0, masteredCountries).flatMap((conceptIds, i) =>
    conceptIds.map((conceptId) => ({
      conceptId,
      mastery: masteryThreshold,
      lastAnsweredAt: ago(now, Duration.days(streakDays - i * 2)),
      lastWrongAt: null as Date | null,
    })),
  );

  // In progress: the first two Facts (flag and capital) of the next four
  // countries. Fresh mistakes at mid Mastery lead a Weak spots Session; low
  // Mastery never answered wrong follows; mistakes older than the recency
  // window rank last.
  const [a, b, c, d] = byCountry.slice(masteredCountries, masteredCountries + 4).map((ids) => ({
    first: ids[0]!,
    second: ids[1]!,
  }));
  const wrongAt = (duration: Duration.Input, mastery: number, conceptId: string) => ({
    conceptId,
    mastery,
    lastAnsweredAt: ago(now, duration),
    lastWrongAt: ago(now, duration),
  });
  const neverWrong = (duration: Duration.Input, mastery: number, conceptId: string) => ({
    conceptId,
    mastery,
    lastAnsweredAt: ago(now, duration),
    lastWrongAt: null as Date | null,
  });
  const inProgress = Arr.make(
    wrongAt(Duration.minutes(30), 2, a!.first),
    wrongAt(Duration.hours(1), 3, b!.first),
    wrongAt(Duration.hours(3), 3, c!.second),
    neverWrong(Duration.days(1), 1, a!.second),
    neverWrong(Duration.days(1), 1, b!.second),
    { ...wrongAt(Duration.days(9), 4, c!.first), lastAnsweredAt: ago(now, Duration.days(2)) },
    neverWrong(Duration.days(1), 4, d!.first),
    { ...wrongAt(Duration.days(10), 3, d!.second), lastAnsweredAt: ago(now, Duration.days(3)) },
  );

  // The Daily goal met on each of the past local days, today left to play.
  const finished = Arr.makeBy(streakDays, (i) => ({
    learner_id: learnerId,
    local_date: DateTime.formatIsoDateUtc(
      DateTime.subtract(DateTime.makeUnsafe(todayDate), { days: streakDays - i }),
    ),
    count: dailyGoal + (i % 3 === 0 ? 1 : 0),
  }));

  yield* sql.withTransaction(
    Effect.gen(function* () {
      yield* sql`DELETE FROM mastery WHERE learner_id = ${learnerId}`;
      yield* sql`DELETE FROM finished_sessions WHERE learner_id = ${learnerId}`;
      yield* sql`INSERT INTO mastery ${sql.insert(
        Arr.map(Arr.appendAll(inProgress, mastered), (row) => ({
          learner_id: learnerId,
          concept_id: row.conceptId,
          mastery: row.mastery,
          last_answered_at: row.lastAnsweredAt,
          last_wrong_at: row.lastWrongAt,
        })),
      )}`;
      yield* sql`INSERT INTO finished_sessions ${sql.insert(finished)}`;
    }),
  );

  const lines = [
    `Demo Learner seeded: ${learnerId}`,
    `  Streak ${streakDays} (days in ${timeZoneName}), ${mastered.length} Mastered, ${inProgress.length} In progress`,
    "To open the app as this Learner, run in the browser console of the web app, then reload:",
    `  localStorage.setItem("vca2.learnerId", "${learnerId}")`,
  ];
  yield* Effect.sync(() => console.log(lines.join("\n")));
});

migrate.pipe(
  Effect.andThen(seed),
  Effect.provide([PgLive, Course.layerFlagsAndCapitals]),
  NodeRuntime.runMain,
);
