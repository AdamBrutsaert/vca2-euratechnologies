# Production runs on a Cloudflare Worker, with live Sessions in Postgres

The app is deployed on free tiers only: one Cloudflare Worker serves the built web app and the API on the same origin, and Supabase Postgres stores everything. A Worker keeps no memory between requests, so a **Session** in play is no longer held in the server's memory: each one is a row in Postgres, read and written on every answer, deleted when the Session ends and expired after 24 hours untouched. The Worker reaches Postgres through Cloudflare Hyperdrive, which pools connections near the database. The Node server stays for local development and tests: both entries serve the same API.

## Considered Options

- **Cloudflare Containers running the Node server**: no code change, but not on the free plan.
- **Node server on another free host** (Render, Fly): no code change, but a third provider, and free hosts sleep.
- **A Durable Object per Session**: fast and consistent, but ties the Session code to Cloudflare and needs its own test setup. Postgres was already there and stays portable (ADR 0002).
- **Session state in an encrypted token the browser sends back**: nothing stored, but it changes the API contract and the token grows with the Session.
- **A direct connection per request instead of Hyperdrive**: every request would pay a TLS and Postgres handshake.

## Consequences

- An answer costs a few more database round trips than with in-memory Sessions.
- The Supabase free project pauses after about a week with no visitors and has to be resumed by hand from the dashboard. We accepted this instead of a keep-alive.
