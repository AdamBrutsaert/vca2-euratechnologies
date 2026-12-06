/**
 * Builds the maps of the Atlas Courses from Natural Earth (see `map/README.md`):
 *
 *     node scripts/build-atlas-maps.ts path/to/natural-earth/geojson
 *
 * The folder holds Natural Earth's GeoJSON files, named as in the
 * natural-earth-vector repository. `mapshaper` must be on the PATH: it merges
 * provinces into the regions some Courses ask about.
 *
 * Each country map is projected on its own, with far-away parts such as
 * Alaska or the French overseas départements drawn in framed insets, and
 * written as `map/<id>.svg`, a sprite with a `#land` path for the land
 * around the places, a `#frames` path for the insets, and a `#places` group
 * of one `<path>` per place (its code as `id`). The physical map is a world
 * map like `world.svg` with seas, rivers and mountain ranges as its places.
 * `src/atlasMapsData.ts` gets each map's size and each place's box and area.
 * Run `vp fmt` afterwards.
 */

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  area,
  type Box,
  boxOfPoints,
  emptyBox,
  type Line,
  mainBox,
  pathOf,
  pathOfLines,
  type Polygon,
  type Position,
  tenth,
  union,
} from "./mapGeometry.ts";

type Properties = Readonly<Record<string, unknown>>;
type Geometry =
  | { readonly type: "Polygon"; readonly coordinates: Polygon }
  | { readonly type: "MultiPolygon"; readonly coordinates: ReadonlyArray<Polygon> }
  | { readonly type: "LineString"; readonly coordinates: Line }
  | { readonly type: "MultiLineString"; readonly coordinates: ReadonlyArray<Line> };
interface Feature {
  readonly type: "Feature";
  readonly properties: Properties;
  readonly geometry: Geometry | null;
}

const [folder] = process.argv.slice(2);
if (folder === undefined) throw new Error("Usage: node scripts/build-atlas-maps.ts <folder>");
const work = mkdtempSync(join(tmpdir(), "atlas-maps-"));

const read = (path: string): ReadonlyArray<Feature> =>
  JSON.parse(readFileSync(path, "utf8")).features;
const source = (name: string) => join(folder, `${name}.geojson`);

/** Runs mapshaper on features, returning what it writes. */
const mapshaper = (features: ReadonlyArray<Feature>, ...commands: Array<string>) => {
  const input = join(work, "in.json");
  const output = join(work, "out.json");
  writeFileSync(input, JSON.stringify({ type: "FeatureCollection", features }));
  execFileSync(
    "mapshaper",
    ["-quiet", "-i", input, ...commands, "-o", output, "force", "geojson-type=FeatureCollection"],
    {
      stdio: ["ignore", "ignore", "inherit"],
    },
  );
  return read(output);
};

const polygonsOf = (geometry: Geometry | null): ReadonlyArray<Polygon> => {
  if (geometry === null) return [];
  if (geometry.type === "Polygon") return [geometry.coordinates];
  if (geometry.type === "MultiPolygon") return geometry.coordinates;
  return [];
};
const linesOf = (geometry: Geometry | null): ReadonlyArray<Line> => {
  if (geometry === null) return [];
  if (geometry.type === "LineString") return [geometry.coordinates];
  if (geometry.type === "MultiLineString") return geometry.coordinates;
  return [];
};

// ---------------------------------------------------------------------------
// Projections
// ---------------------------------------------------------------------------

type Project = (position: Position) => Position;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * A projection fitted to an area given in longitude and latitude: a Lambert
 * conformal conic for wide areas away from the equator, else an
 * equirectangular one squeezed by the cosine of its middle latitude. North is up.
 */
const projectionFor = ([west, south, east, north]: Box): Project => {
  const lon0 = (west + east) / 2;
  const span = north - south;
  if (span < 12 || south * north <= 0) {
    const squeeze = Math.cos(radians((south + north) / 2));
    return ([lon, lat]) => [radians(lon - lon0) * squeeze, -radians(lat)];
  }
  const [lat1, lat2] = [radians(south + span / 6), radians(north - span / 6)];
  const t = (lat: number) => Math.tan(Math.PI / 4 + lat / 2);
  const n = Math.log(Math.cos(lat1) / Math.cos(lat2)) / Math.log(t(lat2) / t(lat1));
  const f = (Math.cos(lat1) * t(lat1) ** n) / n;
  const rho0 = f / t(radians((south + north) / 2)) ** n;
  return ([lon, lat]) => {
    const rho = f / t(radians(lat)) ** n;
    const theta = n * radians(lon - lon0);
    return [rho * Math.sin(theta), -(rho0 - rho * Math.cos(theta))];
  };
};

/** Longitudes moved by whole turns to within half a turn of `around`, so Alaska's Aleutians stay together. */
const unwrap =
  (around: number) =>
  ([lon, lat]: Position): Position => [lon + 360 * Math.round((around - lon) / 360), lat];

const lonLatBox = (polygons: ReadonlyArray<Polygon>): Box =>
  boxOfPoints(polygons.flatMap((polygon) => polygon[0]!));

const mapPolygons = (polygons: ReadonlyArray<Polygon>, f: Project) =>
  polygons.map((polygon) => polygon.map((ring) => ring.map(f)));

// ---------------------------------------------------------------------------
// Country maps
// ---------------------------------------------------------------------------

interface Inset {
  /** The places drawn in it. */
  readonly codes: ReadonlyArray<string>;
  /** Where, as a share of the main area's width and height from its top left. */
  readonly at: readonly [number, number, number, number];
  /** Only the land within this box, in longitude and latitude, such as Hawaii without its far atolls. */
  readonly within?: Box;
}

interface CountryMap {
  readonly id: string;
  /** The country's Natural Earth `adm0_a3`. */
  readonly country: string;
  /**
   * The place an Admin 1 feature belongs to; features of one place are
   * merged. "land" draws it as land around the places, undefined leaves it out.
   */
  readonly placeOf: (properties: Properties) => string | undefined;
  readonly insets?: ReadonlyArray<Inset>;
}

const iso = (properties: Properties) => String(properties["iso_3166_2"]);

/** Département codes, as Natural Earth spells the overseas ones. */
const overseasDepartments: Record<string, string> = {
  "FR-GP": "FR-971",
  "FR-MQ": "FR-972",
  "FR-GF": "FR-973",
  "FR-RE": "FR-974",
  "FR-YT": "FR-976",
};
/** Region codes, as Natural Earth spells the overseas ones. */
const overseasRegions: Record<string, string> = {
  "FR-GUA": "FR-GP",
  "FR-MTQ": "FR-MQ",
  "FR-GUF": "FR-GF",
  "FR-LRE": "FR-RE",
  "FR-MAY": "FR-YT",
};
/** Spain's autonomous communities: Natural Earth's region codes to ISO 3166-2. */
const spanishCommunities: Record<string, string | undefined> = {
  "ES.AN": "ES-AN",
  "ES.AR": "ES-AR",
  "ES.AS": "ES-AS",
  "ES.CB": "ES-CB",
  "ES.CL": "ES-CL",
  "ES.CM": "ES-CM",
  "ES.CN": "ES-CN",
  "ES.CT": "ES-CT",
  "ES.EX": "ES-EX",
  "ES.GA": "ES-GA",
  "ES.PM": "ES-IB",
  "ES.MU": "ES-MC",
  "ES.MD": "ES-MD",
  "ES.NA": "ES-NC",
  "ES.PV": "ES-PV",
  "ES.LO": "ES-RI",
  "ES.VC": "ES-VC",
};

const frenchOverseas = (codes: ReadonlyArray<string>): ReadonlyArray<Inset> =>
  codes.map((code, index) => ({ codes: [code], at: [-0.25, index * 0.2, 0.22, 0.18] }));

const countryMaps: ReadonlyArray<CountryMap> = [
  {
    id: "fr-departements",
    country: "FRA",
    placeOf: (p) => overseasDepartments[iso(p)] ?? iso(p),
    insets: frenchOverseas(["FR-971", "FR-972", "FR-973", "FR-974", "FR-976"]),
  },
  {
    id: "fr-regions",
    country: "FRA",
    placeOf: (p) => {
      const code = String(p["region_cod"]).trim();
      return overseasRegions[code] ?? code;
    },
    insets: frenchOverseas(["FR-GP", "FR-MQ", "FR-GF", "FR-RE", "FR-YT"]),
  },
  {
    id: "us",
    country: "USA",
    // Washington is drawn with Maryland, the state it was carved from.
    placeOf: (p) => (iso(p) === "US-DC" ? "US-MD" : iso(p)),
    insets: [
      { codes: ["US-AK"], at: [0, 0.7, 0.26, 0.3] },
      { codes: ["US-HI"], at: [0.27, 0.82, 0.16, 0.18], within: [-161, 18.5, -154.5, 22.5] },
    ],
  },
  { id: "ca", country: "CAN", placeOf: iso },
  { id: "de", country: "DEU", placeOf: iso },
  {
    id: "es",
    country: "ESP",
    // Ceuta and Melilla are autonomous cities, not communities.
    placeOf: (p) => spanishCommunities[String(p["region_cod"])] ?? "land",
    insets: [{ codes: ["ES-CN"], at: [0, 1.04, 0.36, 0.22] }],
  },
  { id: "it", country: "ITA", placeOf: (p) => String(p["region_cod"]) },
  { id: "ch", country: "CHE", placeOf: iso },
  {
    id: "au",
    country: "AUS",
    // Far-flung islands and Jervis Bay, a speck, are left out.
    placeOf: (p) => (iso(p).includes("~") || p["name"] === "Lord Howe Island" ? undefined : iso(p)),
  },
  { id: "br", country: "BRA", placeOf: iso },
  {
    id: "mx",
    country: "MEX",
    // Mexico City by its current ISO code, no longer a federal district.
    placeOf: (p) => (iso(p).includes("~") ? undefined : iso(p) === "MX-DIF" ? "MX-CMX" : iso(p)),
  },
];

/** Map units across a country's main area. */
const countryWidth = 1000;
/** Douglas–Peucker tolerance on country maps, in map units. */
const countryTolerance = 0.4;
/** Room around the map's content, as a share of the main area's width. */
const margin = 0.03;

interface Built {
  readonly id: string;
  readonly width: number;
  readonly height: number;
  readonly land: ReadonlyArray<Polygon>;
  readonly frames: ReadonlyArray<Box>;
  readonly areas: ReadonlyMap<string, ReadonlyArray<Polygon>>;
  readonly lines: ReadonlyMap<string, ReadonlyArray<Line>>;
  readonly kinds: ReadonlyMap<string, "sea" | "range" | "river">;
  readonly tolerance: number;
}

const admin1 = read(source("ne_10m_admin_1_states_provinces"));
const admin0 = read(source("ne_10m_admin_0_countries"));

const buildCountry = (spec: CountryMap): Built => {
  const features = admin1.flatMap((feature): Array<Feature> => {
    if (feature.properties["adm0_a3"] !== spec.country) return [];
    const place = spec.placeOf(feature.properties);
    return place === undefined ? [] : [{ ...feature, properties: { place } }];
  });
  const merged = new Map<string, ReadonlyArray<Polygon>>();
  for (const feature of mapshaper(features, "-dissolve", "place")) {
    merged.set(String(feature.properties["place"]), polygonsOf(feature.geometry));
  }
  const ownLand = merged.get("land") ?? [];
  merged.delete("land");

  const inInset = new Set((spec.insets ?? []).flatMap((inset) => inset.codes));
  const main = [...merged].filter(([code]) => !inInset.has(code));
  const mainLonLat = lonLatBox(main.flatMap(([, polygons]) => polygons));
  const project = projectionFor(mainLonLat);
  const projected = new Map(main.map(([code, polygons]) => [code, mapPolygons(polygons, project)]));
  const [x0, y0, x1, y1] = [...projected.values()]
    .flatMap((polygons) => polygons.map((polygon) => boxOfPoints(polygon[0]!)))
    .reduce((total, box) => union(total, box), emptyBox);
  const scale = countryWidth / (x1 - x0);
  const mainHeight = (y1 - y0) * scale;
  const toMain = ([x, y]: Position): Position => [(x - x0) * scale, (y - y0) * scale];
  const areas = new Map<string, ReadonlyArray<Polygon>>();
  for (const [code, polygons] of projected) areas.set(code, mapPolygons(polygons, toMain));

  // The land around: neighbours, clipped well outside the main area, and the
  // country's own land that is no place.
  const [west, south, east, north] = mainLonLat;
  const [padLon, padLat] = [(east - west) * 0.6, (north - south) * 0.6];
  const neighbours = mapshaper(
    admin0.filter((feature) => feature.properties["ADM0_A3"] !== spec.country),
    "-clip",
    `bbox=${[west - padLon, south - padLat, east + padLon, north + padLat].join(",")}`,
    "-dissolve",
  ).flatMap((feature) => polygonsOf(feature.geometry));
  const land = mapPolygons(mapPolygons([...neighbours, ...ownLand], project), toMain);

  const frames: Array<Box> = [];
  for (const inset of spec.insets ?? []) {
    const [fx, fy, fw, fh] = inset.at;
    const frame: Box = [
      fx * countryWidth,
      fy * mainHeight,
      (fx + fw) * countryWidth,
      (fy + fh) * mainHeight,
    ];
    frames.push(frame);
    const kept = (polygons: ReadonlyArray<Polygon>) => {
      if (inset.within === undefined) return polygons;
      const [w, s, e, n] = inset.within;
      return polygons.filter((polygon) => {
        const [pw, ps, pe, pn] = lonLatBox([polygon]);
        return pw >= w && ps >= s && pe <= e && pn <= n;
      });
    };
    const polygons = inset.codes.flatMap((code) => kept(merged.get(code) ?? []));
    const largest = [...polygons].sort((a, b) => area(b) - area(a))[0]!;
    const around = unwrap(lonLatBox([largest])[0]);
    const unwrapped = mapPolygons(polygons, around);
    const local = projectionFor(lonLatBox(unwrapped));
    const [ix0, iy0, ix1, iy1] = lonLatBox(mapPolygons(unwrapped, local));
    // Fitted inside the frame with a little room, and centred.
    const room = 0.08;
    const [frameWidth, frameHeight] = [frame[2] - frame[0], frame[3] - frame[1]];
    const fit = Math.min(
      (frameWidth * (1 - 2 * room)) / (ix1 - ix0),
      (frameHeight * (1 - 2 * room)) / (iy1 - iy0),
    );
    const [ox, oy] = [
      frame[0] + (frameWidth - (ix1 - ix0) * fit) / 2,
      frame[1] + (frameHeight - (iy1 - iy0) * fit) / 2,
    ];
    for (const code of inset.codes) {
      const inLocal = mapPolygons(mapPolygons(kept(merged.get(code) ?? []), around), local);
      areas.set(
        code,
        mapPolygons(inLocal, ([x, y]) => [ox + (x - ix0) * fit, oy + (y - iy0) * fit]),
      );
    }
  }

  // Everything moved so the map starts at 0, 0 with a margin.
  const content = [[0, 0, countryWidth, mainHeight] as Box, ...frames].reduce(
    (total, box) => union(total, box),
    emptyBox,
  );
  const pad = margin * countryWidth;
  const shift = ([x, y]: Position): Position => [x - content[0] + pad, y - content[1] + pad];
  for (const [code, polygons] of areas) areas.set(code, mapPolygons(polygons, shift));
  return {
    id: spec.id,
    width: Math.round(content[2] - content[0] + 2 * pad),
    height: Math.round(content[3] - content[1] + 2 * pad),
    land: mapPolygons(land, shift),
    frames: frames.map(([a, b, c, d]) => {
      const [sa, sb] = shift([a, b]);
      const [sc, sd] = shift([c, d]);
      return [sa, sb, sc, sd];
    }),
    areas,
    lines: new Map(),
    kinds: new Map(),
    tolerance: countryTolerance,
  };
};

// ---------------------------------------------------------------------------
// The physical map
// ---------------------------------------------------------------------------

/** As in `build-world-map.ts`: Miller, 2000 map units across, Antarctica left out. */
const worldWidth = 2000;
const worldNorth = 84;
const worldSouth = -58;
const millerScale = worldWidth / (2 * Math.PI);
const millerY = (latitude: number) =>
  1.25 * Math.log(Math.tan(Math.PI / 4 + (0.4 * latitude * Math.PI) / 180));
const millerTop = millerY(worldNorth);
const worldHeight = Math.round((millerTop - millerY(worldSouth)) * millerScale);
const miller = ([longitude, latitude]: Position): Position => [
  ((longitude + 180) / 360) * worldWidth,
  (millerTop - millerY(Math.max(worldSouth, Math.min(worldNorth, latitude)))) * millerScale,
];

/** Each sea of the Course: its code and the Natural Earth marine areas it is made of. */
const seas: Record<string, ReadonlyArray<string>> = {
  "ocean-atlantic": ["North Atlantic Ocean", "South Atlantic Ocean", "Sargasso Sea"],
  "ocean-pacific": ["North Pacific Ocean", "South Pacific Ocean"],
  "ocean-indian": ["INDIAN OCEAN"],
  "ocean-arctic": ["Arctic Ocean"],
  "sea-mediterranean": ["Mediterranean Sea"],
  "sea-north": ["North Sea"],
  "sea-baltic": ["Baltic Sea"],
  "sea-black": ["Black Sea"],
  "sea-caspian": ["Caspian Sea"],
  "sea-red": ["Red Sea"],
  "sea-caribbean": ["Caribbean Sea"],
  "sea-gulf-of-mexico": ["Gulf of Mexico"],
  "sea-english-channel": ["English Channel"],
  "sea-persian-gulf": ["Persian Gulf"],
  "sea-arabian": ["Arabian Sea"],
  "sea-south-china": ["South China Sea"],
  "sea-japan": ["Sea of Japan"],
  "sea-hudson-bay": ["Hudson Bay"],
  "sea-bengal": ["Bay of Bengal"],
};
/** Each mountain range of the Course: its code and the Natural Earth regions it is made of. */
const ranges: Record<string, ReadonlyArray<string>> = {
  "range-alps": ["ALPS"],
  "range-pyrenees": ["PYRENEES"],
  "range-himalayas": ["HIMALAYAS"],
  "range-andes": ["ANDES"],
  "range-rockies": ["ROCKY MOUNTAINS"],
  "range-appalachians": ["APPALACHIAN MTS."],
  "range-urals": ["URAL MOUNTAINS"],
  "range-atlas": ["ATLAS MOUNTAINS", "HAUT ATLAS", "ATLAS SAHARIEN", "Anti Atlas"],
  "range-caucasus": ["CAUCASUS MTS."],
  "range-carpathians": ["CARPATHIAN MOUNTAINS"],
  "range-apennines": ["APPENNINI"],
  "range-great-dividing": ["GREAT DIVIDING RANGE"],
};
/** Each river of the Course: its code and the Natural Earth river lines it is made of. */
const rivers: Record<string, ReadonlyArray<string>> = {
  "river-nile": ["Nile", "El Bahr el Abyad", "Bahr el Jebel", "Albert Nile", "Victoria Nile"],
  "river-amazon": ["Amazonas", "Marañón"],
  "river-yangtze": ["Chang Jiang", "Yangtze", "Jinsha", "Tongtian"],
  "river-mississippi": ["Mississippi"],
  "river-congo": ["Congo", "Lualaba"],
  "river-niger": ["Niger"],
  "river-ganges": ["Ganges"],
  "river-mekong": ["Mekong", "Lancang"],
  "river-st-lawrence": ["St. Lawrence"],
  "river-volga": ["Volga"],
  "river-danube": ["Danube", "Donau"],
  "river-rhine": ["Rhein", "Rhin", "Rhine"],
  "river-elbe": ["Elbe"],
  "river-seine": ["Seine"],
  "river-loire": ["Loire"],
  "river-rhone": ["Rhône"],
  "river-garonne": ["Garonne"],
  "river-tagus": ["Tajo", "Tejo"],
  "river-po": ["Po"],
};

/** Physical outlines need less detail than borders. */
const physicalTolerance = 0.3;

const gather = (
  features: ReadonlyArray<Feature>,
  nameKey: string,
  wanted: Record<string, ReadonlyArray<string>>,
) => {
  const byName = new Map<string, ReadonlyArray<Feature>>();
  for (const feature of features) {
    const name = String(feature.properties[nameKey]);
    byName.set(name, [...(byName.get(name) ?? []), feature]);
  }
  return new Map(
    Object.entries(wanted).map(([code, names]) => {
      const found = names.flatMap((name) => byName.get(name) ?? []);
      if (found.length === 0) throw new Error(`No shape for ${code}`);
      return [code, found] as const;
    }),
  );
};

const buildPhysical = (): Built => {
  const areas = new Map<string, ReadonlyArray<Polygon>>();
  const lines = new Map<string, ReadonlyArray<Line>>();
  const kinds = new Map<string, "sea" | "range" | "river">();
  const marine = gather(read(source("ne_50m_geography_marine_polys")), "name", seas);
  for (const [code, features] of marine) {
    // Merged, so the Atlantic is one ocean, not a north and a south one.
    const polygons = mapshaper(features, "-dissolve").flatMap((f) => polygonsOf(f.geometry));
    areas.set(code, mapPolygons(polygons, miller));
    kinds.set(code, "sea");
  }
  const regions = gather(read(source("ne_50m_geography_regions_polys")), "NAME", ranges);
  for (const [code, features] of regions) {
    areas.set(
      code,
      mapPolygons(
        features.flatMap((f) => polygonsOf(f.geometry)),
        miller,
      ),
    );
    kinds.set(code, "range");
  }
  const riverLines = gather(read(source("ne_50m_rivers_lake_centerlines")), "name", rivers);
  for (const [code, features] of riverLines) {
    lines.set(
      code,
      features.flatMap((f) => linesOf(f.geometry)).map((line) => line.map(miller)),
    );
    kinds.set(code, "river");
  }
  const land = read(source("ne_50m_land")).flatMap((f) =>
    mapPolygons(polygonsOf(f.geometry), miller),
  );
  return {
    id: "physical",
    width: worldWidth,
    height: worldHeight,
    land,
    frames: [],
    areas,
    lines,
    kinds,
    tolerance: physicalTolerance,
  };
};

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

const framePath = (frames: ReadonlyArray<Box>) =>
  frames
    .map(([x0, y0, x1, y1]) => {
      const [a, b, c, d] = [x0, y0, x1, y1].map(tenth);
      return `M${a} ${b}H${c}V${d}H${a}z`;
    })
    .join("");

const write = (map: Built) => {
  const codes = [...new Set([...map.areas.keys(), ...map.lines.keys()])].sort((a, b) =>
    a.localeCompare(b),
  );
  const sprite = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${map.width} ${map.height}">`,
    // Natural Earth, public domain. See README.md.
    `<path id="land" d="${pathOf(map.land, map.tolerance)}"/>`,
    `<path id="frames" d="${framePath(map.frames)}"/>`,
    `<g id="places">`,
    ...codes.map((code) => {
      const lines = map.lines.get(code);
      const d =
        lines === undefined
          ? pathOf(map.areas.get(code)!, map.tolerance)
          : pathOfLines(lines, map.tolerance);
      return `<path id="${code}" d="${d}"/>`;
    }),
    `</g>`,
    `</svg>`,
    "",
  ].join("\n");
  writeFileSync(new URL(`../map/${map.id}.svg`, import.meta.url), sprite);
  console.log(`${map.id}: ${codes.length} places, ${Math.round(sprite.length / 1024)} KiB of SVG.`);

  const places = codes.map((code) => {
    const lines = map.lines.get(code);
    const polygons = map.areas.get(code) ?? [];
    const box =
      lines === undefined ? mainBox(polygons) : boxOfPoints(lines.flatMap((line) => line));
    const kind = map.kinds.get(code);
    // A river's area is that of its box, so only short ones get a marker.
    const size =
      lines === undefined
        ? polygons.reduce((sum, polygon) => sum + area(polygon), 0)
        : (box[2] - box[0]) * (box[3] - box[1]);
    return `    "${code}": { box: [${box.map(tenth).join(", ")}], area: ${tenth(size)}${
      kind === undefined ? "" : `, kind: "${kind}"`
    } },`;
  });
  return [
    `  "${map.id}": {`,
    `    width: ${map.width},`,
    `    height: ${map.height},`,
    `    places: {`,
    ...places,
    `    },`,
    `  },`,
  ];
};

const built = [...countryMaps.map(buildCountry), buildPhysical()];
writeFileSync(
  new URL("../src/atlasMapsData.ts", import.meta.url),
  [
    "// Generated by scripts/build-atlas-maps.ts. Do not edit by hand.",
    'import type { PlaceMapData } from "./map.ts";',
    "",
    "export const atlasMapsData = {",
    ...built.flatMap(write),
    "} as const satisfies Record<string, PlaceMapData>;",
    "",
  ].join("\n"),
);
