import { NodeHttpServer, NodeRuntime } from "@effect/platform-node";
import { Config, Effect, Layer, Option, Redacted } from "effect";
import { HttpRouter } from "effect/http";
import { createServer } from "node:http";
import { ApiLive } from "./app.ts";
import { AccountNamesLive, Auth, AuthRoutes, CurrentAccountLive } from "./auth.ts";
import { Courses } from "./Course.ts";
import { CurrentLearner } from "./CurrentLearner.ts";
import { databaseUrl, StoresLive } from "./database.ts";
import { emailSender } from "./email.ts";

// The Node server, for local development. Production runs `worker.ts` (ADR 0003).
const port = Number(process.env.PORT ?? 3000);

/**
 * Better Auth on `DATABASE_URL`, or with Accounts in memory without it. The
 * Learner opens the app on the web dev server, which proxies `/api` here.
 */
const AuthLive = Layer.unwrap(
  Effect.gen(function* () {
    const url = yield* databaseUrl;
    const options = {
      secret: yield* Config.String("BETTER_AUTH_SECRET").pipe(
        Config.withDefault("local-development-secret-not-for-production"),
      ),
      baseURL: yield* Config.String("BETTER_AUTH_URL").pipe(
        Config.withDefault("http://localhost:5173"),
      ),
      sendEmail: emailSender({
        resendApiKey: process.env.RESEND_API_KEY,
        from: process.env.EMAIL_FROM,
      }),
      google: {
        clientId: yield* Config.String("GOOGLE_CLIENT_ID").pipe(Config.withDefault("")),
        clientSecret: yield* Config.String("GOOGLE_CLIENT_SECRET").pipe(Config.withDefault("")),
      },
    };
    return Option.isSome(url)
      ? Auth.layerPostgres({ ...options, connectionString: Redacted.value(url.value) })
      : Auth.layerMemory(options);
  }),
);

HttpRouter.serve(Layer.merge(ApiLive, AuthRoutes)).pipe(
  Layer.provide(CurrentLearner.layer),
  Layer.provide([Courses.layerLive, StoresLive, CurrentAccountLive, AccountNamesLive]),
  Layer.provide(AuthLive),
  Layer.provide(NodeHttpServer.layer(createServer, { port })),
  Layer.launch,
  NodeRuntime.runMain,
);
