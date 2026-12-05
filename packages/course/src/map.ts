/**
 * The world map: country shapes from Natural Earth (see `map/README.md`),
 * projected once with the Miller projection into map units.
 *
 * The shapes live in `map/world.svg`, a sprite with one `<path>` per Course
 * country (its ISO code as `id`), one `#other` path for land outside the
 * Course, and a `#world` group of them all. Browsers draw them with
 * `<use href="{worldMapUrl}#FR">`, so the geometry is a separate asset that
 * is loaded once and cached, not part of the app's JavaScript.
 */

import type { CountryCode } from "./index.ts";
import { worldMapData } from "./worldMapData.ts";

/** A box in map units: left, top, right, bottom. */
export type Box = readonly [number, number, number, number];

export interface WorldMap {
  /** The map's size in map units; x wraps around at `width`. */
  readonly width: number;
  readonly height: number;
  readonly countries: Readonly<
    Record<
      CountryCode,
      {
        /** The box around the main landmass, e.g. mainland France without French Guiana. */
        readonly box: Box;
        /** All its land, in square map units. */
        readonly area: number;
      }
    >
  >;
}

export const worldMap: WorldMap = worldMapData;

/** The URL of the map sprite. */
export const worldMapUrl: string = new URL("../map/world.svg", import.meta.url).href;

/** Width over height of every highlight view, like a flag. */
export const highlightAspect = 4 / 3;

export interface HighlightView {
  /** The part of the map to show: x, y, width, height in map units. */
  readonly viewBox: readonly [number, number, number, number];
  /**
   * Where to draw the world again, as x offsets, so a view that crosses
   * the map's left or right edge still shows land there.
   */
  readonly copies: ReadonlyArray<number>;
  /**
   * A circle around a country too small to see at this scale, such as
   * the Vatican or Tuvalu; null when its shape is big enough.
   */
  readonly marker: { readonly cx: number; readonly cy: number; readonly r: number } | null;
}

/** Narrowest view, in map units: about 36° of longitude, so neighbours show. */
const minWidth = 200;
/** How much wider than the country the view is. */
const padding = 1.6;
/**
 * A country gets a marker when a square of its land area would be narrower
 * than this share of the view's width, so a scatter of atolls gets one too.
 */
const markerBelow = 0.05;

/** A view of the map centred on a country, with room for its neighbours. */
export const highlightView = (code: CountryCode): HighlightView => {
  const country = worldMap.countries[code];
  if (country === undefined) throw new Error(`No shape for ${code}`);
  const [x0, y0, x1, y1] = country.box;
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
  let width = Math.max(minWidth, (x1 - x0) * padding, (y1 - y0) * padding * highlightAspect);
  let height = width / highlightAspect;
  if (height > worldMap.height) {
    height = worldMap.height;
    width = height * highlightAspect;
  }
  const x = cx - width / 2;
  const y = Math.min(Math.max(cy - height / 2, 0), worldMap.height - height);
  const copies = [-worldMap.width, 0, worldMap.width].filter(
    (offset) => x < offset + worldMap.width && offset < x + width,
  );
  return {
    viewBox: [x, y, width, height],
    copies,
    marker: Math.sqrt(country.area) < width * markerBelow ? { cx, cy, r: width * 0.06 } : null,
  };
};
