import type { Html } from "@effect/ui/html";
import type { Division } from "@vca2/contracts";

/** The rewards drawn as filled, multi-colour icons. */
export type RewardIconName = "flame" | "bolt" | "trophy" | "goal";

/**
 * Each reward's parts, drawn on a 24×24 grid. The classes pick the colours
 * from the reward's tokens in the stylesheet: `body` is the fill outlined by
 * the edge, `core` the inner colour, `edge` a solid in the edge colour,
 * `line` an unfilled stroke in the edge colour, `shine` a highlight.
 */
const parts = {
  flame: [
    [
      "body",
      "M12 2.5c.6 2.6 2.3 4.3 3.9 5.9 1.7 1.7 3.1 3.6 3.1 6.3a7 7 0 0 1-14 0c0-2.2.9-3.9 2.3-5.2.2 1.5.9 2.6 2 3.1-.4-3.6.9-7 2.7-10.1z",
    ],
    [
      "core",
      "M12.2 11.2c.4 1.6 1.4 2.6 2.2 3.5.7.8 1.1 1.6 1.1 2.7a3.5 3.5 0 0 1-7 0c0-1.3.6-2.3 1.4-3 .1.7.4 1.2.9 1.5.1-1.8.5-3.4 1.4-4.7z",
    ],
    ["shine", "M7.6 13.6c-.4.7-.6 1.5-.6 2.3"],
  ],
  bolt: [
    ["body", "M13.5 2.5 4.5 13.5h6l-1.5 8 9.5-11.5h-6.2z"],
    ["core", "M12.3 5.6 7.7 11.5h3.6z"],
    ["shine", "M11.6 6.6 9.4 9.4"],
  ],
  trophy: [
    ["line", "M7 5.5H4.5c0 2.6 1.3 4.3 3.4 4.6M17 5.5h2.5c0 2.6-1.3 4.3-3.4 4.6"],
    ["body", "M6.8 3.5h10.4v5.3a5.2 5.2 0 0 1-10.4 0z"],
    ["core", "M12 5.4l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L9.1 7.5l2-.3z"],
    ["body", "M10.6 14h2.8v3h-2.8z"],
    ["edge", "M7.8 17h8.4a1.3 1.3 0 0 1 1.3 1.3v2.2h-11v-2.2A1.3 1.3 0 0 1 7.8 17z"],
    ["shine", "M8.8 5.4v3.2c0 .8.3 1.5.8 2"],
  ],
  goal: [
    ["body", "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z"],
    ["core", "M12 6.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11z"],
    ["edge", "M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z"],
    ["shine", "M6.6 9.2a6 6 0 0 1 2.4-2.9"],
  ],
} as const satisfies Record<RewardIconName, ReadonlyArray<readonly [string, string]>>;

/**
 * A reward drawn filled and in colour: the Streak flame, the XP bolt, the
 * League trophy (coloured by `division`) or the Daily goal target. `muted`
 * greys it out, for a reward not earned yet. Decorative unless given a
 * `label`, which makes it an image with that name.
 */
export const RewardIcon = <M>(
  h: Html.H<M>,
  name: RewardIconName,
  options: {
    readonly division?: Division | undefined;
    readonly muted?: boolean;
    readonly label?: string;
  } = {},
) =>
  h.svg
    .class("icon reward-icon")
    .attrs({
      viewBox: "0 0 24 24",
      width: "24",
      height: "24",
      "data-reward": name,
      "data-division": options.division,
      "data-muted": options.muted === true ? "" : undefined,
    })
    .attrs(
      options.label === undefined
        ? { "aria-hidden": "true" }
        : { role: "img", "aria-label": options.label },
    )
    .children(...parts[name].map(([part, d]) => h.path.class(`reward-${part}`).attr("d", d)));
