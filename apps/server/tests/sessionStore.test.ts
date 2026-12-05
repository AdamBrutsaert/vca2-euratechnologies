import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, Redacted } from "effect";
import { describe, expect, test } from "vite-plus/test";
import { migrate } from "../src/migrations.ts";
import { type LiveSession, SessionStore } from "../src/SessionStore.ts";

const session: LiveSession = {
  learnerId: "learner",
  courseId: "flags-and-capitals",
  timeZone: "Europe/Paris",
  queue: [],
  answered: 0,
  retries: 0,
  planned: [],
  firstTriesCorrect: 0,
  masteredAtStart: ["FR/flag"],
};

/**
 * The behaviour every Session store shares, so the Postgres store can be
 * checked against the in-memory one.
 */
const behavesLikeASessionStore = (layer: Layer.Layer<SessionStore, unknown>) => {
  const run = <A, E>(program: Effect.Effect<A, E, SessionStore>) =>
    program.pipe(Effect.provide(layer), Effect.scoped, Effect.runPromise);

  test("a step sees the stored Session, its next state is kept, and an ended Session is gone", async () => {
    const sessionId = crypto.randomUUID();
    const { seen, ended, gone } = await run(
      Effect.gen(function* () {
        const store = yield* SessionStore;
        yield* store.create(sessionId, session);
        yield* store.advance(sessionId, (current) =>
          Effect.succeed([undefined, { ...current, answered: 1 }] as const),
        );
        const seen = yield* store.advance(sessionId, (current) =>
          Effect.succeed([current, undefined] as const),
        );
        const ended = yield* store
          .advance(sessionId, () => Effect.succeed([undefined, undefined] as const))
          .pipe(Effect.flip);
        const gone = yield* store
          .advance(crypto.randomUUID(), () => Effect.succeed([undefined, undefined] as const))
          .pipe(Effect.flip);
        return { seen, ended, gone };
      }),
    );
    expect(seen).toEqual({ ...session, answered: 1 });
    expect(ended._tag).toBe("SessionNotFound");
    expect(gone._tag).toBe("SessionNotFound");
  });

  test("a failed step keeps the Session as it was", async () => {
    const sessionId = crypto.randomUUID();
    const seen = await run(
      Effect.gen(function* () {
        const store = yield* SessionStore;
        yield* store.create(sessionId, session);
        yield* store.advance(sessionId, () => Effect.fail("nope")).pipe(Effect.flip);
        return yield* store.advance(sessionId, (current) =>
          Effect.succeed([current, current] as const),
        );
      }),
    );
    expect(seen).toEqual(session);
  });
};

describe("in-memory Session store", () => {
  behavesLikeASessionStore(SessionStore.layerMemory);
});

// Opt-in: needs a throwaway Postgres, e.g.
// TEST_DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres vp test
const testDatabaseUrl = process.env.TEST_DATABASE_URL;

describe.skipIf(testDatabaseUrl === undefined)("Postgres Session store", () => {
  const client = PgClient.layer({ url: Redacted.make(testDatabaseUrl ?? "") });
  behavesLikeASessionStore(
    SessionStore.layerPostgres.pipe(
      Layer.provide(Layer.effectDiscard(migrate)),
      Layer.provide(client),
    ),
  );
});
