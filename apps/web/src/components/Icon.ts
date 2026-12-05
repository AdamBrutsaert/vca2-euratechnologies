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
  // Course icons, one per Course: a desk globe, a flask with bubbles, and so on.
  globe:
    "M12 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14zM12 3c-2 2-3 4.3-3 7s1 5 3 7M12 3c2 2 3 4.3 3 7s-1 5-3 7M5 10h14M18.4 3.6a9 9 0 0 1-12.8 12.8M12 19v2.5M8.5 21.5h7",
  map: "M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6zM9 4v14M15 6v14",
  waves:
    "M3 8c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0 3-1.3 4.5 0 3 1.3 4.5 0M3 13c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0 3-1.3 4.5 0 3 1.3 4.5 0M3 18c1.5-1.3 3-1.3 4.5 0s3 1.3 4.5 0 3-1.3 4.5 0 3 1.3 4.5 0",
  flask:
    "M9 3h6M10 3v6l-5.2 9.2A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.8L14 9V3M7.2 15h9.6M10.5 17.8h.01M13.5 18.5h.01",
  heart:
    "M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z",
  bulb: "M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z",
  planet:
    "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM7.6 14.4C4.5 16.2 2.8 17.8 3.3 18.7c.8 1.4 5.6.1 10.7-2.9s8.5-6.6 7.7-8c-.4-.8-2-.8-4.2-.1",
  mountain: "M2.5 20L9 8l3.5 6.5L15 11l6.5 9zM7.2 11.3L9 13l1.6-1.6",
  leaf: "M6 20C5 12 9.5 5 20 4c0 10-5 15.5-13.5 15.5M6 20c2.2-4.8 5.3-8 9-10",
  column: "M4 21h16M5.5 18h13M5 7l7-4 7 4zM8 7v11M12 7v11M16 7v11",
  castle: "M4 21V8h2.5v2h2V8H11v2h2V8h2.5v2h2V8H20v13zM10 21v-3.5a2 2 0 0 1 4 0V21",
  ship: "M3 16.5L5 20h14l2-3.5zM12 3v13.5M12 4.5l6 9.5h-6M11 6.5L6.5 14H11",
  factory: "M3 21V11l5 3v-3l5 3v-3l5 3V4h3v17zM7 18h2M12 18h2M17 18h2",
} as const;

export type IconName = keyof typeof paths;

/** An icon's path in its 24×24 box, to draw it inside another SVG. */
export const iconPath = (name: IconName): string => paths[name];

/** A decorative 24×24 stroke icon in `currentColor`. Pair it with text. */
export const Icon = <M>(h: Html.H<M>, name: IconName) =>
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
