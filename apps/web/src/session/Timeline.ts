import type { View } from "@effect/ui";
import { Html } from "@effect/ui/html";
import type { Face, Game } from "@vca2/contracts";
import { FaceView } from "../components/FaceView.ts";
import { Icon } from "../components/Icon.ts";

type TimelineGame = Extract<Game, { _tag: "PlaceOnTimeline" }>;

/** A Face as words, for the names of the places on the timeline. */
const textOf = (face: Face) => (face._tag === "Text" ? face.text : "");

/**
 * The place on a timeline Game: the event to place, then a timeline of other
 * events, oldest first, with a place to pick before, between and after them.
 * The places are radio buttons, so arrow keys move between them; Valider
 * sends the one picked. Once the feedback is in, the event shows in its right
 * place, and the place picked is marked when it was wrong.
 */
export const Timeline = <M>(
  h: Html.H<M>,
  options: {
    readonly exerciseId: string;
    readonly game: TimelineGame;
    /** The Exercise's heading, carrying its instruction. */
    readonly heading: View.Content<M>;
    /** Whether an answer was sent, so the places can no longer change. */
    readonly locked: boolean;
    /** The place picked and sent, if any. */
    readonly picked: number | null;
    /** Once the feedback is in: the right place, and the event's date. */
    readonly result: { readonly position: number; readonly date: Face } | null;
    readonly onSubmit: (position: number) => M;
    /** The feedback, under the step. */
    readonly footer: View.Content<M>;
  },
) => {
  const { exerciseId, game, heading, locked, picked, result, onSubmit, footer } = options;
  const { timeline } = game;
  const event = textOf(game.prompt);

  /** Where a place is, in words, for screen readers. */
  const placeName = (position: number) => {
    const before = timeline[position - 1];
    const after = timeline[position];
    const describe = (shown: (typeof timeline)[number]) =>
      `${textOf(shown.date)}, ${textOf(shown.face)}`;
    if (before === undefined && after === undefined) return "Placer ici";
    if (before === undefined) return `Placer ici, avant ${describe(after!)}`;
    if (after === undefined) return `Placer ici, après ${describe(before)}`;
    return `Placer ici, entre ${describe(before)} et ${describe(after)}`;
  };

  const place = (position: number) => {
    const isSolution = result !== null && result.position === position;
    const isWrongPick = result !== null && picked === position && !isSolution;
    return h.li.key(`place-${position}`).children(
      h.label
        .class("timeline-place")
        .attr("data-state", isSolution ? "correct" : isWrongPick ? "wrong" : undefined)
        .children(
          h.input.class("timeline-place-input visually-hidden").attrs({
            type: "radio",
            name: "position",
            value: String(position),
            "aria-label": placeName(position),
            checked: picked === position ? "" : undefined,
            disabled: locked ? "" : undefined,
          }),
          h.span.class("timeline-place-hint").attr("aria-hidden", "true").children("Placer ici"),
          // The event, shown where the Learner puts it, then where it belongs.
          h.span
            .class("timeline-place-event")
            .attr("aria-hidden", isSolution ? undefined : "true")
            .children(
              isSolution && Icon(h, "check"),
              isWrongPick && Icon(h, "cross"),
              isSolution && h.span.class("timeline-date").children(textOf(result.date)),
              h.span.class("timeline-name").children(event),
              isSolution && h.span.class("visually-hidden").children("(bonne place)"),
              isWrongPick && h.span.class("visually-hidden").children("(ta réponse)"),
            ),
        ),
    );
  };

  return h.div.class("step").children(
    h.div.class("step-body").children(
      heading,
      h.div.class("prompt").children(FaceView(h, game.prompt, { alt: "" })),
      // Keyed by Exercise, so a new Exercise starts with no place picked.
      h.form
        .key(exerciseId)
        .class("timeline")
        .attr("novalidate", "")
        .attr("data-answered", result === null ? undefined : "")
        .on("submit", ({ fields }) => {
          const position = Number.parseInt(fields["position"] ?? "", 10);
          return locked || Number.isNaN(position) ? undefined : onSubmit(position);
        })
        .children(
          h.fieldset.class("timeline-track").children(
            h.legend
              .class("visually-hidden")
              .children("Frise chronologique, du plus ancien au plus récent"),
            h.ol.class("timeline-list").children(
              place(0),
              ...timeline.flatMap((shown, index) => [
                h.li
                  .key(`event-${index}`)
                  .class("timeline-event")
                  .children(
                    h.span.class("timeline-date").children(FaceView(h, shown.date, { alt: "" })),
                    h.span.class("timeline-name").children(FaceView(h, shown.face, { alt: "" })),
                  ),
                place(index + 1),
              ]),
            ),
          ),
          // Once the feedback is in, Continuer in the footer is the one action left.
          result === null &&
            h.button
              .class("button button-primary timeline-submit")
              .attrs({ type: "submit", "aria-disabled": locked ? "true" : undefined })
              .children("Valider"),
        ),
    ),
    footer,
  );
};
