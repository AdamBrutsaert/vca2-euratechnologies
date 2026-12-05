import type { Html } from "@effect/ui/html";
import "./Lolo.css";

/**
 * Lolo the axolotl, Curio's mascot: a hand-written flat SVG.
 *
 * Usage: `Lolo(h, { expression: "happy" })`. Lolo is decorative by default
 * (hidden from screen readers, the text beside it says what happened); pass a
 * `label` when Lolo alone carries meaning. The eyes blink and the gills wave in
 * CSS (`Lolo.css`), both off under `prefers-reduced-motion`.
 */
export const loloExpressions = ["happy", "celebrating", "sad", "shocked", "thinking"] as const;

export type LoloExpression = (typeof loloExpressions)[number];

export type LoloSize = "small" | "medium" | "large";

export interface LoloOptions {
  readonly expression: LoloExpression;
  /** 3rem, 6rem (default) or 9rem wide. */
  readonly size?: LoloSize;
  /** An accessible name, such as "Lolo saute de joie". Omit when decorative. */
  readonly label?: string;
}

/** The axolotl's left gills; the right ones mirror them across x = 60. */
const gills = [
  { d: "M27 40 Q18 27 9 25", base: [27, 40] },
  { d: "M23 52 Q13 47 3 49", base: [23, 52] },
  { d: "M26 64 Q16 69 9 77", base: [26, 64] },
] as const;

const mirror = (d: string) =>
  d.replace(
    /(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,
    (_, x: string, y: string) => `${120 - Number(x)} ${y}`,
  );

const Gills = <M>(h: Html.H<M>) =>
  h.g.class("lolo-gills").children(
    ...gills.flatMap(({ d, base: [x, y] }, index) => [
      h.g
        .class("lolo-gill")
        .attr("data-side", "left")
        .attr("style", `transform-origin:${x}px ${y}px;--gill:${index}`)
        .children(h.path.attr("d", d)),
      h.g
        .class("lolo-gill")
        .attr("data-side", "right")
        .attr("style", `transform-origin:${120 - x}px ${y}px;--gill:${index}`)
        .children(h.path.attr("d", mirror(d))),
    ]),
  );

/** A round open eye; `look` shifts the pupil, in viewBox units. */
const OpenEye = <M>(h: Html.H<M>, cx: number, r: number, look: readonly [number, number]) =>
  h.g.class("lolo-eye").children(
    h.circle
      .class("lolo-ink")
      .attrs({ cx: String(cx + look[0]), cy: String(54 + look[1]), r: String(r) }),
    h.circle.class("lolo-shine").attrs({
      cx: String(cx + look[0] + r * 0.35),
      cy: String(54 + look[1] - r * 0.4),
      r: String(r * 0.33),
    }),
  );

/** Eyes shut in a grin: two upturned arcs. */
const GrinEye = <M>(h: Html.H<M>, cx: number) =>
  h.path.class("lolo-line").attr("d", `M${cx - 6} 56 Q${cx} 47 ${cx + 6} 56`);

const Face = <M>(h: Html.H<M>, expression: LoloExpression) => {
  switch (expression) {
    case "happy":
      return [
        OpenEye(h, 44, 5.5, [0, 0]),
        OpenEye(h, 76, 5.5, [0, 0]),
        h.path.class("lolo-line").attr("d", "M51 66 Q60 75 69 66"),
      ];
    case "celebrating":
      return [
        GrinEye(h, 44),
        GrinEye(h, 76),
        h.path.class("lolo-ink").attr("d", "M49 64 Q60 64 71 64 Q69 80 60 80 Q51 80 49 64 Z"),
        h.path.class("lolo-tongue").attr("d", "M54 75 Q60 70 66 75 Q63 80 60 80 Q57 80 54 75 Z"),
      ];
    case "sad":
      return [
        h.path.class("lolo-line").attr("d", "M37 46 L50 42"),
        h.path.class("lolo-line").attr("d", "M83 46 L70 42"),
        OpenEye(h, 44, 5, [0, 2]),
        OpenEye(h, 76, 5, [0, 2]),
        h.path.class("lolo-line").attr("d", "M52 73 Q60 66 68 73"),
        h.path.class("lolo-tear").attr("d", "M38 59 Q32 69 38 73 Q44 69 38 59 Z"),
      ];
    case "shocked":
      return [
        h.path.class("lolo-line").attr("d", "M36 40 Q44 34 52 40"),
        h.path.class("lolo-line").attr("d", "M68 40 Q76 34 84 40"),
        h.circle.class("lolo-sclera").attrs({ cx: "44", cy: "54", r: "8" }),
        h.circle.class("lolo-sclera").attrs({ cx: "76", cy: "54", r: "8" }),
        OpenEye(h, 44, 3.5, [0, 0]),
        OpenEye(h, 76, 3.5, [0, 0]),
        h.ellipse.class("lolo-ink").attrs({ cx: "60", cy: "71", rx: "4.5", ry: "6" }),
      ];
    case "thinking":
      return [
        h.path.class("lolo-line").attr("d", "M69 42 Q76 37 83 41"),
        OpenEye(h, 44, 5, [2, -2]),
        OpenEye(h, 76, 5, [2, -2]),
        h.path.class("lolo-line").attr("d", "M53 69 Q57 66 61 69 T69 68"),
      ];
  }
};

/** Arms first, so the body hides their shoulder ends. */
const Arms = <M>(h: Html.H<M>, expression: LoloExpression) => {
  switch (expression) {
    // Both paws thrown up, in front of the gills (see Extras).
    case "celebrating":
      return [];
    case "shocked":
      return [
        h.path.class("lolo-arm").attr("d", "M40 94 L22 90"),
        h.path.class("lolo-arm").attr("d", "M80 94 L98 90"),
      ];
    // The other paw is raised to the chin, in front of the head (see Extras).
    case "thinking":
      return [h.path.class("lolo-arm").attr("d", "M40 94 L33 102")];
    default:
      return [
        h.path.class("lolo-arm").attr("d", "M40 94 L33 102"),
        h.path.class("lolo-arm").attr("d", "M80 94 L87 102"),
      ];
  }
};

const confettiTones = ["accent", "streak", "success"] as const;

const celebratingConfetti = <M>(h: Html.H<M>) =>
  [
    h.rect.attrs({ x: "14", y: "6", width: "5", height: "5", rx: "1" }),
    h.circle.attrs({ cx: "104", cy: "10", r: "3" }),
    h.rect.attrs({ x: "96", y: "100", width: "5", height: "5", rx: "1" }),
    h.circle.attrs({ cx: "10", cy: "96", r: "2.5" }),
    h.path.attr("d", "M60 0 L62 5 L67 6 L62 7 L60 12 L58 7 L53 6 L58 5 Z"),
  ].map((piece, index) =>
    piece
      .class("lolo-confetti")
      .attr("data-tone", confettiTones[index % confettiTones.length])
      .attr("style", `--i:${index}`),
  );

/** Things around Lolo: confetti, a thought bubble. Drawn last, on top. */
const Extras = <M>(h: Html.H<M>, expression: LoloExpression) => {
  switch (expression) {
    case "celebrating":
      return [
        // Paws thrown up, drawn over the gills so they show whole.
        h.path.class("lolo-arm").attr("d", "M40 92 Q24 92 15 76"),
        h.path.class("lolo-arm").attr("d", "M80 92 Q96 92 105 76"),
        ...celebratingConfetti(h),
      ];
    case "thinking":
      return [
        // A paw raised to the chin.
        h.path.class("lolo-arm").attr("d", "M80 94 Q80 84 72 80"),
        ...[
          { cx: "86", cy: "20", r: "2.5" },
          { cx: "93", cy: "12", r: "3.5" },
          { cx: "102", cy: "4", r: "5" },
        ].map((bubble, index) =>
          h.circle.class("lolo-thought").attrs(bubble).attr("style", `--i:${index}`),
        ),
      ];
    default:
      return [];
  }
};

export const Lolo = <M>(h: Html.H<M>, options: LoloOptions) => {
  const { expression, size = "medium", label } = options;
  return h.svg
    .class("lolo")
    .attrs({
      viewBox: "0 0 120 120",
      "data-expression": expression,
      "data-size": size,
      ...(label === undefined ? { "aria-hidden": "true" } : { role: "img", "aria-label": label }),
    })
    .children(
      h.path.class("lolo-tail").attr("d", "M80 98 Q104 102 114 84 Q112 108 82 110 Z"),
      ...Arms(h, expression),
      h.ellipse.class("lolo-body").attrs({ cx: "60", cy: "96", rx: "26", ry: "19" }),
      h.ellipse.class("lolo-belly").attrs({ cx: "60", cy: "99", rx: "15", ry: "11" }),
      Gills(h),
      h.ellipse.class("lolo-head").attrs({ cx: "60", cy: "56", rx: "38", ry: "29" }),
      h.ellipse.class("lolo-cheek").attrs({ cx: "33", cy: "66", rx: "6", ry: "3.5" }),
      h.ellipse.class("lolo-cheek").attrs({ cx: "87", cy: "66", rx: "6", ry: "3.5" }),
      ...Face(h, expression),
      ...Extras(h, expression),
    );
};
