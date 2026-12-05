import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { type Face, Game, type Option, PairingAttempt } from "@vca2/contracts";
import { Schema } from "effect";
import { FaceView } from "../components/FaceView.ts";
import { Icon } from "../components/Icon.ts";

const MatchPairsGame = Game.cases.MatchPairs;
type MatchPairsGame = typeof MatchPairsGame.Type;

export const MatchPairsProps = Schema.Struct({
  game: MatchPairsGame,
  /** Whether the board takes no more taps, e.g. while the pairing log is sent. */
  locked: Schema.Boolean,
});

export const MatchPairsModel = Schema.Struct({
  /** The item tapped first, waiting for its partner on the other side. */
  selected: Schema.NullOr(Schema.String),
  /** Every pairing tried, in order: what is sent to the server. */
  attempts: Schema.Array(PairingAttempt),
  /** The last pairing, while it is the last thing that happened. */
  last: Schema.NullOr(Schema.Struct({ attempt: PairingAttempt, correct: Schema.Boolean })),
});
type MatchPairsModel = typeof MatchPairsModel.Type;

export const MatchPairsMessage = UiSchema.TaggedEnum({
  PickedItem: { itemId: Schema.String },
});

export const MatchPairsEvents = UiSchema.TaggedEnum({
  /** Every pair is locked in: the log of every pairing tried, in order. */
  Completed: { attempts: Schema.Array(PairingAttempt) },
});

type Side = "left" | "right";

const sideOf = (game: MatchPairsGame, itemId: string): Side | undefined =>
  game.left.some((item) => item.id === itemId)
    ? "left"
    : game.right.some((item) => item.id === itemId)
      ? "right"
      : undefined;

const isPair = (game: MatchPairsGame, a: string, b: string) =>
  game.pairs.some(
    (pair) => (pair.left === a && pair.right === b) || (pair.left === b && pair.right === a),
  );

/** The items locked in so far, each with the number of its pair, in the order they were found. */
const lockedIn = (game: MatchPairsGame, model: MatchPairsModel): ReadonlyMap<string, number> => {
  const locked = new Map<string, number>();
  for (const { first, second } of model.attempts) {
    if (locked.has(first) || locked.has(second) || !isPair(game, first, second)) continue;
    const number = locked.size / 2 + 1;
    locked.set(first, number).set(second, number);
  }
  return locked;
};

/**
 * Names an item as the Learner reads it. A flag is named by its number: its
 * country would give the answer away. The number is shown on it too.
 */
const itemName = (game: MatchPairsGame, itemId: string): string => {
  const side = sideOf(game, itemId) === "left" ? game.left : game.right;
  const index = side.findIndex((item) => item.id === itemId);
  const face: Face | undefined = side[index]?.face;
  return face?._tag === "Text" ? face.text : `drapeau ${index + 1}`;
};

/**
 * The match pairs board: the Learner taps an item on one side, then its
 * partner on the other. A right pair locks in at once and a wrong one is
 * flagged at once, from the correct pairing the Exercise carries. Once every
 * pair is locked in, the board reports the log of pairings tried.
 */
export const MatchPairs = Html.component({
  name: "MatchPairs",
  props: MatchPairsProps,
  model: MatchPairsModel,
  message: MatchPairsMessage,
  events: MatchPairsEvents,
}).make({
  init: () => ({ selected: null, attempts: [], last: null }),
  update: {
    PickedItem: ($, { itemId }) => {
      const { game, locked } = $.props;
      const model = $.model;
      const side = sideOf(game, itemId);
      const done = lockedIn(game, model);
      if (locked || side === undefined || done.has(itemId) || done.size === game.pairs.length * 2) {
        return model;
      }
      const selected = model.selected;
      // A second tap on the same item lets it go; a tap on its own side picks that one instead.
      if (selected === itemId) return { ...model, selected: null };
      if (selected === null || sideOf(game, selected) === side) {
        return { ...model, selected: itemId, last: null };
      }
      const attempt = { first: selected, second: itemId };
      const next: MatchPairsModel = {
        selected: null,
        attempts: [...model.attempts, attempt],
        last: { attempt, correct: isPair(game, selected, itemId) },
      };
      return lockedIn(game, next).size === game.pairs.length * 2
        ? $.set(next).emit(MatchPairsEvents.Completed({ attempts: next.attempts }))
        : next;
    },
  },
  view: (h, model) => {
    const { game, locked } = h.props;
    const done = lockedIn(game, model);
    const { last } = model;
    const isMistake = (itemId: string) =>
      last !== null &&
      !last.correct &&
      (last.attempt.first === itemId || last.attempt.second === itemId);

    const column = (side: Side, items: ReadonlyArray<Option>) =>
      h.ul.class("pairs-column").children(
        ...items.map((item, index) => {
          const pair = done.get(item.id);
          const mistake = isMistake(item.id);
          const flag = item.face._tag === "Flag";
          return h.li.key(item.id).children(
            h.button
              .class("option pair-item")
              .attrs({
                type: "button",
                "data-side": side,
                "data-layout": flag ? "flag" : undefined,
                "data-state": pair !== undefined ? "correct" : mistake ? "wrong" : undefined,
                "data-picked": model.selected === item.id ? "" : undefined,
                "aria-pressed": model.selected === item.id ? "true" : "false",
                // Stays focusable once locked in, so keyboard focus is never lost.
                "aria-disabled": pair !== undefined || locked ? "true" : undefined,
              })
              .on("click", MatchPairsMessage.PickedItem({ itemId: item.id }))
              .children(
                flag &&
                  h.span
                    .class("option-key")
                    .attr("aria-hidden", "true")
                    .children(String(index + 1)),
                h.span
                  .class("option-label")
                  .children(FaceView(h, item.face, { flagAlt: `Drapeau ${index + 1}` })),
                pair !== undefined &&
                  h.span
                    .class("pair-number")
                    .children(
                      h.span.attr("aria-hidden", "true").children(String(pair)),
                      h.span.class("visually-hidden").children(`(paire ${pair} trouvée)`),
                    ),
                mistake && Icon(h, "cross"),
                mistake && h.span.class("visually-hidden").children("(pas une paire)"),
              ),
          );
        }),
      );

    const announcement =
      last === null
        ? ""
        : `${last.correct ? "Paire trouvée" : "Pas une paire"} : ${itemName(
            game,
            last.attempt.first,
          )} et ${itemName(game, last.attempt.second)}.`;

    return h.div.class("pairs").children(
      h.div.class("pairs-board").children(column("left", game.left), column("right", game.right)),
      // Rendered before it has text, so screen readers announce what lands in it.
      h.p.class("visually-hidden").attrs({ role: "status" }).children(announcement),
    );
  },
});
