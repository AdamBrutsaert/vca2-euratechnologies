import { NodeHttpServer, NodeRuntime } from "@effect/platform-node";
import { Layer } from "effect";
import { HttpRouter } from "effect/http";
import { createServer } from "node:http";
import { ApiLive } from "./app.ts";
import { Course } from "./Course.ts";
import { ProgressStore } from "./ProgressStore.ts";

const port = Number(process.env.PORT ?? 3000);

HttpRouter.serve(ApiLive).pipe(
  Layer.provide([Course.layerFlagsAndCapitals, ProgressStore.layerMemory()]),
  Layer.provide(NodeHttpServer.layer(createServer, { port })),
  Layer.launch,
  NodeRuntime.runMain,
);
