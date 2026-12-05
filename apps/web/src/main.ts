import { BrowserHost } from "@effect/ui/html";
import { Effect, Layer } from "effect";
import { FetchHttpClient } from "effect/http";
import { readResetLink } from "./account/Account.ts";
import { App } from "./App.ts";
import { loadLearnerId } from "./learner.ts";
import { loadLessonsView } from "./progress/lessonsView.ts";
import { loadMuted } from "./sound.ts";
import "./style.css";

const Main = BrowserHost.mount(
  App,
  {
    learnerId: loadLearnerId(),
    muted: loadMuted(),
    lessonsView: loadLessonsView(),
    resetLink: readResetLink(),
  },
  document.getElementById("app")!,
).pipe(Layer.provide(FetchHttpClient.layer));

Layer.launch(Main).pipe(Effect.runFork);
