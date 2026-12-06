# Server

Builds and runs Sessions over the API in `@vca2/contracts`. It has two entries serving the same API: a Node server for local development (`src/main.ts`) and a Cloudflare Worker for production (`src/worker.ts`, ADR 0003).

```sh
vp run dev     # watch mode, port 3000 (or PORT)
vp run start
```

## Stores

The server keeps its data in stores:

- the Progress store: Learner progress (Mastery and finished Sessions);
- the Session store: the Sessions in play;
- the XP store: every XP earned, with when;
- the Achievement store: the Achievements each Learner unlocked;
- the Account store: which Learner IDs belong to which Account;
- the League store: the week's Leagues, their members and last week's results;
- the Lesson Completed store: the Lessons each Learner has Completed, with when;
- the best Rumble store: each Learner's best Rumble in each Course.

Without `DATABASE_URL` they are kept in memory, and lost on restart (the server logs a warning); Accounts then use Better Auth's in-memory adapter. With `DATABASE_URL`, all are stored in Postgres (ADR 0002), next to Better Auth's tables (ADR 0006). A Session untouched for 24 hours expires.

The server reads `DATABASE_URL` from the environment or from `apps/server/.env`. `.env` is git-ignored: never commit a connection string.

### Using Supabase

1. In the Supabase dashboard, open **Connect** and copy a Postgres connection string. Use the **session pooler** string (port 5432) unless your host has IPv6, in which case the direct connection also works. Don't use the transaction pooler (port 6543): it does not keep the prepared statements the client relies on.
2. Put it, with the database password filled in, in `apps/server/.env`:

   ```sh
   DATABASE_URL=postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres?sslmode=require
   ```

3. Create or update the schema, then start the server:

   ```sh
   vp run migrate
   vp run start
   ```

Run `vp run migrate` again after pulling changes that add a migration. It only runs migrations that haven't run yet. Only the server talks to the database: no supabase-js, Supabase Auth or row-level security.

### Migrations

Migrations live in `src/migrations/<id>_<name>.ts` and are listed in `src/migrations.ts`. Add a new file for each schema change; never edit a migration that has already run.

### Demo Learner

For a live demo, `vp run seed-demo` (dev only) runs the pending migrations, then sets up the demo Learner `demo-learner` in the `DATABASE_URL` database so that one Session played in the near-Completed Lesson sets off every beat:

- the Daily goal met on each of the past 6 local days and today one Session short, so the Session meets it and makes the Streak 7;
- a Lesson with no Prerequisite that is the only Prerequisite of another (picked from the Course graph, today « Asie de l’Est »): every Concept Mastered but one, which is one right answer from Mastered and the Lesson's only Concept In progress, so the Session practices it, Completes the Lesson and opens the next;
- the demo Account (`demo@curio.test`, password `demo-curio`), owning `demo-learner`, in this week's full Bronze League of seeded Accounts, just below the promotion zone by less than the XP for finishing a Session;
- every Achievement unlocked but `streak-7` and `lesson-mastered`, and every Tip seen;
- a mix of gold, deeper, warm and grey countries for the Knowledge map.

Its numbers come from `Tuning`. It writes the same tables the server uses; the app has no demo code path. Re-running it replaces the demo state, with times counted from now. Days are counted in the machine's time zone: set `DEMO_TIME_ZONE` (e.g. `Europe/Paris`) when the demo browser is in another one. `DEMO_LEARNER_ID`, `DEMO_EMAIL` and `DEMO_PASSWORD` change the defaults.

To open the app signed in as the demo Account, run this in the browser console on the web app, reload, then sign in with the e-mail and password above:

```js
localStorage.setItem("vca2.learnerId", "demo-learner");
```

### Testing against Postgres

The Postgres store tests (Progress, Session, XP, Achievement and League stores) are skipped unless `TEST_DATABASE_URL` points to a throwaway database. It runs the migrations and writes rows for random Learner IDs. For example:

```sh
docker run -d --rm --name vca2-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:17-alpine
TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres vp test
```

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`: it builds the web app, runs the migrations against the `DATABASE_URL` secret, and deploys the Worker with `wrangler deploy`. Cloudflare serves the files in `apps/web/dist` and runs the Worker for `/api/*`. The Worker reaches Supabase through Hyperdrive (the `HYPERDRIVE` binding in `wrangler.jsonc`), not through `DATABASE_URL`. Hyperdrive's query caching must stay off: with it on, reading a Learner's Mastery right after an answer returns the value from before it.

For the one-time setup (Cloudflare token, Hyperdrive config, GitHub secrets), run `scripts/setup-deploy.sh` from the repo root.

### Google sign-in

Google sign-in is optional and off unless the Worker has both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (repo secrets the deploy workflow uploads; stage 8 of the setup script sets them). Without them, "Continuer avec Google" tells the Learner to use their e‑mail instead. Create a "Web application" OAuth client in the Google Cloud console and add the redirect URI `https://<worker>.workers.dev/api/auth/callback/google`. To try it locally, also add `http://localhost:5173/api/auth/callback/google` and put both values in `apps/server/.env`. Signing in with Google takes over or merges the device's progress exactly like e‑mail sign-in.

The Supabase free project pauses after about a week with no visitors: resume it from the Supabase dashboard.

### Running the Worker locally

```sh
vp run --filter web build   # the Worker serves apps/web/dist
CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE=postgres://postgres:postgres@localhost:5432/postgres \
  vp exec wrangler dev
```
