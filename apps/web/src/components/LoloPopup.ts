import type { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { expressionOf, LoloMoment } from "../lolo/lines.ts";
import { Icon } from "./Icon.ts";
import { Lolo } from "./Lolo.ts";

/** A popup waiting or on screen. `id` tells one popup from the next with the same line. */
export const LoloPopupState = Schema.Struct({
  id: Schema.Int,
  moment: LoloMoment,
  line: Schema.String,
});
export type LoloPopupState = typeof LoloPopupState.Type;

/** How long a popup stays before it goes by itself. */
export const loloPopupDuration = "5 seconds";

/**
 * The one slot Lolo pops up in, over any screen. It never takes focus or
 * blocks the screen; it goes after a few seconds or when dismissed.
 *
 * The slot is rendered even when empty, so screen readers announce each line
 * that lands in it.
 */
export const LoloPopup = <M>(
  h: Html.H<M>,
  popup: LoloPopupState | undefined,
  onDismiss: (id: number) => M,
) =>
  h.div
    .class("lolo-popup-slot")
    .attrs({ role: "status" })
    .children(
      popup !== undefined &&
        h.div
          // Keyed, so each popup mounts and pops in afresh.
          .key(`lolo-popup-${popup.id}`)
          .class("lolo-popup")
          .attr("data-moment", popup.moment)
          .children(
            Lolo(h, { expression: expressionOf(popup.moment), size: "small" }),
            h.p
              .class("lolo-popup-line")
              .children(h.span.class("visually-hidden").children("Lolo : "), popup.line),
            h.button
              .class("icon-button lolo-popup-close")
              .attrs({ type: "button", "aria-label": "Fermer le message de Lolo" })
              .on("click", onDismiss(popup.id))
              .children(Icon(h, "cross")),
          ),
    );
