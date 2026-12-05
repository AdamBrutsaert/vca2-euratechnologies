import { Api } from "@vca2/contracts";
import { Effect } from "effect";
import { HttpServer } from "effect/http";
import { HttpApiTest } from "effect/http-api";
import { expect, test } from "vite-plus/test";
import { HealthLive } from "../src/app.ts";

test("health.check through the contract client", async () => {
  const status = await Effect.gen(function* () {
    const client = yield* HttpApiTest.groups(Api, ["health"]);
    return yield* client.health.check();
  }).pipe(Effect.provide([HealthLive, HttpServer.layerServices]), Effect.scoped, Effect.runPromise);
  expect(status).toEqual({ status: "ok" });
});
