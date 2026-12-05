import { Schema } from "effect";
import { HttpApi, HttpApiEndpoint, HttpApiGroup } from "effect/http-api";

export const HealthStatus = Schema.Struct({ status: Schema.Literal("ok") });

export const HealthGroup = HttpApiGroup.make("health").add(
  HttpApiEndpoint.get("check", "/health", { success: HealthStatus }),
);

// Single source of truth: the server implements it, the web app derives a client from it.
export const Api = HttpApi.make("api").add(HealthGroup).prefix("/api");
