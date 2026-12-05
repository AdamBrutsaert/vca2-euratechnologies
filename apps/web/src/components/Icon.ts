import type { Html } from "@effect/ui/html";

const paths = {
  check: "M5 12.5l4.5 4.5L19 7.5",
  cross: "M6.5 6.5l11 11M17.5 6.5l-11 11",
  minus: "M5 12h14",
  plus: "M12 5v14M5 12h14",
  "arrow-up": "M12 19V5M5.5 11.5L12 5l6.5 6.5",
  "arrow-down": "M12 5v14M5.5 12.5L12 19l6.5-6.5",
  "arrow-left": "M19 12H5M11.5 5.5L5 12l6.5 6.5",
  "arrow-right": "M5 12h14M12.5 5.5L19 12l-6.5 6.5",
  star: "M12 4l2.35 4.76 5.25.77-3.8 3.7.9 5.23L12 16l-4.7 2.46.9-5.23-3.8-3.7 5.25-.77z",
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
