# Server

Builds and runs Sessions over the API in `@vca2/contracts`.

```sh
vp run dev     # watch mode, port 3000 (or PORT)
vp run start
```

## Progress store

Without `DATABASE_URL`, Learner progress is kept in memory and lost on restart (the server logs a warning). With `DATABASE_URL`, it is stored in Postgres (ADR 0002).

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

### Testing against Postgres

The Postgres Progress store test is skipped unless `TEST_DATABASE_URL` points to a throwaway database. It runs the migrations and writes rows for random Learner IDs. For example:

```sh
docker run -d --rm --name vca2-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:17-alpine
TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres vp test
```
