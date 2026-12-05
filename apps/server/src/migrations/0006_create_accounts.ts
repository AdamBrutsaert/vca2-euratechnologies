import { Effect } from "effect";
import { SqlClient } from "effect/sql";

/**
 * Better Auth's tables (`user`, `session`, `account`, `verification`), as its
 * CLI generates them for Postgres, and which Learner IDs belong to an Account.
 */
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE TABLE "user" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "name" TEXT NOT NULL,
      "email" TEXT NOT NULL UNIQUE,
      "emailVerified" BOOLEAN NOT NULL,
      "image" TEXT,
      "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
      "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
    )
  `;
  yield* sql`
    CREATE TABLE "session" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "expiresAt" TIMESTAMPTZ NOT NULL,
      "token" TEXT NOT NULL UNIQUE,
      "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
      "updatedAt" TIMESTAMPTZ NOT NULL,
      "ipAddress" TEXT,
      "userAgent" TEXT,
      "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE
    )
  `;
  yield* sql`
    CREATE TABLE "account" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "accountId" TEXT NOT NULL,
      "providerId" TEXT NOT NULL,
      "userId" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
      "accessToken" TEXT,
      "refreshToken" TEXT,
      "idToken" TEXT,
      "accessTokenExpiresAt" TIMESTAMPTZ,
      "refreshTokenExpiresAt" TIMESTAMPTZ,
      "scope" TEXT,
      "password" TEXT,
      "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
      "updatedAt" TIMESTAMPTZ NOT NULL
    )
  `;
  yield* sql`
    CREATE TABLE "verification" (
      "id" TEXT NOT NULL PRIMARY KEY,
      "identifier" TEXT NOT NULL,
      "value" TEXT NOT NULL,
      "expiresAt" TIMESTAMPTZ NOT NULL,
      "createdAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
      "updatedAt" TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL
    )
  `;
  yield* sql`CREATE INDEX "session_userId_idx" ON "session" ("userId")`;
  yield* sql`CREATE INDEX "account_userId_idx" ON "account" ("userId")`;
  yield* sql`CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier")`;

  // `account_id` is Better Auth's user ID. The row that `owns_progress` is the
  // Learner ID the Account's progress is kept under; others (merged devices)
  // only belong to it.
  yield* sql`
    CREATE TABLE account_learner (
      learner_id TEXT PRIMARY KEY,
      account_id TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
      owns_progress BOOLEAN NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  yield* sql`
    CREATE UNIQUE INDEX account_learner_owner ON account_learner (account_id) WHERE owns_progress
  `;
});
