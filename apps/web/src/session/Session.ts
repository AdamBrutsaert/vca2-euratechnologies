import { Command, Component, UiSchema } from "@effect/ui";
import { Html, HtmlCommand, HtmlSubscription } from "@effect/ui/html";
import { Progress } from "@effect/ui-kit";
import {
  Answer,
  AnsweredExercise,
  Api,
  Exercise,
  type Introduction,
  PairingAttempt,
  Progress as SessionProgress,
  SessionSummary,
  StartedSession,
} from "@vca2/contracts";
import { Effect, Schema } from "effect";
import { HttpApiClient } from "effect/http-api";
import { FaceView } from "../components/FaceView.ts";
import { Icon } from "../components/Icon.ts";
import { MatchPairs } from "./MatchPairs.ts";

const Playing = {
  sessionId: Schema.String,
  exercise: Exercise,
  progress: SessionProgress,
  /** How many of the Exercise's Introductions the Learner has moved past. */
  introductionsSeen: Schema.Int,
  /** The option sent and waiting for its feedback. */
  picked: Schema.NullOr(Schema.String),
  /** In match pairs, the pairing log sent and waiting for its feedback, or to send again. */
  pairingLog: Schema.NullOr(Schema.Array(PairingAttempt)),
  answered: Schema.NullOr(AnsweredExercise),
  failedToSubmit: Schema.Boolean,
  /** The server lost the previous Session (e.g. on a restart), so this one replaced it. */
  replacedLostSession: Schema.Boolean,
};

export const SessionModel = Schema.TaggedUnion({
  Starting: {},
  FailedToStart: {},
  Playing,
});
export type SessionModel = typeof SessionModel.Type;
type PlayingModel = Extract<SessionModel, { _tag: "Playing" }>;

export const SessionProps = Schema.Struct({ learnerId: Schema.String });

export const SessionMessage = UiSchema.TaggedEnum({
  SucceededStartSession: { started: StartedSession },
  FailedStartSession: {},
  ClickedRetryStart: {},
  ClickedContinueIntroduction: {},
  PickedOption: { optionId: Schema.String },
  CompletedPairs: { attempts: Schema.Array(PairingAttempt) },
  ClickedResendPairs: {},
  SucceededSubmitAnswer: { answered: AnsweredExercise },
  FailedSubmitAnswer: {},
  LostSession: {},
  ClickedContinue: {},
  ClickedLeave: {},
});

export const SessionEvents = UiSchema.TaggedEnum({
  Finished: { summary: SessionSummary },
  RequestedLeave: {},
});

export class StartSession extends Command.Service<StartSession>()("session/StartSession", {
  args: { learnerId: Schema.String },
  success: SessionMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ learnerId }) =>
        client.sessions.start({ payload: { learnerId } }).pipe(
          Effect.match({
            onSuccess: (started) => SessionMessage.SucceededStartSession({ started }),
            onFailure: () => SessionMessage.FailedStartSession(),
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
        client.sessions.answer({ params: { sessionId }, payload: { exerciseId, answer } }).pipe(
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

/** The heading of whatever step is on screen; focus moves to it on each step. */
const StepHeading = Html.ref("Session.stepHeading", "h1");
const ContinueButton = Html.ref("Session.continue", "button");

const focusStep = HtmlCommand.focus(StepHeading, () => Component.noop);

const playing = (model: SessionModel, f: (model: PlayingModel) => SessionModel): SessionModel =>
  model._tag === "Playing" ? f(model) : model;

const currentIntroduction = (model: PlayingModel): Introduction | undefined =>
  model.exercise.introductions[model.introductionsSeen];

/** Whether the Learner can pick an option right now. */
const canPick = (model: PlayingModel) =>
  currentIntroduction(model) === undefined &&
  model.picked === null &&
  model.pairingLog === null &&
  model.answered === null;

const submit = (model: PlayingModel, answer: Answer) =>
  SubmitAnswer.make({ sessionId: model.sessionId, exerciseId: model.exercise.id, answer });

export const SessionNoDeps = Html.component({
  name: "Session",
  props: SessionProps,
  model: SessionModel,
  message: SessionMessage,
  events: SessionEvents,
}).make({
  init: ($) =>
    $.set(SessionModel.cases.Starting.make({})).run(
      StartSession.make({ learnerId: $.props.learnerId }),
    ),
  update: {
    SucceededStartSession: ($, { started }) =>
      $.set(
        SessionModel.cases.Playing.make({
          sessionId: started.sessionId,
          exercise: started.exercise,
          progress: started.progress,
          introductionsSeen: 0,
          picked: null,
          pairingLog: null,
          answered: null,
          failedToSubmit: false,
          replacedLostSession: $.model._tag === "Playing" && $.model.replacedLostSession,
        }),
      ).run(focusStep),
    FailedStartSession: ($) => $.set(SessionModel.cases.FailedToStart.make({})).run(focusStep),
    ClickedRetryStart: ($) =>
      $.set(SessionModel.cases.Starting.make({})).run(
        StartSession.make({ learnerId: $.props.learnerId }),
      ),
    ClickedContinueIntroduction: ($) =>
      $.set(
        playing($.model, (model) => ({
          ...model,
          introductionsSeen: model.introductionsSeen + 1,
        })),
      ).run(focusStep),
    PickedOption: ($, { optionId }) => {
      const model = $.model;
      if (model._tag !== "Playing" || !canPick(model)) return $.model;
      return $.set({ ...model, picked: optionId, failedToSubmit: false }).run(
        submit(model, { _tag: "MultipleChoice", optionId }),
      );
    },
    CompletedPairs: ($, { attempts }) => {
      const model = $.model;
      if (model._tag !== "Playing" || !canPick(model)) return $.model;
      return $.set({ ...model, pairingLog: attempts, failedToSubmit: false }).run(
        submit(model, { _tag: "MatchPairs", attempts }),
      );
    },
    ClickedResendPairs: ($) => {
      const model = $.model;
      if (model._tag !== "Playing" || model.pairingLog === null || !model.failedToSubmit) {
        return $.model;
      }
      return $.set({ ...model, failedToSubmit: false }).run(
        submit(model, { _tag: "MatchPairs", attempts: model.pairingLog }),
      );
    },
    SucceededSubmitAnswer: ($, { answered }) =>
      $.set(
        playing($.model, (model) => ({ ...model, answered, progress: answered.next.progress })),
      ).run(HtmlCommand.focus(ContinueButton, () => Component.noop)),
    LostSession: ($) =>
      // Stays on screen, so the notice lands in a live region that is already there.
      $.set(playing($.model, (model) => ({ ...model, replacedLostSession: true }))).run(
        StartSession.make({ learnerId: $.props.learnerId }),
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
      return $.set({
        ...model,
        exercise: next.exercise,
        progress: next.progress,
        introductionsSeen: 0,
        picked: null,
        pairingLog: null,
        answered: null,
        failedToSubmit: false,
        replacedLostSession: false,
      }).run(focusStep);
    },
    ClickedLeave: ($) => $.emit(SessionEvents.RequestedLeave()),
  },
  subscriptions: ({ model }) => [
    model._tag === "Playing" &&
      canPick(model) &&
      model.exercise.game._tag === "MultipleChoice" &&
      HtmlSubscription.shortcuts(
        model.exercise.game.options.map((option, index) => ({
          key: String(index + 1),
          message: SessionMessage.PickedOption({ optionId: option.id }),
        })),
      ),
  ],
  view: (h, model) => {
    switch (model._tag) {
      case "Starting":
        return h.div
          .class("screen screen-centered")
          .children(h.p.attrs({ role: "status" }).children("Préparation de la session…"));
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
      case "Playing": {
        const introduction = currentIntroduction(model);
        return h.div.class("screen session").children(
          h.header
            .class("session-header")
            .children(
              h.button
                .class("icon-button")
                .attrs({ type: "button", "aria-label": "Quitter la session" })
                .on("click", SessionMessage.ClickedLeave())
                .children(Icon(h, "cross")),
              ProgressBar(h, model.progress),
            ),
          // Rendered before it has text, so screen readers announce what lands in it.
          h.div
            .class("session-notice")
            .attrs({ role: "status" })
            .children(
              model.replacedLostSession &&
                h.p.children("Ta session a été interrompue. Une nouvelle session commence."),
            ),
          introduction !== undefined
            ? IntroductionCard(h, introduction)
            : model.exercise.game._tag === "MatchPairs"
              ? MatchPairsStep(h, model, model.exercise.game)
              : MultipleChoice(h, model, model.exercise.game),
        );
      }
    }
  },
});

export const Session = SessionNoDeps.pipe(
  Component.provide([StartSession.layer, SubmitAnswer.layer]),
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
      bar
        .root(h.div.class("progress"))
        .children(
          bar.label(h.span.class("visually-hidden")).children("Progression de la session"),
          bar
            .track(h.div.class("progress-track"))
            .children(bar.indicator(h.div.class("progress-indicator"))),
        ),
  });
};

const IntroductionCard = (h: Html.H<typeof SessionMessage.Type>, introduction: Introduction) =>
  h.div.class("step").children(
    h.div.class("step-body").children(
      h.h1
        .ref(StepHeading)
        .class("step-heading")
        .attr("tabindex", "-1")
        .children(introduction.heading),
      h.figure.class("introduction").children(
        // The caption names the country, so the image adds nothing to read out.
        FaceView(h, introduction.fact, { flagAlt: "" }),
        h.figcaption
          .class("introduction-subject")
          .children(FaceView(h, introduction.subject, { flagAlt: "" })),
      ),
    ),
    h.div
      .class("step-footer")
      .children(
        h.button
          .class("button button-primary")
          .attr("type", "button")
          .on("click", SessionMessage.ClickedContinueIntroduction())
          .children("Continuer"),
      ),
  );

/**
 * Names a flag option by its number: its country would give the answer away.
 * The number is shown on the option too, so everyone can refer to it.
 */
const flagOptionName = (index: number) => `Drapeau ${index + 1}`;

type H = Html.H<typeof SessionMessage.Type>;
type GameOf<Tag extends Exercise["game"]["_tag"]> = Extract<Exercise["game"], { _tag: Tag }>;

const ExerciseHeading = (h: H, model: PlayingModel) =>
  h.h1
    .ref(StepHeading)
    .class("step-heading")
    .attr("tabindex", "-1")
    .children(
      // Inside the heading, so it is read out when focus lands on the Exercise.
      model.exercise.review && h.span.class("tag").children("Révision"),
      model.exercise.review && " ",
      model.exercise.game.question,
    );

const MultipleChoice = (h: H, model: PlayingModel, game: GameOf<"MultipleChoice">) => {
  const feedback = model.answered?.feedback ?? null;
  const solution = feedback?.solution._tag === "MultipleChoice" ? feedback.solution.optionId : null;
  const solutionIndex = game.options.findIndex((option) => option.id === solution);
  const locked = !canPick(model);
  const flagOptions = game.options.every((option) => option.face._tag === "Flag");
  return h.div.class("step").children(
    h.div.class("step-body").children(
      ExerciseHeading(h, model),
      h.div.class("prompt").children(FaceView(h, game.prompt, { flagAlt: "Drapeau à identifier" })),
      h.ol
        .class("options")
        .attr("data-layout", flagOptions ? "flags" : undefined)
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
                    .children(FaceView(h, option.face, { flagAlt: flagOptionName(index) })),
                  isSolution && Icon(h, "check"),
                  isSolution && h.span.class("visually-hidden").children("(bonne réponse)"),
                  isWrongPick && Icon(h, "cross"),
                  isWrongPick && h.span.class("visually-hidden").children("(ta réponse)"),
                ),
            );
          }),
        ),
    ),
    FeedbackFooter(h, model, {
      verdicts: { correct: "Bonne réponse", wrong: "Mauvaise réponse" },
      wrongDetail:
        feedback === null
          ? ""
          : `Réponse\u00a0: ${
              feedback.correctAnswer._tag === "Text"
                ? feedback.correctAnswer.text
                : flagOptionName(solutionIndex).toLowerCase()
            }`,
      failedToSubmit:
        "Ta réponse n’a pas pu être envoyée. Vérifie ta connexion et choisis à nouveau.",
    }),
  );
};

const MatchPairsStep = (h: H, model: PlayingModel, game: GameOf<"MatchPairs">) =>
  h.div.class("step").children(
    h.div.class("step-body").children(
      ExerciseHeading(h, model),
      MatchPairs(h, {
        key: model.exercise.id,
        props: { game, locked: model.pairingLog !== null || model.answered !== null },
        onEmit: { Completed: ({ attempts }) => SessionMessage.CompletedPairs({ attempts }) },
      }),
    ),
    FeedbackFooter(h, model, {
      verdicts: {
        correct: "Toutes les paires du premier coup",
        wrong: "Paires trouvées, avec des erreurs",
      },
      wrongDetail: "Celles que tu as ratées reviendront à la fin de la session.",
      failedToSubmit:
        "Tes paires n’ont pas pu être envoyées. Vérifie ta connexion, puis renvoie-les.",
      resend: true,
    }),
  );

/** The verdict, what to remember and the way on, once the answer is graded. */
const FeedbackFooter = (
  h: H,
  model: PlayingModel,
  text: {
    readonly verdicts: Record<"correct" | "wrong", string>;
    readonly wrongDetail: string;
    readonly failedToSubmit: string;
    /** Offers to send the answer again when it failed, as it can't be given again. */
    readonly resend?: boolean;
  },
) => {
  const feedback = model.answered?.feedback ?? null;
  // Rendered before it has text, so screen readers announce what lands in it.
  return h.div
    .class("step-footer feedback")
    .attrs({ "data-verdict": feedback?.verdict })
    .children(
      h.div
        .attrs({ role: "status" })
        .class("feedback-message")
        .children(
          feedback !== null &&
            h.p
              .class("feedback-verdict")
              .children(
                Icon(h, feedback.verdict === "correct" ? "check" : "cross"),
                text.verdicts[feedback.verdict],
              ),
          feedback !== null &&
            feedback.verdict === "wrong" &&
            h.p.class("feedback-detail").children(text.wrongDetail),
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
          model.failedToSubmit && h.p.class("feedback-detail").children(text.failedToSubmit),
        ),
      model.failedToSubmit &&
        text.resend === true &&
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
