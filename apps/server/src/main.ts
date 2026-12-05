import { NodeHttpServer, NodeRuntime } from "@effect/platform-node";
import { Layer } from "effect";
import { HttpRouter } from "effect/http";
import { createServer } from "node:http";
import { HealthRoute } from "./app.ts";

const port = Number(process.env.PORT ?? 3000);

HttpRouter.serve(HealthRoute).pipe(
  Layer.provide(NodeHttpServer.layer(createServer, { port })),
  Layer.launch,
  NodeRuntime.runMain,
);
