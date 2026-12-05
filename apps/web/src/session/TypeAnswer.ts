import type { View } from "@effect/ui";
import { Html } from "@effect/ui/html";
import type { Game, Verdict } from "@vca2/contracts";
import { FaceView } from "../components/FaceView.ts";

type TypeAnswerGame = Extract<Game, { _tag: "TypeAnswer" }>;

/** The answer field, focused when a type the answer Exercise comes up. */
export const AnswerInput = Html.ref("Session.answerInput", "input");

/**
 * The type the answer Game: the prompt, then a field to type the name in.
 * Enter submits. The field and its button sit right under the prompt, so
 * both stay in view above a phone's keyboard.
 */
export const TypeAnswer = <M>(
  h: Html.H<M>,
  options: {
    readonly exerciseId: string;
    readonly game: TypeAnswerGame;
    /** The Exercise's heading, carrying its instruction. */
    readonly heading: View.Content<M>;
    /** The heading's ID: the field is described by the instruction. */
    readonly instructionId: string;
    /** Whether an answer was sent, so the field can no longer change. */
    readonly locked: boolean;
    readonly verdict: Verdict | null;
    readonly onSubmit: (text: string) => M;
    /** The feedback, under the step. */
    readonly footer: View.Content<M>;
  },
) => {
  const { exerciseId, game, heading, instructionId, locked, verdict, onSubmit, footer } = options;
  return h.div.class("step").children(
    h.div.class("step-body").children(
      heading,
      h.div.class("prompt").children(FaceView(h, game.prompt, { alt: "Drapeau à identifier" })),
      // Keyed by Exercise, so a new Exercise starts with an empty field.
      h.form
        .key(exerciseId)
        .class("typed-answer")
        .attr("novalidate", "")
        .on("submit", ({ fields }) => {
          const text = fields["answer"]?.trim() ?? "";
          return locked || text === "" ? undefined : onSubmit(text);
        })
        .children(
          h.label
            .class("typed-answer-label")
            .attr("for", `answer-${exerciseId}`)
            .children("Ta réponse"),
          h.div.class("typed-answer-row").children(
            h.input
              .ref(AnswerInput)
              .class("typed-answer-input")
              .attrs({
                id: `answer-${exerciseId}`,
                name: "answer",
                type: "text",
                autocomplete: "off",
                autocapitalize: "words",
                autocorrect: "off",
                spellcheck: "false",
                enterkeyhint: "go",
                "aria-describedby": instructionId,
                readonly: locked ? "" : undefined,
                "data-verdict": verdict ?? undefined,
              }),
            // Once the feedback is in, Continuer in the footer is the one action left.
            verdict === null &&
              h.button
                .class("button button-primary")
                .attrs({ type: "submit", "aria-disabled": locked ? "true" : undefined })
                .children("Valider"),
          ),
        ),
    ),
    footer,
  );
};
