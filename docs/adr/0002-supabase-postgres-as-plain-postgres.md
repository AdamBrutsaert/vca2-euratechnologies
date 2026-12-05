# Learner progress lives in Supabase Postgres, used as plain Postgres

Each **Learner**'s **Mastery** per **Concept** is stored in a Postgres database hosted on Supabase. The server connects with a standard Postgres connection string through Effect's SQL client. No Supabase-specific feature is used: no supabase-js, no Supabase Auth, no row-level security. Only the server touches the database, and the **Learner** is anonymous, so those features would only add coupling. Keeping to plain Postgres means the database can move to any other Postgres host without code changes.

## Considered Options

- **SQLite or a file**: simpler to run locally, but awkward to host alongside a deployed server, and the whole thing would need rewriting once accounts arrive.
- **supabase-js from the server (or the browser)**: makes Supabase Auth and row-level security easy to adopt later, but ties the data layer to Supabase's client and its REST layer, for features the MVP doesn't need.

## Consequences

- If accounts are added later, Supabase Auth is an option but not a given. Adopting it would be a new decision.
- Tests use the in-memory progress store. Only a dedicated test for the Postgres store needs a real database.
- Live **Sessions** are stored in the same database since production moved to a Cloudflare Worker (ADR 0003).
