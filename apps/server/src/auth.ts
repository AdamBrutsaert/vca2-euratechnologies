import { type BetterAuthOptions, betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { Context, Effect, Layer, Option } from "effect";
import { HttpRouter, type Headers, HttpServerRequest, HttpServerResponse } from "effect/http";
import { Pool } from "pg";
import { AccountNames } from "./AccountNames.ts";
import { CurrentAccount } from "./CurrentLearner.ts";
import { emailSender, passwordResetEmail, type SendEmail } from "./email.ts";

// Accounts with Better Auth, inside the API, on the app's own Postgres
// (ADR 0006). Better Auth serves its own routes under `/api/auth`; the app only
// asks it who a request is signed in as.

/** What the app needs from Better Auth. */
export class Auth extends Context.Service<
  Auth,
  {
    /** Answers a request to `/api/auth/*`: sign up, sign in, sign out, the session… */
    readonly handler: (request: Request) => Promise<Response>;
    /** The ID of the Account the request's cookies are signed in to, if any. */
    readonly accountIdOf: (headers: Headers.Headers) => Effect.Effect<Option.Option<string>>;
    /** The name of each of these Accounts that exists. */
    readonly namesOf: (accountIds: ReadonlyArray<string>) => Effect.Effect<Map<string, string>>;
  }
>()("server/Auth") {
  /** Better Auth on the Postgres at `connectionString`; its pool closes with the layer. */
  static readonly layerPostgres = (options: AuthOptions & { readonly connectionString: string }) =>
    Layer.effect(
      Auth,
      Effect.map(
        Effect.acquireRelease(
          Effect.sync(() => new Pool({ connectionString: options.connectionString })),
          (pool) => Effect.promise(() => pool.end()),
        ),
        (pool) => make(pool, options),
      ),
    );

  /** Better Auth with its Accounts in memory: for local development without a database. */
  static readonly layerMemory = (options: AuthOptions) =>
    Layer.sync(Auth, () =>
      make(memoryAdapter({ user: [], session: [], account: [], verification: [] }), options),
    );
}

export interface AuthOptions {
  /** Signs session cookies; at least 32 random characters in production. */
  readonly secret: string;
  /** Where the Learner opens the app, e.g. "https://curio.example". */
  readonly baseURL: string;
  /** Sends the password reset emails; logs them when absent. */
  readonly sendEmail?: SendEmail | undefined;
  /**
   * Keeps a task (sending an email) running after the response, so a reset
   * answers as fast whether or not the email has an Account. Awaited when absent.
   */
  readonly waitUntil?: ((task: Promise<unknown>) => void) | undefined;
  /**
   * Google's OAuth client, for "Continuer avec Google". Google sign-in is off
   * unless both are set. Google calls back `<baseURL>/api/auth/callback/google`.
   */
  readonly google?: { readonly clientId: string; readonly clientSecret: string } | undefined;
}

const make = (database: BetterAuthOptions["database"], options: AuthOptions) => {
  const sendEmail = options.sendEmail ?? emailSender({});
  const auth = betterAuth({
    database,
    secret: options.secret,
    baseURL: options.baseURL,
    basePath: "/api/auth",
    emailAndPassword: {
      enabled: true,
      // Better Auth answers the same whether or not the email has an Account.
      sendResetPassword: ({ user, url }) => sendEmail(passwordResetEmail(user.email, url)),
    },
    ...(options.waitUntil && { advanced: { backgroundTasks: { handler: options.waitUntil } } }),
    socialProviders:
      options.google?.clientId && options.google.clientSecret ? { google: options.google } : {},
    telemetry: { enabled: false },
  });
  return Auth.of({
    handler: auth.handler,
    accountIdOf: (headers) =>
      Effect.map(
        Effect.promise(() =>
          auth.api.getSession({
            headers: new globalThis.Headers(headers as Record<string, string>),
          }),
        ),
        (session) => Option.fromNullishOr(session?.user.id),
      ),
    namesOf: (accountIds) =>
      accountIds.length === 0
        ? Effect.succeed(new Map())
        : Effect.promise(async () => {
            const { adapter } = await auth.$context;
            const users = await adapter.findMany<{ id: string; name: string }>({
              model: "user",
              where: [{ field: "id", operator: "in", value: [...accountIds] }],
              select: ["id", "name"],
            });
            return new Map(users.map((user) => [user.id, user.name] as const));
          }),
  });
};

/** The current Account, as Better Auth reads it from the request's cookies. */
export const CurrentAccountLive = Layer.effect(
  CurrentAccount,
  Effect.gen(function* () {
    const auth = yield* Auth;
    return CurrentAccount.of({
      accountId: Effect.gen(function* () {
        const request = yield* HttpServerRequest.HttpServerRequest;
        return yield* auth.accountIdOf(request.headers);
      }),
    });
  }),
);

/** Account names, as Better Auth keeps them. */
export const AccountNamesLive = Layer.effect(
  AccountNames,
  Effect.gen(function* () {
    const auth = yield* Auth;
    return AccountNames.of({ namesOf: auth.namesOf });
  }),
);

/** Better Auth's routes, under `/api/auth`. */
export const AuthRoutes = HttpRouter.use((router) =>
  Effect.gen(function* () {
    const auth = yield* Auth;
    yield* router.add("*", "/api/auth/*", (request) =>
      Effect.gen(function* () {
        const web = yield* HttpServerRequest.toWeb(request);
        const response = yield* Effect.promise(() => auth.handler(web));
        return HttpServerResponse.fromWeb(response);
      }).pipe(Effect.orDie),
    );
  }),
);
