# Accounts use Better Auth inside the Worker, and merge each device's progress into one Learner ID

**Accounts** are optional, and run inside the app rather than at a hosted provider: the Worker (and the Node server in development) serves Better Auth's routes under `/api/auth`, and Better Auth keeps its users, sessions and passwords in tables of the app's own Postgres, created by our migrations. The session lives in a same-origin cookie, so the web app needs no token handling. The rest of the server only asks one service, `CurrentAccount`, who a request is signed in as; tests replace it with a fake and never run Better Auth.

An Account's progress is kept, like an anonymous **Learner**'s, under one Learner ID: on sign-up the Account takes over the device's Learner ID. Signing in on another device that has progress of its own merges it into the Account's, once, keeping the best of both: the higher **Mastery** of each **Concept**, finished **Sessions** added up per day, the sum of their **XP**, every **Achievement** either unlocked and every Lesson either **Completed**, plus any Lesson the merged Mastery completes. The device's rows are copied, not moved, and its Learner ID then belongs to the Account too. The **Tips** a device has seen are not progress: on signing in they are moved to the Account whether the device has progress or not, and they never make a device count as having progress of its own, so a device that only saw Tips stays unlinked. Every Learner ID of an Account is refused to anonymous requests, so the Account's progress is only reachable by signing in. A Session started before signing in keeps counting for the Account once its device is merged.

## Considered Options

- **A hosted provider** (Supabase Auth, Clerk, Auth0): no auth code in the app, but another service and its SDK, users stored away from the progress they own, and JWT verification to wire into the Worker.
- **Hand-written auth**: no dependency, but password hashing, sessions, OAuth and reset emails are easy to get wrong.
- **Copying the device's progress into a new Account-keyed ID on sign-up**: one more copy on every sign-up; taking the device's Learner ID over is a single row.
- **Take-over only** (what we did first): the Account took over the first device's Learner ID and other devices' anonymous progress stayed behind. Dropped because a Learner who played on two devices before signing up lost one of them.

## Consequences

- The Worker builds a Better Auth instance and a `pg` pool per request, like the rest of the app (ADR 0003); Hyperdrive pools the connections.
- The Worker needs a `BETTER_AUTH_SECRET`, uploaded by the deploy workflow; changing it signs everyone out.
- Better Auth's table layout is pasted into our migrations: upgrading Better Auth may need a new migration.
- The merge runs on the first request after signing in, so a read (a `GET`) can write.
- Every store keyed by Learner ID needs its own merge, called where the device is merged (`CurrentLearner`).
