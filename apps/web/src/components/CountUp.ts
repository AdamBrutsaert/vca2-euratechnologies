import type { Html } from "@effect/ui/html";

/**
 * A whole number that counts from `from` to `to` as it appears, drawn by a
 * CSS counter. Screen readers get `label` only; under reduced motion, or
 * without CSS `@property`, it shows `to` straight away.
 */
export const CountUp = <M>(
  h: Html.H<M>,
  options: {
    readonly from: number;
    readonly to: number;
    /** What the number reads as, e.g. "1 234 XP". */
    readonly label: string;
    /** "1er", "2ᵉ"…: shows the number as a place. */
    readonly ordinal?: boolean;
    readonly className?: string;
  },
) =>
  h.span.class(options.className ?? "count-up").children(
    h.span.class("visually-hidden").children(options.label),
    h.span.class("count-up-value").attrs({
      "aria-hidden": "true",
      "data-ordinal": options.ordinal ? "" : undefined,
      "data-animated": options.from === options.to ? undefined : "",
      style: `--count-from:${options.from};--count:${options.to}`,
    }),
  );
