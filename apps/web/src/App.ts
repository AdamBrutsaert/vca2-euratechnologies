import { Component, UiSchema } from "@effect/ui";
import { Html, HtmlCommand } from "@effect/ui/html";
import { Schema } from "effect";
import { Session } from "./session/Session.ts";

export const AppProps = Schema.Struct({ learnerId: Schema.String });

export const AppModel = Schema.Struct({
  screen: Schema.Literals(["home", "session", "finished"]),
  /** Sessions started so far: keys the Session so each one mounts fresh. */
  sessions: Schema.Int,
});

export const AppMessage = UiSchema.TaggedEnum({
  ClickedStart: {},
  FinishedSession: {},
  RequestedLeaveSession: {},
  ClickedBackHome: {},
});

const ScreenTitle = Html.ref("App.screenTitle", "h1");
const focusTitle = HtmlCommand.focus(ScreenTitle, () => Component.noop);

export const App = Html.component({
  name: "App",
  props: AppProps,
  model: AppModel,
  message: AppMessage,
}).make({
  init: () => ({ screen: "home" as const, sessions: 0 }),
  update: {
    ClickedStart: ($) => $.evolve({ screen: "session", sessions: (n) => n + 1 }),
    FinishedSession: ($) => $.evolve({ screen: "finished" }).run(focusTitle),
    RequestedLeaveSession: ($) => $.evolve({ screen: "home" }).run(focusTitle),
    ClickedBackHome: ($) => $.evolve({ screen: "home" }).run(focusTitle),
  },
  view: (h, model) =>
    h.main.class("shell").children(
      model.screen === "home" &&
        h.div
          .class("screen screen-centered")
          .children(
            h.h1
              .ref(ScreenTitle)
              .class("title")
              .attr("tabindex", "-1")
              .children("Drapeaux et capitales"),
            h.p
              .class("lead")
              .children("Apprends les drapeaux du monde, quelques\u2011uns à la fois."),
            h.div
              .class("actions")
              .children(
                h.button
                  .class("button button-primary")
                  .attr("type", "button")
                  .on("click", AppMessage.ClickedStart())
                  .children("Commencer"),
              ),
          ),
      model.screen === "session" &&
        Session(h, {
          key: String(model.sessions),
          props: { learnerId: h.props.learnerId },
          onEmit: {
            Finished: () => AppMessage.FinishedSession(),
            RequestedLeave: () => AppMessage.RequestedLeaveSession(),
          },
        }),
      model.screen === "finished" &&
        h.div
          .class("screen screen-centered")
          .children(
            h.h1
              .ref(ScreenTitle)
              .class("title")
              .attr("tabindex", "-1")
              .children("Session terminée"),
            h.div
              .class("actions")
              .children(
                h.button
                  .class("button button-primary")
                  .attr("type", "button")
                  .on("click", AppMessage.ClickedBackHome())
                  .children("Revenir à l’accueil"),
              ),
          ),
    ),
});
