import { BrowserHost } from "@effect/ui/html";
import { Effect, Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import { App } from "./App.ts";
import { loadLearnerId } from "./learner.ts";
import "./style.css";

const Main = BrowserHost.mount(
  App,
  { learnerId: loadLearnerId() },
  document.getElementById("app")!,
).pipe(Layer.provide(FetchHttpClient.layer));

Layer.launch(Main).pipe(Effect.runFork);
