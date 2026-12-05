import { Command, Component, UiSchema } from "@effect/ui";
import { Html, HtmlCommand } from "@effect/ui/html";
import { Api, CourseProgress, SessionKind, SessionSummary } from "@vca2/contracts";
import { Effect, Schema } from "effect";
import { HttpApiClient } from "effect/http-api";
import { Lolo } from "./components/Lolo.ts";
import { DailyGoalView } from "./dailyGoal/DailyGoalView.ts";
import { browserTimeZone } from "./learner.ts";
import { CourseProgressView } from "./progress/CourseProgressView.ts";
import { Session } from "./session/Session.ts";
import { MuteToggle, PlaySound, playSound, SaveMuted } from "./sound.ts";
import { SummaryView } from "./summary/SummaryView.ts";

export const AppProps = Schema.Struct({
  learnerId: Schema.String,
  /** Whether sounds were muted on this device when the app opened. */
  muted: Schema.Boolean,
});

/** The Learner's Course progress as the Home screen knows it. */
const CourseProgressState = Schema.TaggedUnion({
  Loading: {},
  Loaded: { progress: CourseProgress },
  FailedToLoad: {},
});

export const AppModel = Schema.Struct({
  screen: Schema.Literals(["home", "session", "summary"]),
  /** Sessions started so far: keys the Session so each one mounts fresh. */
  sessions: Schema.Int,
  /** The kind of the Session started last. */
  sessionKind: SessionKind,
  courseProgress: CourseProgressState,
  /** The summary of the Session that just ended. */
  summary: Schema.NullOr(SessionSummary),
  /**
   * The Session that just ended made the Streak go up (it met the Daily goal),
   * so the Streak flame celebrates on the summary and back on Home.
   */
  streakWentUp: Schema.Boolean,
  muted: Schema.Boolean,
});

export const AppMessage = UiSchema.TaggedEnum({
  SucceededLoadCourseProgress: { progress: CourseProgress },
  FailedLoadCourseProgress: {},
  ClickedRetryLoadCourseProgress: {},
  ClickedStart: {},
  ClickedWeakSpots: {},
  FinishedSession: { summary: SessionSummary },
  RequestedLeaveSession: {},
  ClickedBackHome: {},
  ToggledMute: {},
});

export class LoadCourseProgress extends Command.Service<LoadCourseProgress>()(
  "app/LoadCourseProgress",
  { args: { learnerId: Schema.String }, success: AppMessage },
) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ learnerId }) =>
        client.progress
          .course({
            params: { learnerId },
            query: { timeZone: browserTimeZone() },
          })
          .pipe(
            Effect.match({
              onSuccess: (progress) => AppMessage.SucceededLoadCourseProgress({ progress }),
              onFailure: () => AppMessage.FailedLoadCourseProgress(),
            }),
          );
    }),
  );
}

const ScreenTitle = Html.ref("App.screenTitle", "h1");
const focusTitle = HtmlCommand.focus(ScreenTitle, () => Component.noop);

const loading = CourseProgressState.cases.Loading.make({});

export const AppNoDeps = Html.component({
  name: "App",
  props: AppProps,
  model: AppModel,
  message: AppMessage,
}).make({
  init: ($) =>
    $.set({
      screen: "home" as const,
      sessions: 0,
      sessionKind: "Regular" as const,
      courseProgress: loading,
      summary: null,
      streakWentUp: false,
      muted: $.props.muted,
    }).run(LoadCourseProgress.make({ learnerId: $.props.learnerId })),
  update: {
    SucceededLoadCourseProgress: ($, { progress }) =>
      $.evolve({ courseProgress: () => CourseProgressState.cases.Loaded.make({ progress }) }),
    FailedLoadCourseProgress: ($) =>
      $.evolve({ courseProgress: () => CourseProgressState.cases.FailedToLoad.make({}) }),
    ClickedRetryLoadCourseProgress: ($) =>
      $.evolve({ courseProgress: () => loading }).run(
        LoadCourseProgress.make({ learnerId: $.props.learnerId }),
      ),
    ClickedStart: ($) =>
      $.evolve({
        screen: () => "session" as const,
        sessions: (n) => n + 1,
        sessionKind: () => "Regular" as const,
        streakWentUp: () => false,
      }),
    ClickedWeakSpots: ($) =>
      $.evolve({
        screen: () => "session" as const,
        sessions: (n) => n + 1,
        sessionKind: () => "WeakSpots" as const,
        streakWentUp: () => false,
      }),
    // The summary carries the Course progress as the Session left it.
    FinishedSession: ($, { summary }) =>
      $.evolve({
        screen: () => "summary" as const,
        summary: () => summary,
        streakWentUp: () => summary.dailyGoalJustMet,
        courseProgress: () =>
          CourseProgressState.cases.Loaded.make({ progress: summary.courseProgress }),
      }).run(
        focusTitle,
        ...playSound($.model.muted, summary.dailyGoalJustMet ? "dailyGoal" : "finished"),
      ),
    // The answers given so far moved Mastery, so the progress shown is stale.
    RequestedLeaveSession: ($) =>
      $.evolve({ screen: () => "home" as const, courseProgress: () => loading }).run(
        focusTitle,
        LoadCourseProgress.make({ learnerId: $.props.learnerId }),
      ),
    ClickedBackHome: ($) => $.evolve({ screen: () => "home" as const }).run(focusTitle),
    ToggledMute: ($) => {
      const muted = !$.model.muted;
      return $.evolve({ muted: () => muted }).run(SaveMuted.make({ muted }));
    },
  },
  view: (h, model) =>
    h.main.class("shell").children(
      model.screen === "home" &&
        h.div.class("screen screen-page").children(
          h.div.class("page-body").children(
            h.div
              .class("page-toolbar")
              .children(MuteToggle(h, model.muted, AppMessage.ToggledMute())),
            h.div.class("page-intro").children(
              Lolo(h, {
                expression:
                  model.courseProgress._tag === "Loading"
                    ? "thinking"
                    : model.courseProgress._tag === "FailedToLoad"
                      ? "shocked"
                      : "happy",
              }),
              h.h1.ref(ScreenTitle).class("title").attr("tabindex", "-1").children("Curio"),
              h.p
                .class("lead")
                .children(
                  "Drapeaux et capitales : apprends‑les avec Lolo, quelques‑uns à la fois.",
                ),
              // Rendered before it has text, so screen readers announce what lands in it.
              h.div
                .class("course-progress-status")
                .attrs({ role: "status" })
                .children(
                  model.courseProgress._tag === "Loading" &&
                    h.p.class("summary-empty").children("Chargement de ta progression…"),
                  model.courseProgress._tag === "FailedToLoad" &&
                    h.p
                      .class("summary-empty")
                      .children("Ta progression n’a pas pu être chargée. Vérifie ta connexion."),
                ),
            ),
            model.courseProgress._tag === "Loaded" &&
              DailyGoalView(h, model.courseProgress.progress.dailyGoal, {
                streakWentUp: model.streakWentUp,
              }),
            model.courseProgress._tag === "Loaded" &&
              CourseProgressView(h, model.courseProgress.progress),
          ),
          h.div.class("page-footer").children(
            h.button
              .class("button button-primary")
              .attr("type", "button")
              .on("click", AppMessage.ClickedStart())
              .children("Commencer"),
            // Offered only when there is something In progress to drill.
            model.courseProgress._tag === "Loaded" &&
              model.courseProgress.progress.inProgress > 0 &&
              h.button
                .class("button button-secondary")
                .attr("type", "button")
                .on("click", AppMessage.ClickedWeakSpots())
                .children("Points faibles"),
            model.courseProgress._tag === "FailedToLoad" &&
              h.button
                .class("button button-secondary")
                .attr("type", "button")
                .on("click", AppMessage.ClickedRetryLoadCourseProgress())
                .children("Recharger ma progression"),
          ),
        ),
      model.screen === "session" &&
        Session(h, {
          key: String(model.sessions),
          props: { learnerId: h.props.learnerId, kind: model.sessionKind, muted: model.muted },
          onEmit: {
            ToggledMute: () => AppMessage.ToggledMute(),
            Finished: ({ summary }) => AppMessage.FinishedSession({ summary }),
            RequestedLeave: () => AppMessage.RequestedLeaveSession(),
          },
        }),
      model.screen === "summary" &&
        model.summary !== null &&
        h.div
          .class("screen screen-page")
          .children(
            h.div.class("page-body").children(SummaryView(h, model.summary, ScreenTitle)),
            h.div
              .class("page-footer")
              .children(
                h.button
                  .class("button button-primary")
                  .attr("type", "button")
                  .on("click", AppMessage.ClickedStart())
                  .children("Nouvelle session"),
                h.button
                  .class("button button-secondary")
                  .attr("type", "button")
                  .on("click", AppMessage.ClickedBackHome())
                  .children("Revenir à l’accueil"),
              ),
          ),
    ),
});

export const App = AppNoDeps.pipe(
  Component.provide([LoadCourseProgress.layer, PlaySound.layer, SaveMuted.layer]),
);
