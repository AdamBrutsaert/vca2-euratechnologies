import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { diagramPart, diagrams } from "@vca2/course/diagrams";
import { Schema } from "effect";
import { diagramShapes } from "../components/DiagramView.ts";

/**
 * The place on a diagram Game: a diagram, such as the human body, where the
 * Learner taps a part, or moves to it with the arrow keys, and confirms it.
 * Once the feedback is in, the correct part is green, the Learner's pick red
 * when it was wrong, and the legend names both.
 */

export const PlaceOnDiagramProps = Schema.Struct({
  /** The diagram's ID, from the Course package. */
  diagram: Schema.String,
  /** Whether a pick can no longer be confirmed, e.g. while it is sent. */
  locked: Schema.Boolean,
  /** Once the feedback is in: the part asked for, and the one picked. */
  result: Schema.NullOr(Schema.Struct({ solution: Schema.String, picked: Schema.String })),
});
type PlaceOnDiagramProps = typeof PlaceOnDiagramProps.Type;

export const PlaceOnDiagramModel = Schema.Struct({
  /** The part picked, not yet confirmed. */
  selected: Schema.NullOr(Schema.String),
  /** The Learner confirmed with no part picked yet. */
  confirmedEmpty: Schema.Boolean,
});

export const PlaceOnDiagramMessage = UiSchema.TaggedEnum({
  TappedPart: { part: Schema.String },
  PressedDiagramKey: { key: Schema.String },
  ClickedConfirm: {},
});

export const PlaceOnDiagramEvents = UiSchema.TaggedEnum({
  /** The Learner confirmed the part they picked. */
  Picked: { part: Schema.String },
});

/** How far each arrow key moves through the parts, in the diagram's order. */
const arrows: Record<string, number> = {
  ArrowUp: -1,
  ArrowLeft: -1,
  ArrowDown: 1,
  ArrowRight: 1,
};

const hintId = "place-on-diagram-hint";

/** Whether a pick can be made right now. */
const canPick = (props: PlaceOnDiagramProps) => !props.locked && props.result === null;

const partIds = (diagram: string) => diagrams[diagram]?.parts.map((part) => part.id) ?? [];

export const PlaceOnDiagram = Html.component({
  name: "PlaceOnDiagram",
  props: PlaceOnDiagramProps,
  model: PlaceOnDiagramModel,
  message: PlaceOnDiagramMessage,
  events: PlaceOnDiagramEvents,
}).make({
  init: () => ({ selected: null, confirmedEmpty: false }),
  update: {
    TappedPart: ($, { part }) =>
      canPick($.props) ? { selected: part, confirmedEmpty: false } : $.model,
    PressedDiagramKey: ($, { key }) => {
      const model = $.model;
      if (!canPick($.props)) return model;
      const step = arrows[key];
      if (step !== undefined) {
        const parts = partIds($.props.diagram);
        if (parts.length === 0) return model;
        const at = model.selected === null ? -1 : parts.indexOf(model.selected);
        const next =
          at === -1 ? (step > 0 ? 0 : parts.length - 1) : (at + step + parts.length) % parts.length;
        return { selected: parts[next]!, confirmedEmpty: false };
      }
      if (key !== "Enter" && key !== " ") return model;
      return model.selected === null
        ? { ...model, confirmedEmpty: true }
        : $.emit(PlaceOnDiagramEvents.Picked({ part: model.selected }));
    },
    ClickedConfirm: ($) => {
      const model = $.model;
      if (!canPick($.props)) return model;
      return model.selected === null
        ? { ...model, confirmedEmpty: true }
        : $.emit(PlaceOnDiagramEvents.Picked({ part: model.selected }));
    },
  },
  view: (h, model) => {
    const { diagram: diagramId, result, locked } = h.props;
    const diagram = diagrams[diagramId];
    if (diagram === undefined) return h.div.class("diagram-picker");
    const stateOf = (part: string) =>
      result !== null
        ? part === result.solution
          ? "correct"
          : part === result.picked
            ? "wrong"
            : undefined
        : part === model.selected
          ? "selected"
          : undefined;
    const labelOf = (part: string) => diagramPart(diagramId, part)?.label ?? part;
    const parts = partIds(diagramId);

    return h.div.class("diagram-picker").children(
      h.svg
        .class("diagram-canvas")
        .attrs({
          viewBox: `0 0 ${diagram.width} ${diagram.height}`,
          tabindex: "0",
          role: "application",
          "aria-label": diagram.title,
          "aria-describedby": hintId,
          "data-diagram": diagram.id,
          "data-revealed": result !== null ? "" : undefined,
        })
        .on(
          "keydown",
          ({ key, ctrl, meta, alt }) =>
            !ctrl && !meta && !alt && (key in arrows || key === "Enter" || key === " ")
              ? PlaceOnDiagramMessage.PressedDiagramKey({ key })
              : undefined,
          { preventDefault: true },
        )
        .children(
          ...diagramShapes(h, diagram, stateOf, (part) =>
            PlaceOnDiagramMessage.TappedPart({ part }),
          ),
        ),
      // Says which part the arrow keys landed on by its number: its name would give the answer away.
      h.p
        .class("visually-hidden")
        .attr("role", "status")
        .children(
          result === null &&
            model.selected !== null &&
            `Partie choisie : ${parts.indexOf(model.selected) + 1} sur ${parts.length}`,
        ),
      result === null
        ? h.p
            .class("map-hint")
            .attr("id", hintId)
            .children(
              "Touche une partie du schéma pour la choisir, puis valide. ",
              h.span
                .class("map-hint-keys")
                .children("Au clavier : flèches pour choisir, Entrée pour valider."),
            )
        : h.ul
            .class("map-legend")
            .attr("id", hintId)
            .children(
              h.li
                .attr("data-state", "correct")
                .children(`Bonne réponse : ${labelOf(result.solution)}`),
              result.picked !== result.solution &&
                h.li.attr("data-state", "wrong").children(`Ta réponse : ${labelOf(result.picked)}`),
            ),
      result === null &&
        h.div.class("map-confirm").children(
          h.button
            .class("button button-primary")
            .attrs({ type: "button", "aria-disabled": locked ? "true" : undefined })
            .on("click", PlaceOnDiagramMessage.ClickedConfirm())
            .children("Valider"),
          // Rendered before it has text, so screen readers announce what lands in it.
          h.p
            .class("map-confirm-note")
            .attr("role", "status")
            .children(model.confirmedEmpty && "Choisis d’abord une partie du schéma."),
        ),
    );
  },
});
