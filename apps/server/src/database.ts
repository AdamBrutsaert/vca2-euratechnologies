import { PgClient } from "@effect/sql-pg";
import { Config } from "effect";

/** The database URL, from `DATABASE_URL`; unset means no database. */
export const databaseUrl = Config.option(Config.Redacted("DATABASE_URL"));

/** A Postgres client for `DATABASE_URL`, which must be set. */
export const PgLive = PgClient.layerConfig({ url: Config.Redacted("DATABASE_URL") });
