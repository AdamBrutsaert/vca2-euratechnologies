import { NodeRuntime } from "@effect/platform-node";
import { Effect } from "effect";
import { PgLive } from "./database.ts";
import { migrate } from "./migrations.ts";

// Runs the pending migrations against DATABASE_URL: `vp run migrate`.
migrate.pipe(
  Effect.tap((ran) =>
    Effect.log(
      ran.length === 0
        ? "No pending migrations"
        : `Ran ${ran.map(([id, name]) => `${id}_${name}`).join(", ")}`,
    ),
  ),
  Effect.provide(PgLive),
  NodeRuntime.runMain,
);
