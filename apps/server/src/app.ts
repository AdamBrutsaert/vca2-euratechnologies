import { HttpRouter, HttpServerResponse } from "effect/http";

export const HealthRoute = HttpRouter.add(
  "GET",
  "/api/health",
  HttpServerResponse.json({ status: "ok" }),
);
