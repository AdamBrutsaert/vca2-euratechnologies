import type { Html } from "@effect/ui/html";

const paths = {
  check: "M5 12.5l4.5 4.5L19 7.5",
  cross: "M6.5 6.5l11 11M17.5 6.5l-11 11",
} as const;

/** A decorative 24×24 stroke icon in `currentColor`. Pair it with text. */
export const Icon = <M>(h: Html.H<M>, name: keyof typeof paths) =>
  h.svg
    .class("icon")
    .attrs({
      viewBox: "0 0 24 24",
      width: "24",
      height: "24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.path.attr("d", paths[name]));
