import { Api } from "@vca2/contracts";
import { Effect, Layer } from "effect";
import { HttpApiBuilder } from "effect/http-api";

export const HealthLive = HttpApiBuilder.group(Api, "health", (handlers) =>
  handlers.handle("check", () => Effect.succeed({ status: "ok" as const })),
);

export const ApiLive = HttpApiBuilder.layer(Api).pipe(Layer.provide(HealthLive));
