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
  flame:
    "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z",
  bolt: "M13 3L5 14h6l-1 7 8-11h-6l1-7z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0",
  trophy:
    "M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4",
  star: "M12 4l2.35 4.76 5.25.77-3.8 3.7.9 5.23L12 16l-4.7 2.46.9-5.23-3.8-3.7 5.25-.77z",
  award: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14l-1.5 7 5-3 5 3-1.5-7",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4.2-4.2",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z",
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
