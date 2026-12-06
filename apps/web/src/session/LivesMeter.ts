import type { Html } from "@effect/ui/html";
import { Icon } from "../components/Icon.ts";
import { tipAnchor } from "../tips/tips.ts";
import "./LivesMeter.css";

/**
 * The Lives left in a Rumble, in the Session header: a Life icon and a count,
 * which pops as a Life is lost. Red while any is left, grey at none.
 */
export const LivesMeter = <M>(h: Html.H<M>, lives: number) =>
  h.div
    .class("lives-meter")
    .attrs(tipAnchor("rumble"))
    .attr("data-empty", lives === 0 ? "" : undefined)
    .children(
      Icon(h, "heart"),
      // Keyed by the Lives, so the count mounts and pops each time one is lost.
      h.span
        .key(`lives-${lives}`)
        .class("lives-count")
        .attr("aria-hidden", "true")
        .children(String(lives)),
      h.span
        .class("visually-hidden")
        .children(`${lives} ${lives > 1 ? "vies restantes" : "vie restante"}`),
    );
