import type { Html } from "@effect/ui/html";
import type { TipId } from "@vca2/contracts";
import { Lolo } from "../components/Lolo.ts";
import { tipLines, type TipAnchorRect } from "./tips.ts";

/** Room left around the anchor inside the lit hole, in pixels. */
const ring = 8;

/**
 * A Tip on screen: a modal dialog over the whole app, which dims everything
 * but the anchor and holds Lolo's line, "Compris" and "Ne plus afficher de
 * Tips". As a modal it takes focus ("Compris" first), keeps it inside and
 * leaves the rest of the page inert; Escape does nothing, a Tip is closed by
 * its buttons only. Its card sits on the side of the anchor with more room.
 */
export const TipOverlay = <M>(
  h: Html.H<M>,
  tip: TipId,
  anchor: TipAnchorRect,
  on: { readonly gotIt: M; readonly turnOff: M },
) => {
  const below = anchor.viewportHeight - (anchor.top + anchor.height) >= anchor.top;
  const lineId = `tip-line-${tip}`;
  return h.dialog
    .key(`tip-${tip}`)
    .class("tip-overlay")
    .attrs({ "aria-label": "Astuce de Lolo", "aria-describedby": lineId, "data-tip": tip })
    .modal(true)
    .children(
      h.div.class("tip-spotlight").attrs({
        "aria-hidden": "true",
        style: `top: ${anchor.top - ring}px; left: ${anchor.left - ring}px; width: ${anchor.width + 2 * ring}px; height: ${anchor.height + 2 * ring}px`,
      }),
      h.div
        .class("tip-card")
        .attrs({
          style: below
            ? `top: ${Math.min(anchor.top + anchor.height + 2 * ring, anchor.viewportHeight * 0.6)}px`
            : `bottom: ${Math.min(anchor.viewportHeight - anchor.top + 2 * ring, anchor.viewportHeight * 0.6)}px`,
        })
        .children(
          h.div
            .class("tip-message")
            .children(
              Lolo(h, { expression: "happy", size: "small" }),
              h.p
                .class("tip-line")
                .attr("id", lineId)
                .children(h.span.class("visually-hidden").children("Lolo : "), tipLines[tip]),
            ),
          h.div
            .class("tip-actions")
            .children(
              h.button
                .class("button button-primary")
                .attr("type", "button")
                .on("click", on.gotIt)
                .children("Compris"),
              h.button
                .class("button button-secondary")
                .attr("type", "button")
                .on("click", on.turnOff)
                .children("Ne plus afficher de Tips"),
            ),
        ),
    );
};
