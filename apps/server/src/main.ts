import { NodeHttpServer, NodeRuntime } from "@effect/platform-node";
import { Effect, Layer, Option } from "effect";
import { HttpRouter } from "effect/http";
import { createServer } from "node:http";
import { ApiLive } from "./app.ts";
import { Course } from "./Course.ts";
import { databaseUrl, PgLive } from "./database.ts";
import { ProgressStore } from "./ProgressStore.ts";

const port = Number(process.env.PORT ?? 3000);

/** Postgres when DATABASE_URL is set (run `vp run migrate` first), in memory otherwise. */
const ProgressStoreLive = Layer.unwrap(
  Effect.map(databaseUrl, (url) =>
    Option.isSome(url)
      ? ProgressStore.layerPostgres.pipe(Layer.provide(PgLive))
      : ProgressStore.layerMemory().pipe(
          Layer.tap(() =>
            Effect.logWarning("DATABASE_URL is not set: progress is kept in memory only"),
          ),
        ),
  ),
);

HttpRouter.serve(ApiLive).pipe(
  Layer.provide([Course.layerFlagsAndCapitals, ProgressStoreLive]),
  Layer.provide(NodeHttpServer.layer(createServer, { port })),
  Layer.launch,
  NodeRuntime.runMain,
);
