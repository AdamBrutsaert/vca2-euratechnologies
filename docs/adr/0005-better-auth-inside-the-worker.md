# Accounts use Better Auth inside the Worker, on the same Postgres

**Accounts** are optional, and run inside the app rather than at a hosted provider: the Worker (and the Node server in development) serves Better Auth's routes under `/api/auth`, and Better Auth keeps its users, sessions and passwords in tables of the app's own Postgres, created by our migrations. The session lives in a same-origin cookie, so the web app needs no token handling. The rest of the server only asks one service, `CurrentAccount`, who a request is signed in as; tests replace it with a fake and never run Better Auth.

An Account's progress is kept, like an anonymous **Learner**'s, under a Learner ID: on sign-up the Account takes over the device's Learner ID. From then on that ID is refused to anonymous requests, so the Account's progress is only reachable by signing in.

## Considered Options

- **A hosted provider** (Supabase Auth, Clerk, Auth0): no auth code in the app, but another service and its SDK, users stored away from the progress they own, and JWT verification to wire into the Worker.
- **Hand-written auth**: no dependency, but password hashing, sessions, OAuth and reset emails are easy to get wrong.
- **Copying the device's progress into a new Account-keyed ID on sign-up**: one more copy on every sign-up; taking the device's Learner ID over is a single row.

## Consequences

- The Worker builds a Better Auth instance and a `pg` pool per request, like the rest of the app (ADR 0003); Hyperdrive pools the connections.
- The Worker needs a `BETTER_AUTH_SECRET`, uploaded by the deploy workflow; changing it signs everyone out.
- Better Auth's table layout is pasted into our migrations: upgrading Better Auth may need a new migration.
