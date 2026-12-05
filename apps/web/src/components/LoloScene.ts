import type { Html } from "@effect/ui/html";
import type { DailyGoal } from "@vca2/contracts";
import { confettiTones, type LoloExpression, loloParts } from "./Lolo.ts";

/**
 * Lolo in a little scene of its own: its pond, bubbles, and whatever the
 * moment calls for. Hand-written SVG in a 200 × 140 viewBox, using Lolo's
 * palette and the app's tokens (`Lolo.css`).
 *
 * Usage: `LoloScene(h, { scene: "perfect-session" })`. Scenes are decorative
 * by default, since the text beside them says the same thing; pass a `label`
 * when one carries meaning on its own. Celebrations pop in with the overshoot
 * easing, and everything stays still under `prefers-reduced-motion`.
 */
export const loloScenes = [
  /** Home, today's Daily goal not met yet: Lolo waves, waiting to play. */
  "greeting",
  /** Home, today's Daily goal met: Lolo celebrates. */
  "greeting-met",
  /** The summary of a perfect Session: confetti and a burst of rays. */
  "perfect-session",
  /** No Achievement yet: Lolo ponders an empty pedestal. */
  "no-achievements",
  /** No League yet this week: Lolo waits by an empty podium. */
  "league-not-started",
  /** Nothing to practise in Weak spots: Lolo floats on its swim ring. */
  "nothing-to-practise",
] as const;

export type LoloSceneName = (typeof loloScenes)[number];

export interface LoloSceneOptions {
  readonly scene: LoloSceneName;
  /** 12rem (default) or 16rem wide. */
  readonly size?: "medium" | "large";
  /** An accessible name. Omit when decorative. */
  readonly label?: string;
}

/**
 * The home greeting: Lolo waits, eager, until today's Daily goal is met, then
 * celebrates. Unknown (not loaded yet) counts as not met.
 */
export const greetingScene = (dailyGoal: DailyGoal | null): LoloSceneName =>
  dailyGoal !== null && dailyGoal.finishedToday >= dailyGoal.goal ? "greeting-met" : "greeting";

/** Lolo itself, placed in the scene: its own 120 × 120 viewport, so its parts keep their origins. */
const Figure = <M>(h: Html.H<M>, expression: LoloExpression, x: number, y: number) =>
  h.svg
    .class("lolo-figure")
    .attrs({
      viewBox: "0 0 120 120",
      x: String(x),
      y: String(y),
      width: "120",
      height: "120",
      "data-expression": expression,
    })
    .children(...loloParts(h, expression, undefined));

const round = (n: number) => Math.round(n * 10) / 10;

/** A five-pointed star centred on (cx, cy). */
const starPath = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, index) => {
    const angle = (Math.PI / 5) * index - Math.PI / 2;
    const radius = index % 2 === 0 ? r : r * 0.45;
    return `${index === 0 ? "M" : "L"}${round(cx + radius * Math.cos(angle))} ${round(cy + radius * Math.sin(angle))}`;
  }).join(" ") + " Z";

/** Lolo's pond along the bottom, with a ripple or two. */
const Pond = <M>(h: Html.H<M>) => [
  h.ellipse.class("lolo-pond").attrs({ cx: "100", cy: "126", rx: "96", ry: "14" }),
  h.path.class("lolo-ripple").attr("d", "M22 128 Q28 125 34 128 M164 130 Q170 127 176 130"),
];

const Bubbles = <M>(h: Html.H<M>, bubbles: ReadonlyArray<readonly [number, number, number]>) =>
  bubbles.map(([cx, cy, r], index) =>
    h.circle
      .class("lolo-bubble")
      .attrs({ cx: String(cx), cy: String(cy), r: String(r) })
      .attr("style", `--i:${index}`),
  );

/** Confetti thrown all around: they pop in, then twinkle. */
const ConfettiBurst = <M>(h: Html.H<M>) =>
  [
    h.rect.attrs({ x: "18", y: "18", width: "7", height: "7", rx: "1.5" }),
    h.circle.attrs({ cx: "180", cy: "24", r: "4" }),
    h.path.attr("d", starPath(36, 50, 6)),
    h.rect.attrs({ x: "164", y: "54", width: "6", height: "6", rx: "1.5" }),
    h.circle.attrs({ cx: "12", cy: "86", r: "3.5" }),
    h.path.attr("d", starPath(188, 90, 6)),
    h.circle.attrs({ cx: "56", cy: "8", r: "3" }),
    h.rect.attrs({ x: "140", y: "6", width: "6", height: "6", rx: "1.5" }),
  ].map((piece, index) =>
    piece
      .class("lolo-confetti lolo-burst")
      .attr("data-tone", confettiTones[index % confettiTones.length])
      .attr("style", `--i:${index}`),
  );

/** Soft rays behind Lolo, for a perfect Session. */
const Rays = <M>(h: Html.H<M>) =>
  h.path.class("lolo-rays lolo-burst").attr(
    "d",
    Array.from({ length: 12 }, (_, index) => {
      const angle = (Math.PI / 6) * index;
      const spread = Math.PI / 18;
      const [cx, cy, r] = [100, 70, 70];
      const point = (a: number) => `${round(cx + r * Math.cos(a))} ${round(cy + r * Math.sin(a))}`;
      return `M${cx} ${cy} L${point(angle - spread)} L${point(angle + spread)} Z`;
    }).join(" "),
  );

const sceneParts = <M>(h: Html.H<M>, scene: LoloSceneName) => {
  switch (scene) {
    case "greeting":
      return [
        ...Pond(h),
        ...Bubbles(h, [
          [24, 74, 4],
          [16, 56, 2.5],
          [26, 40, 1.5],
          [176, 66, 3.5],
          [186, 48, 2],
        ]),
        Figure(h, "expectant", 40, 8),
      ];
    case "greeting-met":
      return [
        ...Pond(h),
        ...Bubbles(h, [
          [26, 108, 3],
          [176, 106, 2.5],
        ]),
        Figure(h, "celebrating", 40, 8),
        ...ConfettiBurst(h),
      ];
    case "perfect-session":
      return [Rays(h), ...Pond(h), Figure(h, "celebrating", 40, 8), ...ConfettiBurst(h)];
    case "no-achievements":
      return [
        ...Pond(h),
        // An empty pedestal, its badge only a dashed outline, waiting.
        h.rect.class("lolo-stand").attrs({ x: "138", y: "92", width: "44", height: "32", rx: "4" }),
        h.rect.class("lolo-stand").attrs({ x: "132", y: "86", width: "56", height: "8", rx: "4" }),
        h.circle.class("lolo-empty-badge").attrs({ cx: "160", cy: "62", r: "18" }),
        h.path.class("lolo-empty-star").attr("d", starPath(160, 63, 9)),
        Figure(h, "thinking", 0, 10),
      ];
    case "league-not-started":
      return [
        ...Pond(h),
        // An empty podium: silver, gold, bronze, a coral pennant on top.
        h.rect
          .class("lolo-step")
          .attr("data-medal", "silver")
          .attrs({ x: "118", y: "96", width: "24", height: "28", rx: "3" }),
        h.rect
          .class("lolo-step")
          .attr("data-medal", "gold")
          .attrs({ x: "142", y: "82", width: "24", height: "42", rx: "3" }),
        h.rect
          .class("lolo-step")
          .attr("data-medal", "bronze")
          .attrs({ x: "166", y: "104", width: "24", height: "20", rx: "3" }),
        h.path.class("lolo-pole").attr("d", "M154 82 L154 54"),
        h.path.class("lolo-pennant").attr("d", "M155 54 L172 59.5 L155 65 Z"),
        Figure(h, "expectant", -4, 10),
      ];
    case "nothing-to-practise":
      return [
        ...Pond(h),
        Figure(h, "happy", 40, 2),
        // The front of a swim ring, then the water lapping over its bottom.
        h.path.class("lolo-ring").attr("d", "M65 100 A35 10 0 0 0 135 100"),
        h.path.class("lolo-ring-stripe").attr("d", "M65 100 A35 10 0 0 0 135 100"),
        h.path
          .class("lolo-water-front")
          .attr(
            "d",
            "M4 116 Q28 109 52 116 T100 116 T148 116 T196 116 Q198 130 100 140 Q2 130 4 116 Z",
          ),
        ...Bubbles(h, [
          [22, 90, 3.5],
          [30, 72, 2],
          [180, 84, 3],
          [172, 64, 2],
          [186, 50, 1.5],
        ]),
      ];
  }
};

export const LoloScene = <M>(h: Html.H<M>, options: LoloSceneOptions) => {
  const { scene, size = "medium", label } = options;
  return h.svg
    .class("lolo-scene")
    .attrs({
      viewBox: "0 0 200 140",
      "data-scene": scene,
      "data-size": size,
      ...(label === undefined ? { "aria-hidden": "true" } : { role: "img", "aria-label": label }),
    })
    .children(...sceneParts(h, scene));
};
