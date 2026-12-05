import { PgClient } from "@effect/sql-pg";
import { env } from "cloudflare:workers";
import { Layer, Redacted } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { ApiLive } from "./app.ts";
import { Course } from "./Course.ts";
import { StoresPostgres } from "./database.ts";

// The Cloudflare Worker (ADR 0003). It serves `/api`; Cloudflare serves the
// web app's static files without reaching the Worker.

/**
 * The API with its own Postgres client. A Worker can't share a connection,
 * or a fiber waiting on one, between requests, so each request gets a fresh
 * app and disposes of it: Hyperdrive does the pooling. Its query caching
 * must be off, or a read right after a write misses the write.
 */
const makeApp = () =>
  HttpRouter.toWebHandler(
    ApiLive.pipe(
      Layer.provide([
        Course.layerFlagsAndCapitals,
        StoresPostgres.pipe(
          Layer.provide(PgClient.layer({ url: Redacted.make(env.HYPERDRIVE.connectionString) })),
        ),
      ]),
      Layer.provide(HttpServer.layerServices),
    ),
    { disableLogger: true },
  );

export default {
  async fetch(
    request: Request,
    _env: unknown,
    ctx: { waitUntil(promise: Promise<unknown>): void },
  ) {
    const app = makeApp();
    try {
      return await app.handler(request);
    } finally {
      ctx.waitUntil(app.dispose());
    }
  },
};
