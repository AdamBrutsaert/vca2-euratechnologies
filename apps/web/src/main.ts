import { Component } from "@effect/ui";
import { BrowserHost } from "@effect/ui/html";
import { Effect, Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import { KitDemo } from "./KitDemo.ts";
import { CheckHealth } from "./ServerStatus.ts";
import "./style.css";

const App = KitDemo.pipe(Component.provide(CheckHealth.layer));

const Main = BrowserHost.mount(App, {}, document.getElementById("app")!).pipe(
  Layer.provide(FetchHttpClient.layer),
);

Layer.launch(Main).pipe(Effect.runFork);
