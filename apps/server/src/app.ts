import { Api } from "@vca2/contracts";
import { Effect, Layer } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { SessionRunner } from "./SessionRunner.ts";

export const HealthLive = HttpApiBuilder.group(Api, "health", (handlers) =>
  handlers.handle("check", () => Effect.succeed({ status: "ok" as const })),
);

/** Needs a Course and a Progress store. */
export const SessionsLive = HttpApiBuilder.group(
  Api,
  "sessions",
  Effect.fn(function* (handlers) {
    const runner = yield* SessionRunner;
    return handlers
      .handle("start", ({ payload }) => runner.start(payload.learnerId))
      .handle("answer", ({ params, payload }) =>
        runner.answer(params.sessionId, payload.exerciseId, payload.answer),
      );
  }),
).pipe(Layer.provide(SessionRunner.layer));

export const ApiLive = HttpApiBuilder.layer(Api).pipe(Layer.provide([HealthLive, SessionsLive]));
