import { PgClient } from "@effect/sql-pg";
import { env } from "cloudflare:workers";
import { Layer, Redacted } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import { ApiLive } from "./app.ts";
import { AccountNamesLive, Auth, AuthRoutes, CurrentAccountLive } from "./auth.ts";
import { Courses } from "./Course.ts";
import { CurrentLearner } from "./CurrentLearner.ts";
import { StoresPostgres } from "./database.ts";
import { emailSender } from "./email.ts";

// The Cloudflare Worker (ADR 0003). It serves `/api`, Better Auth's
// `/api/auth` included (ADR 0006); Cloudflare serves the web app's static
// files without reaching the Worker.

/**
 * The API with its own Postgres clients. A Worker can't share a connection,
 * or a fiber waiting on one, between requests, so each request gets a fresh
 * app and disposes of it: Hyperdrive does the pooling. Its query caching
 * must be off, or a read right after a write misses the write.
 */
const makeApp = (origin: string, waitUntil: (task: Promise<unknown>) => void) =>
  HttpRouter.toWebHandler(
    Layer.merge(ApiLive, AuthRoutes).pipe(
      Layer.provide(CurrentLearner.layer),
      Layer.provide([
        Courses.layerLive,
        StoresPostgres.pipe(
          Layer.provide(PgClient.layer({ url: Redacted.make(env.HYPERDRIVE.connectionString) })),
        ),
        CurrentAccountLive,
        AccountNamesLive,
      ]),
      Layer.provide([
        Auth.layerPostgres({
          connectionString: env.HYPERDRIVE.connectionString,
          secret: env.BETTER_AUTH_SECRET,
          baseURL: origin,
          sendEmail: emailSender({ resendApiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM }),
          waitUntil,
          google: {
            clientId: env.GOOGLE_CLIENT_ID ?? "",
            clientSecret: env.GOOGLE_CLIENT_SECRET ?? "",
          },
        }),
        HttpServer.layerServices,
      ]),
    ),
  );

export default {
  async fetch(
    request: Request,
    _env: unknown,
    ctx: { waitUntil(promise: Promise<unknown>): void },
  ) {
    const app = makeApp(new URL(request.url).origin, (task) => ctx.waitUntil(task));
    try {
      return await app.handler(request);
    } finally {
      ctx.waitUntil(app.dispose());
    }
  },
};
