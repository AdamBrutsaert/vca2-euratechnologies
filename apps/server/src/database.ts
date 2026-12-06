import { PgClient } from "@effect/sql-pg";
import { AchievementStore } from "./AchievementStore.ts";
import { Config, Effect, Layer, Option } from "effect";
import { AccountStore } from "./AccountStore.ts";
import { BestRumbleStore } from "./BestRumbleStore.ts";
import { LessonCompletedStore } from "./LessonCompletedStore.ts";
import { LeagueStore } from "./LeagueStore.ts";
import { ProgressStore } from "./ProgressStore.ts";
import { SessionStore } from "./SessionStore.ts";
import { TipStore } from "./TipStore.ts";
import { XpStore } from "./XpStore.ts";

/** The database URL, from `DATABASE_URL`; unset means no database. */
export const databaseUrl = Config.option(Config.Redacted("DATABASE_URL"));

/** A Postgres client for `DATABASE_URL`, which must be set. */
export const PgLive = PgClient.layerConfig({ url: Config.Redacted("DATABASE_URL") });

/** The Progress, Session, XP, Account, Achievement, League, Lesson Completed, Tip and best Rumble stores in a migrated Postgres database. */
export const StoresPostgres = Layer.mergeAll(
  ProgressStore.layerPostgres,
  SessionStore.layerPostgres,
  XpStore.layerPostgres,
  AccountStore.layerPostgres,
  AchievementStore.layerPostgres,
  LeagueStore.layerPostgres,
  LessonCompletedStore.layerPostgres,
  TipStore.layerPostgres,
  BestRumbleStore.layerPostgres,
);

/** The Progress, Session, XP, Account, Achievement, League, Lesson Completed, Tip and best Rumble stores in memory: lost when the process stops. */
export const StoresMemory = Layer.mergeAll(
  ProgressStore.layerMemory(),
  SessionStore.layerMemory,
  XpStore.layerMemory,
  AccountStore.layerMemory,
  AchievementStore.layerMemory,
  LeagueStore.layerMemory,
  LessonCompletedStore.layerMemory(),
  TipStore.layerMemory,
  BestRumbleStore.layerMemory,
);

/** Postgres when `DATABASE_URL` is set (run `vp run migrate` first), memory otherwise. */
export const StoresLive = Layer.unwrap(
  Effect.map(databaseUrl, (url) =>
    Option.isSome(url)
      ? StoresPostgres.pipe(Layer.provide(PgLive))
      : StoresMemory.pipe(
          Layer.tap(() =>
            Effect.logWarning("DATABASE_URL is not set: progress is kept in memory only"),
          ),
        ),
  ),
);
