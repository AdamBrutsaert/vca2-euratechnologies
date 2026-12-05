/**
 * Builds the world map from Natural Earth's 1:50m Admin 0 countries
 * (see `map/README.md`):
 *
 *     node scripts/build-world-map.ts path/to/ne_50m_admin_0_countries.geojson
 *
 * It projects every country with the Miller projection, simplifies the
 * outlines and writes `map/world.svg`, a sprite with one `<path>` per Course
 * country, plus `src/worldMapData.ts`, the box around each country's main
 * landmass and its land area. Run `vp fmt` afterwards.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { countriesOfTheWorld } from "../src/index.ts";

type Position = readonly [number, number];
type Ring = ReadonlyArray<Position>;
type Polygon = ReadonlyArray<Ring>;

interface Feature {
  readonly properties: { readonly ISO_A2_EH: string; readonly ADM0_A3: string };
  readonly geometry:
    | { readonly type: "Polygon"; readonly coordinates: Polygon }
    | { readonly type: "MultiPolygon"; readonly coordinates: ReadonlyArray<Polygon> };
}

/** Map units across the whole world. */
const width = 2000;
/** Latitudes kept: Antarctica is not drawn. */
const north = 84;
const south = -58;
/** Douglas–Peucker tolerance, in map units. */
const tolerance = 0.2;

const scale = width / (2 * Math.PI);
const millerY = (latitude: number) =>
  1.25 * Math.log(Math.tan(Math.PI / 4 + (0.4 * latitude * Math.PI) / 180));
const top = millerY(north);
const height = Math.round((top - millerY(south)) * scale);

const project = ([longitude, latitude]: Position): Position => [
  ((longitude + 180) / 360) * width,
  (top - millerY(Math.max(south, Math.min(north, latitude)))) * scale,
];

/** Disputed areas drawn as part of the UN member that claims them. */
const mergedInto: Record<string, string> = { SOL: "SO", CYN: "CY" };

const [input] = process.argv.slice(2);
if (input === undefined) throw new Error("Usage: node scripts/build-world-map.ts <geojson>");
const features: ReadonlyArray<Feature> = JSON.parse(readFileSync(input, "utf8")).features;

const courseCodes = new Set(
  countriesOfTheWorld.lessons.flatMap((lesson) => lesson.countries.map((country) => country.code)),
);

const polygonsByCode = new Map<string, Array<Polygon>>();
const otherLand: Array<Polygon> = [];
for (const feature of features) {
  const { ISO_A2_EH, ADM0_A3 } = feature.properties;
  if (ADM0_A3 === "ATA") continue;
  const code = mergedInto[ADM0_A3] ?? ISO_A2_EH;
  const polygons =
    feature.geometry.type === "Polygon"
      ? [feature.geometry.coordinates]
      : feature.geometry.coordinates;
  const projected = polygons.map((polygon) => polygon.map((ring) => ring.map(project)));
  if (courseCodes.has(code)) {
    polygonsByCode.set(code, [...(polygonsByCode.get(code) ?? []), ...projected]);
  } else {
    otherLand.push(...projected);
  }
}

const missing = [...courseCodes].filter((code) => !polygonsByCode.has(code));
if (missing.length > 0) throw new Error(`No shape for ${missing.join(", ")}`);

/** Douglas–Peucker, keeping the first and last points. */
const simplify = (ring: Ring): Ring => {
  if (ring.length <= 4) return ring;
  const keep = Array.from({ length: ring.length }, () => false);
  keep[0] = keep[ring.length - 1] = true;
  const stack: Array<[number, number]> = [[0, ring.length - 1]];
  while (stack.length > 0) {
    const [first, last] = stack.pop()!;
    const [ax, ay] = ring[first]!;
    const [bx, by] = ring[last]!;
    const length = Math.hypot(bx - ax, by - ay);
    let farthest = -1;
    let distance = tolerance;
    for (let index = first + 1; index < last; index++) {
      const [px, py] = ring[index]!;
      const d =
        length === 0
          ? Math.hypot(px - ax, py - ay)
          : Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / length;
      if (d > distance) {
        farthest = index;
        distance = d;
      }
    }
    if (farthest !== -1) {
      keep[farthest] = true;
      stack.push([first, farthest], [farthest, last]);
    }
  }
  const simplified = ring.filter((_, index) => keep[index]);
  // A tiny island would vanish: keep it as it was.
  return simplified.length >= 4 ? simplified : ring;
};

const round = (value: number) => Math.round(value * 10);

/** An SVG path in relative moves, at 0.1 map unit. */
const pathOf = (polygons: ReadonlyArray<Polygon>): string => {
  let d = "";
  // Where the pen is, in tenths of a map unit. A path starts at the origin,
  // so its first relative move is also absolute.
  let [x, y] = [0, 0];
  const numbers = (values: ReadonlyArray<number>) =>
    values.map((value, index) => (index > 0 && value >= 0 ? " " : "") + value / 10).join("");
  for (const polygon of polygons) {
    for (const ring of polygon) {
      const moves: Array<number> = [];
      const [startX, startY] = [x, y];
      for (const [px, py] of simplify(ring).slice(0, -1)) {
        const [nx, ny] = [round(px), round(py)];
        if (moves.length > 0 && nx === x && ny === y) continue;
        moves.push(nx - x, ny - y);
        [x, y] = [nx, ny];
      }
      const lines = moves.length > 2 ? `l${numbers(moves.slice(2))}` : "";
      d += `m${numbers(moves.slice(0, 2))}${lines}z`;
      // After `z` the pen is back at the ring's first point.
      [x, y] = [startX + moves[0]!, startY + moves[1]!];
    }
  }
  return d;
};

type Box = readonly [number, number, number, number];
const boxOf = (polygon: Polygon): Box => {
  const xs = polygon[0]!.map(([x]) => x);
  const ys = polygon[0]!.map(([, y]) => y);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const area = (polygon: Polygon) => {
  const ring = polygon[0]!;
  let sum = 0;
  for (let index = 0; index < ring.length - 1; index++) {
    sum += ring[index]![0] * ring[index + 1]![1] - ring[index + 1]![0] * ring[index]![1];
  }
  return Math.abs(sum / 2);
};

/**
 * The box around a country's main landmass: its largest polygon, grown with
 * the polygons close to it, so France's box leaves out French Guiana.
 */
const mainBox = (polygons: ReadonlyArray<Polygon>): Box => {
  const sorted = [...polygons].sort((a, b) => area(b) - area(a));
  let box = boxOf(sorted[0]!);
  const rest = sorted.slice(1).map(boxOf);
  for (let grown = true; grown;) {
    grown = false;
    const gap = Math.max(20, 0.5 * Math.max(box[2] - box[0], box[3] - box[1]));
    for (let index = rest.length - 1; index >= 0; index--) {
      const [x0, y0, x1, y1] = rest[index]!;
      if (x0 > box[2] + gap || x1 < box[0] - gap || y0 > box[3] + gap || y1 < box[1] - gap) {
        continue;
      }
      box = [
        Math.min(box[0], x0),
        Math.min(box[1], y0),
        Math.max(box[2], x1),
        Math.max(box[3], y1),
      ];
      rest.splice(index, 1);
      grown = true;
    }
  }
  return box;
};

const codes = [...polygonsByCode.keys()].sort();
const sprite = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">`,
  // Natural Earth 1:50m Admin 0 countries, public domain. See README.md.
  `<g id="world">`,
  `<path id="other" d="${pathOf(otherLand)}"/>`,
  ...codes.map((code) => `<path id="${code}" d="${pathOf(polygonsByCode.get(code)!)}"/>`),
  `</g>`,
  `</svg>`,
  "",
].join("\n");
writeFileSync(new URL("../map/world.svg", import.meta.url), sprite);

const boxes = codes.map((code) => {
  const polygons = polygonsByCode.get(code)!;
  const box = mainBox(polygons).map((value) => Math.round(value * 10) / 10);
  const landArea = Math.round(polygons.reduce((sum, polygon) => sum + area(polygon), 0) * 10) / 10;
  return `  ${code}: { box: [${box.join(", ")}], area: ${landArea} },`;
});
writeFileSync(
  new URL("../src/worldMapData.ts", import.meta.url),
  [
    "// Generated by scripts/build-world-map.ts. Do not edit by hand.",
    'import type { WorldMap } from "./map.ts";',
    "",
    `export const worldMapData: WorldMap = {`,
    ` width: ${width},`,
    ` height: ${height},`,
    ` countries: {`,
    ...boxes,
    ` },`,
    `};`,
    "",
  ].join("\n"),
);

console.log(`Wrote ${codes.length} countries, ${Math.round(sprite.length / 1024)} KiB of SVG.`);
