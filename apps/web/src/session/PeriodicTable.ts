import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import {
  type Cell,
  cellOf,
  cells,
  columnCount,
  gridPlace,
  placeLabel,
} from "../components/PeriodicTableView.ts";

/**
 * The place in the periodic table Game: an empty periodic table where the
 * Learner taps a cell, or moves to it with the arrow keys, and confirms it.
 * Once the feedback is in, every cell shows its symbol, the correct one in
 * green, and the Learner's pick in red when it was wrong.
 */

export const PeriodicTableProps = Schema.Struct({
  /** Whether a pick can no longer be confirmed, e.g. while it is sent. */
  locked: Schema.Boolean,
  /** Once the feedback is in: the atomic number asked for, and the one picked. */
  result: Schema.NullOr(Schema.Struct({ solution: Schema.Int, picked: Schema.Int })),
});
type PeriodicTableProps = typeof PeriodicTableProps.Type;

export const PeriodicTableModel = Schema.Struct({
  /** The atomic number of the cell picked, not yet confirmed. */
  selected: Schema.NullOr(Schema.Int),
  /** The Learner confirmed with no cell picked yet. */
  confirmedEmpty: Schema.Boolean,
});

export const PeriodicTableMessage = UiSchema.TaggedEnum({
  TappedCell: { number: Schema.Int },
  PressedTableKey: { key: Schema.String },
  ClickedConfirm: {},
});

export const PeriodicTableEvents = UiSchema.TaggedEnum({
  /** The Learner confirmed the cell they picked: its element's atomic number. */
  Picked: { number: Schema.Int },
});

const arrows: Record<string, readonly [rows: number, columns: number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/**
 * The cell an arrow key moves to: the nearest one along the row, or the
 * nearest in the same column up or down, else the nearest in the next row
 * that has any in that direction.
 */
const step = (from: Cell, rows: number, columns: number): Cell | undefined => {
  const nearest = (candidates: ReadonlyArray<Cell>, distance: (cell: Cell) => number) =>
    candidates.reduce<Cell | undefined>(
      (best, cell) => (best === undefined || distance(cell) < distance(best) ? cell : best),
      undefined,
    );
  if (columns !== 0) {
    return nearest(
      cells.filter((cell) => cell.row === from.row && (cell.column - from.column) * columns > 0),
      (cell) => Math.abs(cell.column - from.column),
    );
  }
  const ahead = cells.filter((cell) => (cell.row - from.row) * rows > 0);
  return (
    nearest(
      ahead.filter((cell) => cell.column === from.column),
      (cell) => Math.abs(cell.row - from.row),
    ) ??
    nearest(
      ahead,
      (cell) => Math.abs(cell.row - from.row) * columnCount + Math.abs(cell.column - from.column),
    )
  );
};

const hintId = "periodic-table-hint";

/** Whether a pick can be made right now. */
const canPick = (props: PeriodicTableProps) => !props.locked && props.result === null;

export const PeriodicTable = Html.component({
  name: "PeriodicTable",
  props: PeriodicTableProps,
  model: PeriodicTableModel,
  message: PeriodicTableMessage,
  events: PeriodicTableEvents,
}).make({
  init: () => ({ selected: null, confirmedEmpty: false }),
  update: {
    TappedCell: ($, { number }) =>
      canPick($.props) ? { selected: number, confirmedEmpty: false } : $.model,
    PressedTableKey: ($, { key }) => {
      const model = $.model;
      if (!canPick($.props)) return model;
      const arrow = arrows[key];
      if (arrow !== undefined) {
        const from = model.selected === null ? undefined : cellOf(model.selected);
        const next = from === undefined ? cells[0] : (step(from, ...arrow) ?? from);
        return { selected: next?.element.number ?? null, confirmedEmpty: false };
      }
      if (key !== "Enter" && key !== " ") return model;
      return model.selected === null
        ? { ...model, confirmedEmpty: true }
        : $.emit(PeriodicTableEvents.Picked({ number: model.selected }));
    },
    ClickedConfirm: ($) => {
      const model = $.model;
      if (!canPick($.props)) return model;
      return model.selected === null
        ? { ...model, confirmedEmpty: true }
        : $.emit(PeriodicTableEvents.Picked({ number: model.selected }));
    },
  },
  view: (h, model) => {
    const { result, locked } = h.props;
    const stateOf = (number: number) =>
      result !== null
        ? number === result.solution
          ? "correct"
          : number === result.picked
            ? "wrong"
            : undefined
        : number === model.selected
          ? "selected"
          : undefined;
    const label = (text: string, style: string) =>
      h.span.class("ptable-label").attrs({ style, "aria-hidden": "true" }).children(text);

    return h.div.class("ptable-picker").children(
      // Scrolls sideways on a narrow screen, so every cell stays big enough to tap.
      h.div.class("ptable-scroll").children(
        h.div
          .class("ptable-grid")
          .attrs({
            tabindex: "0",
            role: "application",
            "aria-label": "Tableau périodique",
            "aria-describedby": hintId,
            "data-revealed": result !== null ? "" : undefined,
          })
          .on(
            "keydown",
            ({ key, ctrl, meta, alt }) =>
              !ctrl && !meta && !alt && (key in arrows || key === "Enter" || key === " ")
                ? PeriodicTableMessage.PressedTableKey({ key })
                : undefined,
            { preventDefault: true },
          )
          .children(
            ...Array.from({ length: columnCount }, (_, index) =>
              label(String(index + 1), `grid-row:1;grid-column:${index + 2}`),
            ),
            ...Array.from({ length: 7 }, (_, index) =>
              label(String(index + 1), `grid-row:${index + 2};grid-column:1`),
            ),
            ...cells.map((cell) => {
              const { number, symbol } = cell.element;
              const state = stateOf(number);
              return (
                h.div
                  .key(symbol)
                  .class("ptable-cell")
                  .attrs({ style: gridPlace(cell, 1), "data-state": state, "aria-hidden": "true" })
                  .on("click", PeriodicTableMessage.TappedCell({ number }))
                  // Symbols show only once answered: before, they would give the answer away.
                  .children(result !== null && symbol)
              );
            }),
          ),
      ),
      // Says which cell the arrow keys landed on, since the cells themselves are hidden.
      h.p
        .class("visually-hidden")
        .attr("role", "status")
        .children(
          result === null &&
            model.selected !== null &&
            `Case choisie : ${placeLabel(model.selected)}`,
        ),
      result === null
        ? h.p
            .class("map-hint")
            .attr("id", hintId)
            .children(
              "Touche une case pour la choisir, puis valide. ",
              h.span
                .class("map-hint-keys")
                .children("Au clavier : flèches pour choisir, Entrée pour valider."),
            )
        : h.ul
            .class("map-legend")
            .attr("id", hintId)
            .children(
              h.li.attr("data-state", "correct").children("Bonne réponse"),
              result.picked !== result.solution &&
                h.li.attr("data-state", "wrong").children("Ta réponse"),
            ),
      result === null &&
        h.div.class("map-confirm").children(
          h.button
            .class("button button-primary")
            .attrs({ type: "button", "aria-disabled": locked ? "true" : undefined })
            .on("click", PeriodicTableMessage.ClickedConfirm())
            .children("Valider"),
          // Rendered before it has text, so screen readers announce what lands in it.
          h.p
            .class("map-confirm-note")
            .attr("role", "status")
            .children(model.confirmedEmpty && "Choisis d’abord une case du tableau."),
        ),
    );
  },
});
