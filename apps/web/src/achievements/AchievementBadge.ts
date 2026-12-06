import type { Html } from "@effect/ui/html";

type Tone = "coral" | "orange" | "amber" | "sky" | "violet" | "teal";
type Pictogram = "flag" | "star" | "run" | "flame" | "cap" | "bolt" | "book" | "medal" | "heart";

/** A pictogram's shapes on a 24×24 grid: filled ones, then strokes. */
const pictograms: Record<
  Pictogram,
  { readonly fill?: string; readonly stroke?: string; readonly cut?: string }
> = {
  flag: { fill: "M8.5 4.5h10l-2.6 3.8 2.6 3.7h-10z", stroke: "M7 4v16.5" },
  star: {
    fill: "M12 3.2l2.7 5.4 6 .9-4.35 4.25 1.03 5.97L12 16.9l-5.38 2.82 1.03-5.97L3.3 9.5l6-.9z",
  },
  run: { stroke: "M4.5 6.5 10 12l-5.5 5.5M11.5 6.5 17 12l-5.5 5.5M19.5 12h.01" },
  flame: {
    fill: "M12 2.8c.6 2.5 2.2 4.2 3.8 5.8 1.6 1.6 3 3.4 3 6a6.8 6.8 0 0 1-13.6 0c0-2.1.9-3.8 2.2-5 .2 1.4.9 2.5 1.9 3-.4-3.5.9-6.8 2.7-9.8z",
  },
  cap: {
    fill: "M12 4.5 1.8 9.3 12 14.1l10.2-4.8zM6.3 12v3.8c1.6 1.5 3.6 2.2 5.7 2.2s4.1-.7 5.7-2.2V12L12 14.7z",
    stroke: "M21 9.6v5.4",
  },
  bolt: { fill: "M13.5 2.5 4.5 13.5h6l-1.5 8 9.5-11.5h-6.2z" },
  book: {
    fill: "M11.2 6.6C9.3 5.2 6.4 4.6 3 5v13.2c3.3-.4 6.2.2 8.2 1.6zM12.8 6.6c1.9-1.4 4.8-2 8.2-1.6v13.2c-3.3-.4-6.2.2-8.2 1.6z",
  },
  heart: {
    fill: "M12 20.5S3.5 15.7 3.5 9.6A4.6 4.6 0 0 1 12 7.1a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 10.9-8.5 10.9z",
  },
  medal: {
    fill: "M12 3.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12z",
    stroke: "M8.6 14.6 7.2 21l4.8-2.6 4.8 2.6-1.4-6.4",
    cut: "M12 6.8l1 2.1 2.3.3-1.65 1.6.4 2.3L12 12l-2.05 1.1.4-2.3L8.7 9.2l2.3-.3z",
  },
};

/** How a badge looks: its colour, pictogram and the number it counts, if any. */
interface Badge {
  readonly tone: Tone;
  readonly pictogram: Pictogram;
  readonly count?: string;
}

/**
 * The Achievement IDs the server's catalogue has today (apps/server/src/Achievements.ts).
 * The contract types an ID as a plain string, so the badge narrows it here.
 */
type KnownAchievementId =
  | "first-session"
  | "perfect-session"
  | "run-10"
  | "streak-3"
  | "streak-7"
  | "streak-30"
  | "lesson-mastered"
  | "xp-100"
  | "xp-500"
  | "mastered-50"
  | "rumble-clear"
  | "rumble-perfect-clear";

/** Each known Achievement's badge, by ID: every known ID must have one. */
const badges: Record<KnownAchievementId, Badge> = {
  "first-session": { tone: "coral", pictogram: "flag" },
  "perfect-session": { tone: "amber", pictogram: "star" },
  "run-10": { tone: "sky", pictogram: "run", count: "10" },
  "streak-3": { tone: "orange", pictogram: "flame", count: "3" },
  "streak-7": { tone: "orange", pictogram: "flame", count: "7" },
  "streak-30": { tone: "orange", pictogram: "flame", count: "30" },
  "lesson-mastered": { tone: "violet", pictogram: "cap" },
  "xp-100": { tone: "amber", pictogram: "bolt", count: "100" },
  "xp-500": { tone: "amber", pictogram: "bolt", count: "500" },
  "mastered-50": { tone: "teal", pictogram: "book", count: "50" },
  "rumble-clear": { tone: "coral", pictogram: "heart" },
  "rumble-perfect-clear": { tone: "violet", pictogram: "heart" },
};

const isKnown = (achievementId: string): achievementId is KnownAchievementId =>
  Object.hasOwn(badges, achievementId);

/**
 * For an Achievement a newer server added that this web app doesn't know yet:
 * a plain medal, so it still shows rather than breaking the grid.
 */
const fallback: Badge = { tone: "coral", pictogram: "medal" };

/**
 * An Achievement's round badge: a coloured disc with its own pictogram, and
 * the number it counts on a ribbon. Locked ones are greyed out by the
 * stylesheet. Decorative: the Achievement's title sits next to it.
 */
export const AchievementBadge = <M>(h: Html.H<M>, achievementId: string) => {
  const { tone, pictogram, count } = isKnown(achievementId) ? badges[achievementId] : fallback;
  const art = pictograms[pictogram];
  // With a ribbon, the pictogram shrinks a little and rises to make room.
  const placed = count === undefined ? "translate(12 12)" : "translate(13.2 8.6) scale(0.9)";
  return h.svg
    .class("achievement-badge")
    .attrs({
      viewBox: "0 0 48 48",
      width: "48",
      height: "48",
      "data-tone": tone,
      "aria-hidden": "true",
    })
    .children(
      h.circle.class("achievement-badge-disc").attrs({ cx: "24", cy: "24", r: "22" }),
      h.circle.class("achievement-badge-ring").attrs({ cx: "24", cy: "24", r: "18" }),
      h.path.class("achievement-badge-shine").attr("d", "M10.5 19a14.5 14.5 0 0 1 8-8.5"),
      h.g
        .attr("transform", placed)
        .children(
          art.fill !== undefined && h.path.class("achievement-badge-fill").attr("d", art.fill),
          art.stroke !== undefined &&
            h.path.class("achievement-badge-stroke").attr("d", art.stroke),
          art.cut !== undefined && h.path.class("achievement-badge-cut").attr("d", art.cut),
        ),
      count !== undefined &&
        h.g
          .class("achievement-badge-ribbon")
          .children(
            h.rect.attrs({ x: "12", y: "33", width: "24", height: "11", rx: "5.5" }),
            h.svgText.attrs({ x: "24", y: "41.6", "text-anchor": "middle" }).children(count),
          ),
    );
};
