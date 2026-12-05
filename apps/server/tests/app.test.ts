import { HttpRouter, HttpServer } from "effect/http";
import { Layer } from "effect";
import { expect, test } from "vite-plus/test";
import { HealthRoute } from "../src/app.ts";

test("GET /api/health", async () => {
  const app = HttpRouter.toWebHandler(HealthRoute.pipe(Layer.provide(HttpServer.layerServices)));
  const res = await app.handler(new Request("http://localhost/api/health"));
  expect(await res.json()).toEqual({ status: "ok" });
  await app.dispose();
});
