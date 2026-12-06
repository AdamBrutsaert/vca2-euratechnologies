import { Command, Component, Subscription, UiSchema } from "@effect/ui";
import { Html, HtmlCommand, HtmlSubscription } from "@effect/ui/html";
import { Progress } from "@effect/ui-kit";
import {
  Answer,
  AnsweredExercise,
  Api,
  CourseColor,
  Exercise,
  type Face,
  type Feedback,
  type Introduction,
  PairingAttempt,
  recallGames,
  Progress as SessionProgress,
  SessionSummary,
  SessionKind,
  StartedSession,
  TipId,
} from "@vca2/contracts";
import { Effect, Schema, Stream } from "effect";
import { HttpApiClient } from "effect/http-api";
import { FaceView } from "../components/FaceView.ts";
import { Lolo } from "../components/Lolo.ts";
import { courseTheme } from "../courses/courseLook.ts";
import { browserTimeZone } from "../learner.ts";
import { Icon } from "../components/Icon.ts";
import { IntroductionCard } from "./IntroductionCard.ts";
import { isRightRunMilestone, isWrongRunMilestone, LoloCue } from "../lolo/lines.ts";
import { MuteToggle, PlaySound, playSound } from "../sound.ts";
import { lessonTransition } from "../screenTransitions.ts";
import { tipAnchor } from "../tips/tips.ts";
import { MatchPairs } from "./MatchPairs.ts";
import { LoloScene } from "../components/LoloScene.ts";
import { MasteredBurst, masteredBurstDuration, masteredNames } from "./MasteredBurst.ts";
import { PickOnMap } from "./PickOnMap.ts";
import { LivesMeter } from "./LivesMeter.ts";
import { milestonePitch, RunMeter } from "./RunMeter.ts";
import { Timeline } from "./Timeline.ts";
import { PeriodicTable } from "./PeriodicTable.ts";
import { PlaceOnDiagram } from "./PlaceOnDiagram.ts";
import { diagramPart } from "@vca2/course/diagrams";
import { placeLabel } from "../components/PeriodicTableView.ts";
import { AnswerInput, TypeAnswer } from "./TypeAnswer.ts";

const Playing = {
  sessionId: Schema.String,
  exercise: Exercise,
  progress: SessionProgress,
  /** How many of the Exercise's Introductions the Learner has moved past. */
  introductionsSeen: Schema.Int,
  /**
   * The answer sent and waiting for its feedback: the option picked, the
   * text typed, the ISO code of the country picked on the map, the place
   * picked on the timeline, the part picked on a diagram, or the atomic
   * number of the cell picked in the periodic table.
   */
  picked: Schema.NullOr(Schema.String),
  /** In match pairs, the pairing log sent and waiting for its feedback, or to send again. */
  pairingLog: Schema.NullOr(Schema.Array(PairingAttempt)),
  answered: Schema.NullOr(AnsweredExercise),
  failedToSubmit: Schema.Boolean,
  /** The server lost the previous Session (e.g. on a restart), so this one replaced it. */
  replacedLostSession: Schema.Boolean,
  /** The Run after the last answer, as the server counted it. */
  run: Schema.Int,
  /** Mistakes in a row so far, for Lolo to comfort the Learner. */
  wrongInARow: Schema.Int,
  /** The Concept Mastered burst is over the feedback; it goes by itself. */
  masteredBurst: Schema.Boolean,
  /** The Rumble is being quit: whatever else the server answers is ignored until its summary comes. */
  quitting: Schema.Boolean,
};

export const SessionModel = Schema.TaggedUnion({
  Starting: {},
  FailedToStart: {},
  /** The Lesson is Locked (a stale page or a link): there is nothing to retry. */
  LessonLocked: {},
  /** Weak spots with nothing In progress (a stale page): a win, not an error. */
  NothingToPractise: {},
  Playing,
});
export type SessionModel = typeof SessionModel.Type;
type PlayingModel = Extract<SessionModel, { _tag: "Playing" }>;

export const SessionProps = Schema.Struct({
  learnerId: Schema.String,
  courseId: Schema.String,
  /** The Course's colour, worn by the progress bar, Introduction cards and picked options. */
  color: CourseColor,
  /** The Lesson a Regular Session is played in; null for Weak spots and Rumbles, which span the Course. */
  lessonId: Schema.NullOr(Schema.String),
  kind: SessionKind,
  muted: Schema.Boolean,
  /** A Tip is on screen: the keyboard shortcuts wait, as the rest of the page does. */
  tipShown: Schema.Boolean,
});

export const SessionMessage = UiSchema.TaggedEnum({
  SucceededStartSession: { started: StartedSession },
  FailedStartSession: {},
  FoundLessonLocked: {},
  FoundNothingToPractise: {},
  ClickedRetryStart: {},
  ClickedContinueIntroduction: {},
  PickedOption: { optionId: Schema.String },
  SubmittedTypedAnswer: { text: Schema.String },
  PickedPlace: { place: Schema.String },
  PlacedOnTimeline: { position: Schema.Int },
  PickedCell: { number: Schema.Int },
  PickedPart: { part: Schema.String },
  CompletedPairs: { attempts: Schema.Array(PairingAttempt) },
  ClickedResendPairs: {},
  EndedMasteredBurst: {},
  SucceededSubmitAnswer: { answered: AnsweredExercise },
  FailedSubmitAnswer: {},
  LostSession: {},
  ClickedContinue: {},
  ClickedLeave: {},
  ClickedQuitRumble: {},
  SucceededQuitRumble: { summary: SessionSummary },
  FailedQuitRumble: {},
  ClickedMute: {},
});

export const SessionEvents = UiSchema.TaggedEnum({
  Finished: { summary: SessionSummary },
  RequestedLeave: {},
  ToggledMute: {},
  /** A moment Lolo pops up for: a run of right answers or of mistakes. */
  ReachedLoloMoment: { cue: LoloCue },
  /** The moment a Tip explains has come: the app shows it unless seen already. */
  ReachedTip: { tip: TipId },
});

export class StartSession extends Command.Service<StartSession>()("session/StartSession", {
  args: {
    learnerId: Schema.String,
    courseId: Schema.String,
    lessonId: Schema.NullOr(Schema.String),
    kind: SessionKind,
  },
  success: SessionMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ learnerId, courseId, lessonId, kind }) =>
        client.sessions
          .start({
            payload: {
              learnerId,
              courseId,
              ...(lessonId === null ? {} : { lessonId }),
              kind,
              timeZone: browserTimeZone(),
            },
          })
          .pipe(
            Effect.match({
              onSuccess: (started) => SessionMessage.SucceededStartSession({ started }),
              onFailure: (error) =>
                error._tag === "LessonLocked"
                  ? SessionMessage.FoundLessonLocked()
                  : error._tag === "NothingInProgress"
                    ? SessionMessage.FoundNothingToPractise()
                    : SessionMessage.FailedStartSession(),
            }),
          );
    }),
  );
}

export class SubmitAnswer extends Command.Service<SubmitAnswer>()("session/SubmitAnswer", {
  args: { sessionId: Schema.String, exerciseId: Schema.String, answer: Answer },
  success: SessionMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ sessionId, exerciseId, answer }) =>
        client.sessions
          .answer({
            params: { sessionId },
            payload: { exerciseId, answer, timeZone: browserTimeZone() },
          })
          .pipe(
            Effect.match({
              onSuccess: (answered) => SessionMessage.SucceededSubmitAnswer({ answered }),
              onFailure: (error) =>
                // The server no longer knows this Session: only a new one can go on.
                error._tag === "SessionNotFound" || error._tag === "ExerciseNotCurrent"
                  ? SessionMessage.LostSession()
                  : SessionMessage.FailedSubmitAnswer(),
            }),
          );
    }),
  );
}

/** Quits the Rumble in play: it ends as if its last Life were lost, with its summary. */
export class QuitRumble extends Command.Service<QuitRumble>()("session/QuitRumble", {
  args: { sessionId: Schema.String },
  success: SessionMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ sessionId }) =>
        client.sessions
          .quit({ params: { sessionId }, payload: { timeZone: browserTimeZone() } })
          .pipe(
            Effect.match({
              onSuccess: (summary) => SessionMessage.SucceededQuitRumble({ summary }),
              onFailure: () => SessionMessage.FailedQuitRumble(),
            }),
          );
    }),
  );
}

/** The heading of whatever step is on screen; focus moves to it on each step. */
const StepHeading = Html.ref("Session.stepHeading", "h1");
const ContinueButton = Html.ref("Session.continue", "button");

const focusStep = HtmlCommand.focus(StepHeading, () => Component.noop);

/**
 * Focuses the step the model now shows: the answer field when the Learner is
 * to type, so they can start at once; the heading otherwise.
 */
const focusStepOf = (model: SessionModel) =>
  model._tag === "Playing" &&
  currentIntroduction(model) === undefined &&
  model.exercise.game._tag === "TypeAnswer"
    ? HtmlCommand.focus(AnswerInput, () => Component.noop)
    : focusStep;

const playing = (model: SessionModel, f: (model: PlayingModel) => SessionModel): SessionModel =>
  model._tag === "Playing" ? f(model) : model;

const currentIntroduction = (model: PlayingModel): Introduction | undefined =>
  model.exercise.introductions[model.introductionsSeen];

/** Whether the Exercise is a Recall Game: one Tip explains them all. */
const isRecallGame = (model: PlayingModel) => recallGames.has(model.exercise.game._tag);

/** Whether the Session is a Rumble: only a Rumble's Progress carries Lives. */
const isRumble = (model: PlayingModel) => model.progress.lives !== undefined;

/**
 * The Tips the step on screen explains: a Rumble's Lives, the Introduction
 * card, or a Recall Game. The app shows each the first time only.
 */
const stepTips = (model: SessionModel) =>
  model._tag !== "Playing"
    ? []
    : [
        ...(isRumble(model) ? [SessionEvents.ReachedTip({ tip: "rumble" })] : []),
        ...(currentIntroduction(model) !== undefined
          ? [SessionEvents.ReachedTip({ tip: "introduction" })]
          : isRecallGame(model) && model.answered === null
            ? [SessionEvents.ReachedTip({ tip: "recall-game" })]
            : []),
      ];

/**
 * Tells one answer from the next, Retries of the same Exercise included, so
 * its Mastered burst, Run beat and XP fly-up each play afresh.
 */
const answerKey = (model: PlayingModel) => `${model.sessionId}-${model.progress.answered}`;

/** Whether the Learner can pick an option right now. */
const canPick = (model: PlayingModel) =>
  currentIntroduction(model) === undefined &&
  model.picked === null &&
  model.pairingLog === null &&
  model.answered === null;

export const SessionNoDeps = Html.component({
  name: "Session",
  props: SessionProps,
  model: SessionModel,
  message: SessionMessage,
  events: SessionEvents,
}).make({
  init: ($) =>
    $.set(SessionModel.cases.Starting.make({})).run(
      StartSession.make({
        learnerId: $.props.learnerId,
        courseId: $.props.courseId,
        lessonId: $.props.lessonId,
        kind: $.props.kind,
      }),
    ),
  update: {
    SucceededStartSession: ($, { started }) => {
      const model = SessionModel.cases.Playing.make({
        sessionId: started.sessionId,
        exercise: started.exercise,
        progress: started.progress,
        introductionsSeen: 0,
        picked: null,
        pairingLog: null,
        answered: null,
        failedToSubmit: false,
        replacedLostSession: $.model._tag === "Playing" && $.model.replacedLostSession,
        // A new Session, even one replacing a lost Session, starts its Run from 0.
        run: 0,
        // A replaced Session carries on the mistakes the Learner was on.
        wrongInARow: $.model._tag === "Playing" ? $.model.wrongInARow : 0,
        masteredBurst: false,
        quitting: false,
      });
      return $.set(model)
        .run(focusStepOf(model))
        .emit(...stepTips(model));
    },
    FailedStartSession: ($) => $.set(SessionModel.cases.FailedToStart.make({})).run(focusStep),
    FoundLessonLocked: ($) => $.set(SessionModel.cases.LessonLocked.make({})).run(focusStep),
    FoundNothingToPractise: ($) =>
      $.set(SessionModel.cases.NothingToPractise.make({})).run(focusStep),
    ClickedRetryStart: ($) =>
      $.set(SessionModel.cases.Starting.make({})).run(
        StartSession.make({
          learnerId: $.props.learnerId,
          courseId: $.props.courseId,
          lessonId: $.props.lessonId,
          kind: $.props.kind,
        }),
      ),
    ClickedContinueIntroduction: ($) => {
      const model = playing($.model, (model) => ({
        ...model,
        introductionsSeen: model.introductionsSeen + 1,
      }));
      return $.set(model)
        .run(focusStepOf(model))
        .emit(...stepTips(model));
    },
    PickedOption: ($, { optionId }) => {
      const model = $.model;
      if (model._tag !== "Playing" || !canPick(model)) return $.model;
      return $.set({ ...model, picked: optionId, failedToSubmit: false }).run(
        SubmitAnswer.make({
          sessionId: model.sessionId,
          exerciseId: model.exercise.id,
          answer: { _tag: "MultipleChoice", optionId },
        }),
      );
    },
    SubmittedTypedAnswer: ($, { text }) => {
      const model = $.model;
      if (model._tag !== "Playing" || !canPick(model)) return $.model;
      return $.set({ ...model, picked: text, failedToSubmit: false }).run(
        SubmitAnswer.make({
          sessionId: model.sessionId,
          exerciseId: model.exercise.id,
          answer: { _tag: "TypeAnswer", text },
        }),
      );
    },
    PickedPlace: ($, { place }) => {
      const model = $.model;
      if (model._tag !== "Playing" || !canPick(model)) return $.model;
      return $.set({ ...model, picked: place, failedToSubmit: false }).run(
        SubmitAnswer.make({
          sessionId: model.sessionId,
          exerciseId: model.exercise.id,
          answer: { _tag: "PickOnMap", place },
        }),
      );
    },
    PlacedOnTimeline: ($, { position }) => {
      const model = $.model;
      if (model._tag !== "Playing" || !canPick(model)) return $.model;
      return $.set({ ...model, picked: String(position), failedToSubmit: false }).run(
        SubmitAnswer.make({
          sessionId: model.sessionId,
          exerciseId: model.exercise.id,
          answer: { _tag: "PlaceOnTimeline", position },
        }),
      );
    },
    PickedCell: ($, { number }) => {
      const model = $.model;
      if (model._tag !== "Playing" || !canPick(model)) return $.model;
      return $.set({ ...model, picked: String(number), failedToSubmit: false }).run(
        SubmitAnswer.make({
          sessionId: model.sessionId,
          exerciseId: model.exercise.id,
          answer: { _tag: "PlaceInPeriodicTable", number },
        }),
      );
    },
    PickedPart: ($, { part }) => {
      const model = $.model;
      if (model._tag !== "Playing" || !canPick(model)) return $.model;
      return $.set({ ...model, picked: part, failedToSubmit: false }).run(
        SubmitAnswer.make({
          sessionId: model.sessionId,
          exerciseId: model.exercise.id,
          answer: { _tag: "PlaceOnDiagram", part },
        }),
      );
    },
    CompletedPairs: ($, { attempts }) => {
      const model = $.model;
      if (model._tag !== "Playing" || !canPick(model)) return $.model;
      return $.set({ ...model, pairingLog: attempts, failedToSubmit: false }).run(
        SubmitAnswer.make({
          sessionId: model.sessionId,
          exerciseId: model.exercise.id,
          answer: { _tag: "MatchPairs", attempts },
        }),
      );
    },
    // The pairs can't be found again once locked in, so a failed send is retried as is.
    ClickedResendPairs: ($) => {
      const model = $.model;
      if (model._tag !== "Playing" || model.pairingLog === null || !model.failedToSubmit) {
        return $.model;
      }
      return $.set({ ...model, failedToSubmit: false }).run(
        SubmitAnswer.make({
          sessionId: model.sessionId,
          exerciseId: model.exercise.id,
          answer: { _tag: "MatchPairs", attempts: model.pairingLog },
        }),
      );
    },
    SucceededSubmitAnswer: ($, { answered }) => {
      const model = $.model;
      if (model._tag !== "Playing" || model.quitting) return model;
      const right = answered.feedback.verdict === "correct";
      const mastered = masteredNames(answered.feedback).length > 0;
      const milestone = answered.feedback.runMilestone;
      const wrongInARow = right ? 0 : model.wrongInARow + 1;
      const cue: LoloCue | null =
        right && isRightRunMilestone(answered.feedback.run)
          ? { moment: "rightRun", count: answered.feedback.run }
          : !right && isWrongRunMilestone(wrongInARow)
            ? { moment: "wrongRun", count: wrongInARow }
            : null;
      return $.set({
        ...model,
        answered,
        progress: answered.next.progress,
        run: answered.feedback.run,
        wrongInARow,
        masteredBurst: mastered,
      })
        .run(
          HtmlCommand.focus(ContinueButton, () => Component.noop),
          ...playSound($.props.muted, right ? "right" : "wrong"),
          ...(mastered ? playSound($.props.muted, "mastered") : []),
          ...(milestone === null
            ? []
            : playSound($.props.muted, "runMilestone", milestonePitch(milestone))),
        )
        .emit(
          ...(cue === null ? [] : [SessionEvents.ReachedLoloMoment({ cue })]),
          // A wrong answer comes back as a Retry, but for a Rumble: the first one gets its Tip.
          ...(right || isRumble(model) ? [] : [SessionEvents.ReachedTip({ tip: "retry" })]),
        );
    },
    LostSession: ($) =>
      $.model._tag === "Playing" && $.model.quitting
        ? $.model
        : // Stays on screen, so the notice lands in a live region that is already there.
          $.set(playing($.model, (model) => ({ ...model, replacedLostSession: true }))).run(
            StartSession.make({
              learnerId: $.props.learnerId,
              courseId: $.props.courseId,
              lessonId: $.props.lessonId,
              kind: $.props.kind,
            }),
          ),
    FailedSubmitAnswer: ($) =>
      $.set(playing($.model, (model) => ({ ...model, picked: null, failedToSubmit: true }))),
    ClickedContinue: ($) => {
      const model = $.model;
      if (model._tag !== "Playing" || model.answered === null) return $.model;
      const { next } = model.answered;
      if (next._tag === "Finished") {
        return $.emit(SessionEvents.Finished({ summary: next.summary }));
      }
      const upcoming: SessionModel = {
        ...model,
        exercise: next.exercise,
        progress: next.progress,
        introductionsSeen: 0,
        picked: null,
        pairingLog: null,
        answered: null,
        failedToSubmit: false,
        replacedLostSession: false,
        masteredBurst: false,
      };
      return $.set(upcoming)
        .run(focusStepOf(upcoming))
        .emit(...stepTips(upcoming));
    },
    EndedMasteredBurst: ($) =>
      $.set(playing($.model, (model) => ({ ...model, masteredBurst: false }))),
    ClickedLeave: ($) => $.emit(SessionEvents.RequestedLeave()),
    // Quitting a Rumble ends it on the server, which sums it up like one out of Lives.
    ClickedQuitRumble: ($) => {
      const model = $.model;
      if (model._tag !== "Playing") return $.emit(SessionEvents.RequestedLeave());
      if (model.quitting) return model;
      // The last answer has ended it already: its summary is here.
      const next = model.answered?.next;
      if (next?._tag === "Finished")
        return $.emit(SessionEvents.Finished({ summary: next.summary }));
      return $.set({ ...model, quitting: true }).run(
        QuitRumble.make({ sessionId: model.sessionId }),
      );
    },
    SucceededQuitRumble: ($, { summary }) => $.emit(SessionEvents.Finished({ summary })),
    // Its answers count already: leaving reloads the Course progress they moved.
    FailedQuitRumble: ($) => $.emit(SessionEvents.RequestedLeave()),
    ClickedMute: ($) => $.emit(SessionEvents.ToggledMute()),
  },
  subscriptions: ({ model, props }) => [
    !props.tipShown &&
      model._tag === "Playing" &&
      canPick(model) &&
      model.exercise.game._tag === "MultipleChoice" &&
      HtmlSubscription.shortcuts(
        model.exercise.game.options.map((option, index) => ({
          key: String(index + 1),
          message: SessionMessage.PickedOption({ optionId: option.id }),
        })),
      ),
    model._tag === "Playing" &&
      model.masteredBurst &&
      Subscription.make("masteredBurstTimeout", answerKey(model), () =>
        Stream.fromEffect(
          Effect.sleep(masteredBurstDuration).pipe(Effect.as(SessionMessage.EndedMasteredBurst())),
        ),
      ),
  ],
  view: (h, model) => {
    switch (model._tag) {
      // The header shows at once, so the Lesson card picked grows into it.
      case "Starting":
        return h.div
          .class("screen session")
          .attrs(courseTheme(h.props.color))
          .children(
            SessionHeader(h, h.props, null),
            h.div
              .class("screen screen-centered")
              .children(h.p.attrs({ role: "status" }).children("Préparation de la session…")),
          );
      case "FailedToStart":
        return h.div
          .class("screen screen-centered")
          .children(
            h.h1
              .ref(StepHeading)
              .class("title")
              .attr("tabindex", "-1")
              .children("La session n’a pas pu démarrer"),
            h.p.class("lead").children("Vérifie ta connexion, puis réessaie."),
            h.div
              .class("actions")
              .children(
                h.button
                  .class("button button-primary")
                  .attr("type", "button")
                  .on("click", SessionMessage.ClickedRetryStart())
                  .children("Réessayer"),
                h.button
                  .class("button button-secondary")
                  .attr("type", "button")
                  .on("click", SessionMessage.ClickedLeave())
                  .children("Revenir à l’accueil"),
              ),
          );
      case "LessonLocked":
        return h.div.class("screen screen-centered").children(
          h.h1
            .ref(StepHeading)
            .class("title")
            .attr("tabindex", "-1")
            .children("Cette leçon est verrouillée"),
          h.p
            .class("lead")
            .children("Termine d’abord les leçons qui l’ouvrent : l’accueil te montre lesquelles."),
          h.div.class("actions").children(
            // Leaving reloads the Course progress, so the home shows the Lesson Locked.
            h.button
              .class("button button-primary")
              .attr("type", "button")
              .on("click", SessionMessage.ClickedLeave())
              .children("Revenir à l’accueil"),
          ),
        );
      case "NothingToPractise":
        return h.div
          .class("screen screen-centered")
          .attrs(courseTheme(h.props.color))
          .children(
            LoloScene(h, { scene: "nothing-to-practise" }),
            h.h1
              .ref(StepHeading)
              .class("title")
              .attr("tabindex", "-1")
              .children("Rien à réviser\u202f!"),
            h.p
              .class("lead")
              .children(
                "Tes points faibles sont tous rattrapés. Lolo en profite pour faire la planche.",
              ),
            h.div
              .class("actions")
              .children(
                h.button
                  .class("button button-primary")
                  .attr("type", "button")
                  .on("click", SessionMessage.ClickedLeave())
                  .children("Revenir à l’accueil"),
              ),
          );
      case "Playing": {
        const introduction = currentIntroduction(model);
        return h.div
          .class("screen session")
          .attrs(courseTheme(h.props.color))
          .children(
            SessionHeader(h, h.props, model),
            // Rendered before it has text, so screen readers announce what lands in it.
            h.div
              .class("session-notice")
              .attrs({ role: "status" })
              .children(
                model.replacedLostSession &&
                  h.p.children("Ta session a été interrompue. Une nouvelle session commence."),
              ),
            introduction !== undefined
              ? IntroductionCard(h, {
                  introduction,
                  heading: h.h1
                    .ref(StepHeading)
                    .class("step-heading")
                    .attr("tabindex", "-1")
                    .children(introduction.heading),
                  onContinue: SessionMessage.ClickedContinueIntroduction(),
                })
              : GameStep(h, model),
          );
      }
    }
  },
});

export const Session = SessionNoDeps.pipe(
  Component.provide([StartSession.layer, SubmitAnswer.layer, QuitRumble.layer, PlaySound.layer]),
);

/**
 * The way out (for a Rumble under way, quitting it), the Session's progress (an empty track while it starts), the
 * Run meter (cold while it starts) and the sound toggle. It takes the place of
 * the Lesson's card as the Session slides in.
 */
const SessionHeader = (
  h: Html.H<typeof SessionMessage.Type>,
  props: typeof SessionProps.Type,
  model: PlayingModel | null,
) =>
  h.header
    .class("session-header")
    .style(props.lessonId === null ? {} : lessonTransition(props.lessonId))
    .children(
      // Once started, a Rumble is quit: it ends with its summary rather than just closing.
      props.kind === "Rumble" && model !== null
        ? h.button
            .class("icon-button")
            .attrs({ type: "button", "aria-label": "Quitter le Rumble" })
            .attr("aria-disabled", model.quitting ? "true" : "false")
            .on("click", SessionMessage.ClickedQuitRumble())
            .children(Icon(h, "cross"))
        : h.button
            .class("icon-button")
            .attrs({ type: "button", "aria-label": "Quitter la session" })
            .on("click", SessionMessage.ClickedLeave())
            .children(Icon(h, "cross")),
      model === null
        ? h.div
            .class("progress")
            .attr("aria-hidden", "true")
            .children(h.div.class("progress-track"))
        : ProgressBar(h, model.progress),
      model?.progress.lives !== undefined && LivesMeter(h, model.progress.lives),
      model === null
        ? RunMeter(h, 0, null, "starting")
        : RunMeter(h, model.run, model.answered?.feedback.runMilestone ?? null, answerKey(model)),
      MuteToggle(h, props.muted, SessionMessage.ClickedMute()),
    );

const ProgressBar = <M>(h: Html.H<M>, progress: typeof SessionProgress.Type) => {
  const total = progress.answered + progress.remaining;
  return Progress(h, {
    props: {
      value: progress.answered,
      max: total,
      valueText: `${progress.answered} sur ${total}`,
    },
    view: (bar) =>
      bar.root(h.div.class("progress")).children(
        bar.label(h.span.class("visually-hidden")).children("Progression de la session"),
        bar.track(h.div.class("progress-track")).children(
          bar.indicator(h.div.class("progress-indicator")).children(
            // Keyed by the answers given, so it mounts and glints once per step forward.
            progress.answered > 0 &&
              h.span
                .key(`glint-${progress.answered}`)
                .class("progress-glint")
                .attr("aria-hidden", "true"),
          ),
        ),
      ),
  });
};

/**
 * Names a flag or map option by its number: its country would give the
 * answer away. The number is shown on the option too, so everyone can refer to it.
 */
const pictureOptionName = (face: Face, index: number) =>
  `${face._tag === "Map" ? "Carte" : "Drapeau"} ${index + 1}`;

/** What to call a Face while the Learner is asked to identify it. */
const promptAlt = (face: Face) =>
  face._tag === "Map"
    ? `Carte\u00a0: ${face.map === "world" ? "pays" : "lieu"} à identifier`
    : "Drapeau à identifier";

/** The ID of an Exercise's heading, so a field can point at the instruction it answers. */
const instructionId = "exercise-instruction";

/** The heading of an Exercise: its instruction, marked when it is a Review. */
const StepTitle = (h: Html.H<typeof SessionMessage.Type>, model: PlayingModel) =>
  h.h1
    .ref(StepHeading)
    .class("step-heading")
    .attrs({
      id: instructionId,
      tabindex: "-1",
      // The instruction asks for an answer with no options to pick from.
      ...(isRecallGame(model) ? tipAnchor("recall-game") : {}),
    })
    .children(
      // Inside the heading, so it is read out when focus lands on the Exercise.
      model.exercise.review && h.span.class("tag").children("Révision"),
      model.exercise.review && " ",
      model.exercise.game.instruction,
    );

/** The Exercise's Game, played with the view made for it. */
const GameStep = (h: Html.H<typeof SessionMessage.Type>, model: PlayingModel) => {
  const game = model.exercise.game;
  switch (game._tag) {
    case "MultipleChoice":
      return MultipleChoice(h, model);
    case "MatchPairs":
      return MatchPairsStep(h, model, game);
    case "TypeAnswer":
      return TypeAnswer(h, {
        exerciseId: model.exercise.id,
        game,
        heading: StepTitle(h, model),
        instructionId,
        locked: !canPick(model),
        verdict: model.answered?.feedback.verdict ?? null,
        onSubmit: (text) => SessionMessage.SubmittedTypedAnswer({ text }),
        footer: FeedbackFooter(h, model, (face) => (face._tag === "Text" ? face.text : "")),
      });
    case "PickOnMap":
      return PickOnMapStep(h, model, game);
    case "PlaceOnTimeline":
      return TimelineStep(h, model, game);
    case "PlaceInPeriodicTable":
      return PlaceInPeriodicTableStep(h, model, game);
    case "PlaceOnDiagram":
      return PlaceOnDiagramStep(h, model, game);
  }
};

const resendAfterValidating =
  "Ta réponse n’a pas pu être envoyée. Vérifie ta connexion et valide à nouveau.";

/** What to do when an answer could not be sent, by how the Game takes answers. */
const resendHints: Record<Exercise["game"]["_tag"], string> = {
  MultipleChoice: "Ta réponse n’a pas pu être envoyée. Vérifie ta connexion et choisis à nouveau.",
  MatchPairs: "Tes paires n’ont pas pu être envoyées. Vérifie ta connexion, puis renvoie-les.",
  TypeAnswer: resendAfterValidating,
  PickOnMap: resendAfterValidating,
  PlaceOnTimeline: resendAfterValidating,
  PlaceInPeriodicTable: resendAfterValidating,
  PlaceOnDiagram: resendAfterValidating,
};

const MultipleChoice = (h: Html.H<typeof SessionMessage.Type>, model: PlayingModel) => {
  const { game } = model.exercise;
  if (game._tag !== "MultipleChoice") return null;
  const feedback = model.answered?.feedback ?? null;
  const solution = feedback?.solution._tag === "MultipleChoice" ? feedback.solution.optionId : null;
  const solutionIndex = game.options.findIndex((option) => option.id === solution);
  const locked = !canPick(model);
  const pictureOptions = game.options.every((option) => option.face._tag !== "Text");
  return h.div.class("step").children(
    h.div.class("step-body").children(
      StepTitle(h, model),
      h.div.class("prompt").children(FaceView(h, game.prompt, { alt: promptAlt(game.prompt) })),
      h.ol
        .class("options")
        .attr("data-layout", pictureOptions ? "pictures" : undefined)
        .children(
          ...game.options.map((option, index) => {
            const isSolution = option.id === solution;
            const isWrongPick = feedback !== null && option.id === model.picked && !isSolution;
            return h.li.key(option.id).children(
              h.button
                .class("option")
                .attrs({
                  type: "button",
                  "aria-keyshortcuts": String(index + 1),
                  "data-state": isSolution ? "correct" : isWrongPick ? "wrong" : undefined,
                  "data-picked": option.id === model.picked ? "" : undefined,
                })
                .disabled(locked)
                .on("click", SessionMessage.PickedOption({ optionId: option.id }))
                .children(
                  h.kbd
                    .class("option-key")
                    .attr("aria-hidden", "true")
                    .children(String(index + 1)),
                  h.span
                    .class("option-label")
                    .children(
                      FaceView(h, option.face, { alt: pictureOptionName(option.face, index) }),
                    ),
                  isSolution && Icon(h, "check"),
                  isSolution && h.span.class("visually-hidden").children("(bonne réponse)"),
                  isWrongPick && Icon(h, "cross"),
                  isWrongPick && h.span.class("visually-hidden").children("(ta réponse)"),
                ),
            );
          }),
        ),
    ),
    FeedbackFooter(h, model, (face) =>
      face._tag === "Text" ? face.text : pictureOptionName(face, solutionIndex).toLowerCase(),
    ),
  );
};

const MatchPairsStep = (
  h: Html.H<typeof SessionMessage.Type>,
  model: PlayingModel,
  game: Extract<Exercise["game"], { _tag: "MatchPairs" }>,
) =>
  h.div.class("step").children(
    h.div.class("step-body").children(
      StepTitle(h, model),
      MatchPairs(h, {
        key: model.exercise.id,
        props: { game, locked: model.pairingLog !== null || model.answered !== null },
        onEmit: { Completed: ({ attempts }) => SessionMessage.CompletedPairs({ attempts }) },
      }),
    ),
    // The pairs on the board show the correct answer.
    FeedbackFooter(h, model, () => ""),
  );

const PickOnMapStep = (
  h: Html.H<typeof SessionMessage.Type>,
  model: PlayingModel,
  game: Extract<Exercise["game"], { _tag: "PickOnMap" }>,
) => {
  const solution = model.answered?.feedback.solution;
  const result =
    solution?._tag === "PickOnMap" && model.picked !== null
      ? { solution: solution.place, picked: model.picked }
      : null;
  return h.div.class("step").children(
    h.div.class("step-body").children(
      StepTitle(h, model),
      h.div.class("prompt").children(FaceView(h, game.prompt, { alt: "" })),
      // A fresh map for the feedback, framed on the correct Place and the pick.
      PickOnMap(h, {
        key: result === null ? model.exercise.id : `${model.exercise.id}-feedback`,
        props: { map: game.map, locked: !canPick(model), result },
        onEmit: { Picked: ({ place }) => SessionMessage.PickedPlace({ place }) },
      }),
    ),
    FeedbackFooter(h, model, () =>
      game.map === "world" ? "le pays en vert sur la carte" : "en vert sur la carte",
    ),
  );
};

const TimelineStep = (
  h: Html.H<typeof SessionMessage.Type>,
  model: PlayingModel,
  game: Extract<Exercise["game"], { _tag: "PlaceOnTimeline" }>,
) => {
  const feedback = model.answered?.feedback;
  return Timeline(h, {
    exerciseId: model.exercise.id,
    game,
    heading: StepTitle(h, model),
    locked: !canPick(model),
    picked: model.picked === null ? null : Number(model.picked),
    result:
      feedback?.solution._tag === "PlaceOnTimeline"
        ? { position: feedback.solution.position, date: feedback.correctAnswer }
        : null,
    onSubmit: (position) => SessionMessage.PlacedOnTimeline({ position }),
    footer: FeedbackFooter(h, model, (face) => (face._tag === "Text" ? face.text : "")),
  });
};

const PlaceInPeriodicTableStep = (
  h: Html.H<typeof SessionMessage.Type>,
  model: PlayingModel,
  game: Extract<Exercise["game"], { _tag: "PlaceInPeriodicTable" }>,
) => {
  const solution = model.answered?.feedback.solution;
  const result =
    solution?._tag === "PlaceInPeriodicTable" && model.picked !== null
      ? { solution: solution.number, picked: Number(model.picked) }
      : null;
  return h.div.class("step").children(
    h.div.class("step-body").children(
      StepTitle(h, model),
      h.div.class("prompt").children(FaceView(h, game.prompt, { alt: "" })),
      PeriodicTable(h, {
        key: model.exercise.id,
        props: { locked: !canPick(model), result },
        onEmit: { Picked: ({ number }) => SessionMessage.PickedCell({ number }) },
      }),
    ),
    FeedbackFooter(h, model, (face) =>
      face._tag === "PeriodicTable" ? `${placeLabel(face.number)}, en vert dans le tableau` : "",
    ),
  );
};

const PlaceOnDiagramStep = (
  h: Html.H<typeof SessionMessage.Type>,
  model: PlayingModel,
  game: Extract<Exercise["game"], { _tag: "PlaceOnDiagram" }>,
) => {
  const solution = model.answered?.feedback.solution;
  const result =
    solution?._tag === "PlaceOnDiagram" && model.picked !== null
      ? { solution: solution.part, picked: model.picked }
      : null;
  return h.div.class("step").children(
    h.div.class("step-body").children(
      StepTitle(h, model),
      h.div.class("prompt").children(FaceView(h, game.prompt, { alt: "" })),
      PlaceOnDiagram(h, {
        key: model.exercise.id,
        props: { diagram: game.diagram, locked: !canPick(model), result },
        onEmit: { Picked: ({ part }) => SessionMessage.PickedPart({ part }) },
      }),
    ),
    FeedbackFooter(h, model, (face) =>
      face._tag === "Diagram"
        ? `${diagramPart(face.diagram, face.part)?.label ?? ""}, en vert sur le schéma`
        : "",
    ),
  );
};

/** The Concept's name as the Feedback reads it, e.g. "France (drapeau)". */
const conceptName = (model: PlayingModel, conceptId: string): string =>
  model.answered?.feedback.masteryChanges.find((change) => change.conceptId === conceptId)?.name ??
  conceptId;

/** Lolo's face on the banner: a cheer when a Concept is Mastered, a pout when wrong. */
const bannerLolo = (feedback: Feedback) =>
  feedback.verdict === "wrong"
    ? "sad"
    : feedback.masteryChanges.some((change) => change.became === "Mastered")
      ? "celebrating"
      : "happy";

/**
 * The feedback banner under an Exercise: once answered, a green or red pond
 * rises from the bottom, its top a ripple of water with Lolo peeking out of it
 * among bubbles, then a short verdict, the right answer and what it means when
 * wrong, and the button to go on. `answerText` names the
 * correct answer in words.
 */
const FeedbackFooter = (
  h: Html.H<typeof SessionMessage.Type>,
  model: PlayingModel,
  answerText: (face: Face) => string,
) => {
  const feedback = model.answered?.feedback ?? null;
  const pairs = model.exercise.game._tag === "MatchPairs";
  return h.div
    .class("step-footer feedback")
    .attrs({
      "data-verdict": feedback?.verdict,
      ...(feedback?.verdict === "wrong" ? tipAnchor("retry") : {}),
    })
    .children(
      feedback !== null &&
        h.div
          .key(`lolo-${answerKey(model)}`)
          .class("feedback-lolo")
          .attr("aria-hidden", "true")
          .children(
            Lolo(h, { expression: bannerLolo(feedback), size: "small" }),
            // A few bubbles from Lolo's pond, rising beside it.
            ...[0, 1, 2].map((i) => h.span.class("feedback-bubble").attr("style", `--i: ${i}`)),
          ),
      // Rendered before it has text, so screen readers announce what lands in it.
      h.div
        .attrs({ role: "status" })
        .class("feedback-message")
        .children(
          feedback !== null &&
            h.p.class("feedback-verdict").children(
              h.span
                .class("feedback-badge")
                .children(Icon(h, feedback.verdict === "correct" ? "check" : "cross")),
              feedback.verdict === "correct"
                ? "Bravo\u202f!"
                : pairs
                  ? "Presque\u202f!"
                  : "Oups\u202f!",
              // Keyed, so each fly-up mounts and plays afresh.
              feedback.xpEarned > 0 &&
                h.span
                  .key(`xp-fly-${answerKey(model)}`)
                  .class("xp-fly")
                  .children(`+${feedback.xpEarned}\u00a0XP`),
            ),
          feedback?.runMilestone != null &&
            h.p
              .class("visually-hidden")
              .children(
                `Série de ${feedback.runMilestone.run}\u00a0: +${feedback.runMilestone.bonus}\u00a0XP en bonus`,
              ),
          feedback !== null &&
            pairs &&
            h.p
              .class("feedback-detail")
              .children(
                feedback.verdict === "correct"
                  ? "Toutes les paires du premier coup."
                  : "Celles que tu as ratées reviendront à la fin de la session.",
              ),
          feedback !== null &&
            !pairs &&
            feedback.verdict === "wrong" &&
            h.p
              .class("feedback-answer")
              .children(
                h.span.class("feedback-answer-label").children("Bonne réponse\u00a0:"),
                " ",
                h.strong.children(answerText(feedback.correctAnswer)),
              ),
          feedback?.watchSpelling !== undefined &&
            h.p
              .class("feedback-detail")
              .children(`Attention à l’orthographe\u00a0: ${feedback.watchSpelling}`),
          // Under the correct answer and any spelling note. In match pairs
          // several Concepts can be wrong, so each says which it describes.
          ...(feedback === null ? [] : feedback.descriptions).map(({ conceptId, description }) =>
            h.p
              .class("feedback-description")
              .children(
                pairs && h.strong.children(`${conceptName(model, conceptId)}\u00a0: `),
                description,
              ),
          ),
          ...(feedback?.masteryChanges ?? []).map(
            (change) =>
              change.became !== null &&
              h.p
                .class("feedback-detail feedback-status")
                .attr("data-became", change.became)
                .children(
                  change.became === "Mastered" && Icon(h, "star"),
                  change.became === "Mastered"
                    ? `Maîtrise atteinte\u00a0: ${change.name}`
                    : `À retravailler\u00a0: ${change.name}`,
                ),
          ),
          model.failedToSubmit &&
            h.p.class("feedback-detail").children(resendHints[model.exercise.game._tag]),
        ),
      feedback !== null &&
        model.masteredBurst &&
        MasteredBurst(h, answerKey(model), masteredNames(feedback)),
      pairs &&
        model.failedToSubmit &&
        h.button
          .class("button button-primary")
          .attr("type", "button")
          .on("click", SessionMessage.ClickedResendPairs())
          .children("Renvoyer"),
      feedback !== null &&
        h.button
          .ref(ContinueButton)
          .class("button button-primary")
          .attr("type", "button")
          .on("click", SessionMessage.ClickedContinue())
          .children("Continuer"),
    );
};
