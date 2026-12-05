import { NodeHttpServer, NodeRuntime } from "@effect/platform-node";
import { Layer } from "effect";
import { HttpRouter } from "effect/http";
import { createServer } from "node:http";
import { ApiLive } from "./app.ts";
import { Course } from "./Course.ts";
import { StoresLive } from "./database.ts";

// The Node server, for local development. Production runs `worker.ts` (ADR 0003).
const port = Number(process.env.PORT ?? 3000);

HttpRouter.serve(ApiLive).pipe(
  Layer.provide([Course.layerFlagsAndCapitals, StoresLive]),
  Layer.provide(NodeHttpServer.layer(createServer, { port })),
  Layer.launch,
  NodeRuntime.runMain,
);
