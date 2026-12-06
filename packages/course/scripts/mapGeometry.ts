/**
 * Geometry shared by the map build scripts: simplifying projected outlines,
 * writing them as compact SVG paths, and measuring them.
 */

export type Position = readonly [number, number];
export type Ring = ReadonlyArray<Position>;
export type Polygon = ReadonlyArray<Ring>;
export type Line = ReadonlyArray<Position>;
/** A box: left, top, right, bottom. */
export type Box = readonly [number, number, number, number];

/** Douglas–Peucker within `tolerance` map units, keeping the first and last points. */
export const simplify = (ring: Ring, tolerance: number): Ring => {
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

/** Numbers of an SVG path, written as tersely as SVG allows. */
const numbers = (values: ReadonlyArray<number>) =>
  values.map((value, index) => (index > 0 && value >= 0 ? " " : "") + value / 10).join("");

/** An SVG path of closed rings in relative moves, at 0.1 map unit. */
export const pathOf = (polygons: ReadonlyArray<Polygon>, tolerance: number): string => {
  let d = "";
  // Where the pen is, in tenths of a map unit. A path starts at the origin,
  // so its first relative move is also absolute.
  let [x, y] = [0, 0];
  for (const polygon of polygons) {
    for (const ring of polygon) {
      const moves: Array<number> = [];
      const [startX, startY] = [x, y];
      for (const [px, py] of simplify(ring, tolerance).slice(0, -1)) {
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

/** An SVG path of open lines, such as rivers, in relative moves, at 0.1 map unit. */
export const pathOfLines = (lines: ReadonlyArray<Line>, tolerance: number): string => {
  let d = "";
  let [x, y] = [0, 0];
  for (const line of lines) {
    const moves: Array<number> = [];
    for (const [px, py] of simplify(line, tolerance)) {
      const [nx, ny] = [round(px), round(py)];
      if (moves.length > 0 && nx === x && ny === y) continue;
      moves.push(nx - x, ny - y);
      [x, y] = [nx, ny];
    }
    if (moves.length < 4) continue;
    d += `m${numbers(moves.slice(0, 2))}l${numbers(moves.slice(2))}`;
  }
  return d;
};

export const boxOfPoints = (points: ReadonlyArray<Position>): Box => {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};

/** The box around a polygon's outer ring. */
export const boxOf = (polygon: Polygon): Box => boxOfPoints(polygon[0]!);

/** The area inside a polygon's outer ring. */
export const area = (polygon: Polygon) => {
  const ring = polygon[0]!;
  let sum = 0;
  for (let index = 0; index < ring.length - 1; index++) {
    sum += ring[index]![0] * ring[index + 1]![1] - ring[index + 1]![0] * ring[index]![1];
  }
  return Math.abs(sum / 2);
};

/** The box around nothing, which `union` with any box leaves as that box. */
export const emptyBox: Box = [Infinity, Infinity, -Infinity, -Infinity];

/** The smallest box around both. */
export const union = (a: Box, b: Box): Box => [
  Math.min(a[0], b[0]),
  Math.min(a[1], b[1]),
  Math.max(a[2], b[2]),
  Math.max(a[3], b[3]),
];

/**
 * The box around a place's main landmass: its largest polygon, grown with
 * the polygons close to it, so France's box leaves out French Guiana.
 */
export const mainBox = (polygons: ReadonlyArray<Polygon>): Box => {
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
      box = union(box, rest[index]!);
      rest.splice(index, 1);
      grown = true;
    }
  }
  return box;
};

/** Rounded to 0.1 map unit, as the generated data stores it. */
export const tenth = (value: number) => Math.round(value * 10) / 10;
