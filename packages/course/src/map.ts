/**
 * The maps Places are shown on: the world map of Pays du monde, a map per
 * country for the Atlas Courses, and a physical world map. Shapes come from
 * Natural Earth (see `map/README.md`), projected once into map units.
 *
 * Each map's shapes live in `map/<id>.svg`, a sprite with a `#land` path for
 * the land around its places, a `#frames` path for its insets (such as
 * Alaska's), and a `#places` group of one `<path>` per place, its code as
 * `id`. Browsers draw them with `<use href="{map.url}#FR">`, so the geometry
 * is a separate asset that is loaded once and cached, not part of the app's
 * JavaScript.
 */

import { atlasMapsData } from "./atlasMapsData.ts";
import { worldMapData } from "./worldMapData.ts";

/** A box in map units: left, top, right, bottom. */
export type Box = readonly [number, number, number, number];

/** What a place that is not land is: drawn as water, relief or a line. */
export type PlaceKind = "sea" | "range" | "river";

/** What the build scripts generate for each map. */
export interface PlaceMapData {
  /** The map's size in map units. */
  readonly width: number;
  readonly height: number;
  readonly places: Readonly<
    Record<
      string,
      {
        /** The box around its main part, e.g. mainland France without French Guiana. */
        readonly box: Box;
        /** Its area in square map units; for a river, that of its box. */
        readonly area: number;
        /** Absent for land, such as a country or a département. */
        readonly kind?: PlaceKind;
      }
    >
  >;
}

export type MapId = "world" | keyof typeof atlasMapsData;

export interface PlaceMap extends PlaceMapData {
  readonly id: MapId;
  /** The URL of the map's sprite. */
  readonly url: string;
  /** How a screen reader names the map, e.g. "Carte de France". */
  readonly title: string;
  /**
   * A country map is always shown whole, the place highlighted on it. A world
   * map is shown zoomed in on the place, with its neighbours.
   */
  readonly shownWhole: boolean;
  /**
   * Whether the places cover the map's land, as countries or départements do,
   * so they are drawn as land around the highlighted one. Seas and rivers don't.
   */
  readonly placesAreLand: boolean;
}

// One literal URL per sprite, so the bundler finds and copies each of them.
const urls: Record<MapId, string> = {
  world: new URL("../map/world.svg", import.meta.url).href,
  physical: new URL("../map/physical.svg", import.meta.url).href,
  "fr-departements": new URL("../map/fr-departements.svg", import.meta.url).href,
  "fr-regions": new URL("../map/fr-regions.svg", import.meta.url).href,
  us: new URL("../map/us.svg", import.meta.url).href,
  ca: new URL("../map/ca.svg", import.meta.url).href,
  de: new URL("../map/de.svg", import.meta.url).href,
  es: new URL("../map/es.svg", import.meta.url).href,
  it: new URL("../map/it.svg", import.meta.url).href,
  ch: new URL("../map/ch.svg", import.meta.url).href,
  au: new URL("../map/au.svg", import.meta.url).href,
  br: new URL("../map/br.svg", import.meta.url).href,
  mx: new URL("../map/mx.svg", import.meta.url).href,
};

const titles: Record<MapId, string> = {
  world: "Carte du monde",
  physical: "Carte du monde",
  "fr-departements": "Carte de France",
  "fr-regions": "Carte de France",
  us: "Carte des États-Unis",
  ca: "Carte du Canada",
  de: "Carte de l’Allemagne",
  es: "Carte de l’Espagne",
  it: "Carte de l’Italie",
  ch: "Carte de la Suisse",
  au: "Carte de l’Australie",
  br: "Carte du Brésil",
  mx: "Carte du Mexique",
};

const placeMap = (id: MapId, data: PlaceMapData): PlaceMap => ({
  ...data,
  id,
  url: urls[id],
  title: titles[id],
  shownWhole: id !== "world" && id !== "physical",
  placesAreLand: id !== "physical",
});

export const maps: Readonly<Record<MapId, PlaceMap>> = {
  world: placeMap("world", worldMapData),
  ...(Object.fromEntries(
    Object.entries(atlasMapsData).map(([id, data]) => [id, placeMap(id as MapId, data)]),
  ) as Record<Exclude<MapId, "world">, PlaceMap>),
};

/** The map of Pays du monde. */
export const worldMap: PlaceMap = maps.world;

/** Width over height of every highlight view, like a flag. */
export const highlightAspect = 4 / 3;

export interface HighlightView {
  /** The part of the map to show: x, y, width, height in map units. */
  readonly viewBox: readonly [number, number, number, number];
  /**
   * Where to draw the map again, as x offsets, so a view that crosses the
   * world map's left or right edge still shows land there.
   */
  readonly copies: ReadonlyArray<number>;
  /**
   * A circle around a place too small to see at this scale, such as the
   * Vatican or Paris; null when its shape is big enough.
   */
  readonly marker: { readonly cx: number; readonly cy: number; readonly r: number } | null;
}

/** Narrowest view of a world map, in map units: about 36° of longitude, so neighbours show. */
const minWidth = 200;
/** How much wider than the place the view is. */
const padding = 1.6;
/**
 * A place gets a marker when a square of its area would be narrower than
 * this share of the view's width, so a scatter of atolls gets one too.
 */
const markerBelow = 0.05;
/** The same on a map shown whole, where every place is small. */
const markerBelowWhole = 0.013;

/** A view of the map that shows the place: the whole map, or centred on it with room for its neighbours. */
export const highlightView = (mapId: MapId, code: string): HighlightView => {
  const map = maps[mapId];
  const place = map.places[code];
  if (place === undefined) throw new Error(`No shape for ${code} on map ${mapId}`);
  const [x0, y0, x1, y1] = place.box;
  const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
  // A river's box is not its size: it is never circled when shown zoomed in.
  const tiny = (width: number, share: number) =>
    place.kind !== "river" && Math.sqrt(place.area) < width * share;
  if (map.shownWhole) {
    return {
      viewBox: [0, 0, map.width, map.height],
      copies: [0],
      marker: tiny(map.width, markerBelowWhole) ? { cx, cy, r: map.width * 0.03 } : null,
    };
  }
  let width = Math.max(minWidth, (x1 - x0) * padding, (y1 - y0) * padding * highlightAspect);
  let height = width / highlightAspect;
  if (height > map.height) {
    height = map.height;
    width = height * highlightAspect;
  }
  const x = cx - width / 2;
  const y = Math.min(Math.max(cy - height / 2, 0), map.height - height);
  const copies = [-map.width, 0, map.width].filter(
    (offset) => x < offset + map.width && offset < x + width,
  );
  return {
    viewBox: [x, y, width, height],
    copies,
    marker: tiny(width, markerBelow) ? { cx, cy, r: width * 0.06 } : null,
  };
};
