/**
 * The diagrams the Science Courses ask the Learner to tap a part of, such as
 * an organ on the human body, drawn as schematic SVG shapes: nothing to
 * download, and the web app colours them to follow its theme.
 */

/** A part of a diagram the Learner can tap, and that a Face can highlight. */
export interface DiagramPart {
  /** Unique within its diagram, such as `"heart"`. */
  readonly id: string;
  /** French, as the Learner reads it once the answer is shown, such as "Cœur". */
  readonly label: string;
  /** SVG path data, one per shape, each filled with the even-odd rule so a ring can have a hole. */
  readonly shapes: ReadonlyArray<string>;
  /** Where its label goes, in diagram units. */
  readonly anchor: readonly [x: number, y: number];
  /** For a part too small to tap: a tap target this wide around its anchor. */
  readonly hitRadius?: number;
}

/** Text printed on a diagram, which can't be tapped, such as a trait on the tree of life. */
export interface DiagramText {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  /** In diagram units; 10 when left out. */
  readonly size?: number;
  /** Where the text sits against `x`; the middle when left out. */
  readonly align?: "start" | "middle" | "end";
}

export interface Diagram {
  readonly id: string;
  /** French, names the picture for screen readers, such as "Schéma des organes du corps humain". */
  readonly title: string;
  readonly width: number;
  readonly height: number;
  /** Shapes filled under the parts, which can't be tapped, such as the body's outline. */
  readonly decor: ReadonlyArray<string>;
  /** Lines stroked under the parts, such as orbits or the branches of a tree. */
  readonly lines?: string;
  readonly texts?: ReadonlyArray<DiagramText>;
  /** In the order the arrow keys go through them. */
  readonly parts: ReadonlyArray<DiagramPart>;
}

// ---------------------------------------------------------------------------
// Shapes, as SVG path data
// ---------------------------------------------------------------------------

const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

const circle = (cx: number, cy: number, r: number) => ellipse(cx, cy, r, r);

/** A ring between two radii: the hole is the inner circle, filled even-odd. */
const ring = (cx: number, cy: number, inner: number, outer: number) =>
  `${circle(cx, cy, outer)}${circle(cx, cy, inner)}`;

const rect = (x: number, y: number, width: number, height: number, r = 0) =>
  r === 0
    ? `M${x} ${y}h${width}v${height}h${-width}Z`
    : `M${x + r} ${y}h${width - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${height - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(width - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(height - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

// ---------------------------------------------------------------------------
// The solar system: the Sun on the left, the planets along their orbits
// ---------------------------------------------------------------------------

/** The Sun's centre, off the left edge, so the orbits curve around it. */
const sun = [-60, 75] as const;
const orbit = (x: number) => circle(sun[0], sun[1], x - sun[0]);
const planet = (id: string, label: string, x: number, r: number, hitRadius?: number) => ({
  id,
  label,
  shapes: [circle(x, 75, r)],
  anchor: [x, 75 - r - 8] as const,
  ...(hitRadius === undefined ? {} : { hitRadius }),
});
/** A belt between two distances from the Sun, its label above it. */
const belt = (id: string, label: string, from: number, to: number) => ({
  id,
  label,
  shapes: [ring(sun[0], sun[1], from - sun[0], to - sun[0])],
  anchor: [(from + to) / 2, 20] as const,
});

const solarSystem: Diagram = {
  id: "solar-system",
  title: "Schéma du système solaire",
  width: 400,
  height: 150,
  decor: [],
  lines: [44, 66, 88, 110, 165, 220, 270, 312].map(orbit).join(""),
  parts: [
    {
      id: "sun",
      label: "Soleil",
      shapes: [circle(sun[0], sun[1], 85)],
      anchor: [12, 75],
    },
    planet("mercury", "Mercure", 44, 4, 11),
    planet("venus", "Vénus", 66, 6, 11),
    planet("earth", "Terre", 88, 6.5, 11),
    planet("mars", "Mars", 110, 5, 11),
    belt("asteroid-belt", "Ceinture d’astéroïdes", 124, 138),
    planet("jupiter", "Jupiter", 165, 17),
    {
      id: "saturn",
      label: "Saturne",
      shapes: [circle(220, 75, 14), `${ellipse(220, 75, 26, 6)}${ellipse(220, 75, 19, 3.5)}`],
      anchor: [220, 53],
    },
    planet("uranus", "Uranus", 270, 11),
    planet("neptune", "Neptune", 312, 11),
    belt("kuiper-belt", "Ceinture de Kuiper", 342, 394),
  ],
};

// ---------------------------------------------------------------------------
// The human body: its organs, then its skeleton
// ---------------------------------------------------------------------------

const organs: Diagram = {
  id: "organs",
  title: "Schéma des organes du corps humain",
  width: 200,
  height: 340,
  decor: [
    circle(100, 38, 26),
    rect(90, 60, 20, 18),
    rect(56, 74, 88, 172, 24),
    rect(32, 80, 22, 135, 11),
    rect(146, 80, 22, 135, 11),
    rect(60, 228, 36, 110, 14),
    rect(104, 228, 36, 110, 14),
  ],
  parts: [
    { id: "brain", label: "Cerveau", shapes: [ellipse(100, 32, 18, 13)], anchor: [100, 32] },
    {
      id: "trachea",
      label: "Trachée",
      shapes: [rect(96, 64, 8, 36, 3)],
      anchor: [100, 82],
      hitRadius: 9,
    },
    {
      id: "lungs",
      label: "Poumons",
      shapes: [ellipse(78, 124, 17, 28), ellipse(122, 124, 17, 28)],
      anchor: [74, 118],
    },
    { id: "heart", label: "Cœur", shapes: [ellipse(104, 134, 10, 12)], anchor: [104, 134] },
    { id: "liver", label: "Foie", shapes: [ellipse(84, 168, 24, 11)], anchor: [82, 168] },
    { id: "stomach", label: "Estomac", shapes: [ellipse(121, 172, 15, 12)], anchor: [122, 172] },
    {
      id: "pancreas",
      label: "Pancréas",
      shapes: [rect(90, 183, 28, 7, 3.5)],
      anchor: [104, 186],
      hitRadius: 9,
    },
    {
      id: "kidneys",
      label: "Reins",
      shapes: [ellipse(68, 192, 6, 10), ellipse(132, 192, 6, 10)],
      anchor: [68, 192],
    },
    {
      id: "large-intestine",
      label: "Gros intestin",
      shapes: [`${rect(74, 200, 52, 44, 10)}${rect(83, 208, 34, 28, 6)}`],
      anchor: [100, 240],
    },
    {
      id: "small-intestine",
      label: "Intestin grêle",
      shapes: [ellipse(100, 222, 15, 12)],
      anchor: [100, 222],
    },
    { id: "bladder", label: "Vessie", shapes: [ellipse(100, 256, 10, 8)], anchor: [100, 256] },
  ],
};

/** A shape and its mirror across the body's middle, for the two arms or legs. */
const pair = (shape: (x: number) => string, left: number, width: number) => [
  shape(left),
  shape(200 - left - width),
];

const skeleton: Diagram = {
  id: "skeleton",
  title: "Schéma du squelette humain",
  width: 200,
  height: 360,
  decor: [
    rect(95, 58, 10, 14, 2),
    ...pair((x) => rect(x, 144, 7, 58, 3), 40, 7),
    ...pair((x) => rect(x, 144, 6, 58, 3), 49, 6),
    ...pair((x) => rect(x, 318, 4, 34, 2), 86, 4),
    ...pair((x) => ellipse(x, 355, 9, 4), 76, 0),
  ],
  parts: [
    { id: "skull", label: "Crâne", shapes: [circle(100, 30, 22)], anchor: [100, 26] },
    {
      id: "jaw",
      label: "Mandibule",
      shapes: [rect(86, 47, 28, 10, 5)],
      anchor: [100, 52],
      hitRadius: 9,
    },
    {
      id: "collarbone",
      label: "Clavicule",
      shapes: pair((x) => rect(x, 72, 30, 6, 3), 64, 30),
      anchor: [79, 75],
    },
    {
      id: "ribs",
      label: "Côtes",
      shapes: [0, 1, 2, 3].flatMap((i) => pair((x) => rect(x, 86 + i * 12, 27, 7, 3.5), 67, 27)),
      anchor: [80, 105],
    },
    {
      id: "sternum",
      label: "Sternum",
      shapes: [rect(96, 82, 8, 46, 3)],
      anchor: [100, 105],
      hitRadius: 8,
    },
    {
      id: "spine",
      label: "Colonne vertébrale",
      shapes: [0, 1, 2, 3, 4, 5, 6].map((i) => rect(95, 132 + i * 11, 10, 9, 2)),
      anchor: [100, 170],
      hitRadius: 10,
    },
    {
      id: "pelvis",
      label: "Bassin",
      shapes: [`${rect(66, 208, 68, 30, 14)}${ellipse(100, 225, 13, 9)}`],
      anchor: [100, 212],
    },
    {
      id: "humerus",
      label: "Humérus",
      shapes: pair((x) => rect(x, 82, 10, 58, 5), 43, 10),
      anchor: [48, 110],
    },
    {
      id: "phalanges",
      label: "Phalanges",
      shapes: [0, 1, 2, 3].flatMap((i) => pair((x) => rect(x, 206, 3, 18, 1.5), 37 + i * 5, 3)),
      anchor: [45, 214],
      hitRadius: 12,
    },
    {
      id: "femur",
      label: "Fémur",
      shapes: pair((x) => rect(x, 242, 12, 60, 6), 72, 12),
      anchor: [78, 272],
    },
    {
      id: "kneecap",
      label: "Rotule",
      shapes: pair((x) => circle(x, 308, 5), 78, 0),
      anchor: [78, 308],
      hitRadius: 8,
    },
    {
      id: "tibia",
      label: "Tibia",
      shapes: pair((x) => rect(x, 316, 10, 38, 5), 73, 10),
      anchor: [78, 335],
    },
  ],
};

// ---------------------------------------------------------------------------
// The Earth: its layers, inside, then the atmosphere's
// ---------------------------------------------------------------------------

const earthLayers: Diagram = {
  id: "earth-layers",
  title: "Coupe de la Terre",
  width: 300,
  height: 300,
  decor: [],
  parts: [
    {
      id: "crust",
      label: "Croûte terrestre",
      shapes: [ring(150, 150, 130, 144)],
      anchor: [150, 13],
    },
    {
      id: "upper-mantle",
      label: "Manteau supérieur",
      shapes: [ring(150, 150, 104, 130)],
      anchor: [150, 33],
    },
    {
      id: "lower-mantle",
      label: "Manteau inférieur",
      shapes: [ring(150, 150, 72, 104)],
      anchor: [150, 62],
    },
    {
      id: "outer-core",
      label: "Noyau externe",
      shapes: [ring(150, 150, 40, 72)],
      anchor: [150, 94],
    },
    {
      id: "inner-core",
      label: "Noyau interne",
      shapes: [circle(150, 150, 40)],
      anchor: [150, 150],
    },
  ],
};

const atmosphere: Diagram = {
  id: "atmosphere",
  title: "Schéma des couches de l’atmosphère",
  width: 300,
  height: 320,
  // The ground, under the lowest layer.
  decor: [rect(0, 300, 300, 20)],
  texts: [
    { x: 296, y: 247, text: "≈ 12 km", size: 9, align: "end" },
    { x: 296, y: 177, text: "≈ 50 km", size: 9, align: "end" },
    { x: 296, y: 117, text: "≈ 85 km", size: 9, align: "end" },
    { x: 296, y: 47, text: "≈ 600 km", size: 9, align: "end" },
  ],
  parts: [
    { id: "exosphere", label: "Exosphère", shapes: [rect(0, 0, 300, 50)], anchor: [130, 25] },
    {
      id: "thermosphere",
      label: "Thermosphère",
      shapes: [rect(0, 50, 300, 70)],
      anchor: [130, 85],
    },
    { id: "mesosphere", label: "Mésosphère", shapes: [rect(0, 120, 300, 60)], anchor: [130, 150] },
    {
      id: "stratosphere",
      label: "Stratosphère",
      shapes: [rect(0, 180, 300, 70)],
      anchor: [130, 235],
    },
    {
      id: "ozone-layer",
      label: "Couche d’ozone",
      shapes: [rect(0, 192, 300, 14)],
      anchor: [130, 199],
    },
    {
      id: "troposphere",
      label: "Troposphère",
      shapes: [rect(0, 250, 300, 50)],
      anchor: [230, 275],
    },
  ],
};

// ---------------------------------------------------------------------------
// The tree of life: the animal groups, told apart by their traits
// ---------------------------------------------------------------------------

/** The groups, top to bottom, each shown by its traits until the answer names it. */
const groups: ReadonlyArray<readonly [id: string, label: string, traits: string]> = [
  ["mammals", "Mammifères", "Poils, mamelles"],
  ["birds", "Oiseaux", "Plumes, bec"],
  ["reptiles", "Reptiles", "Écailles, œufs à coquille"],
  ["amphibians", "Amphibiens", "Peau nue et humide"],
  ["fish", "Poissons", "Nageoires, branchies"],
  ["insects", "Insectes", "Six pattes"],
  ["arachnids", "Arachnides", "Huit pattes"],
  ["crustaceans", "Crustacés", "Carapace, quatre antennes"],
  ["molluscs", "Mollusques", "Corps mou"],
  ["cnidarians", "Cnidaires", "Tentacules urticants"],
];

/** The middle of a group's box, from the top. */
const groupY = (index: number) => 21 + 28 * index;

const treeOfLife: Diagram = {
  id: "tree-of-life",
  title: "Arbre du vivant",
  width: 320,
  height: 290,
  decor: [],
  // Each branching is a vertical line, with a line out to each of its branches.
  lines: [
    "M2 168H12M12 105V231M12 105H75M12 231H75",
    "M75 77V133M75 77H110M75 133H170",
    "M110 49V105M110 49H140M110 105H170",
    "M140 21V77M140 21H170M140 49H170M140 77H170",
    "M75 189V273M75 189H140M75 245H170M75 273H170",
    "M140 161V217M140 161H170M140 189H170M140 217H170",
  ].join(""),
  texts: [
    { x: 16, y: 101, text: "vertèbres", size: 8, align: "start" },
    { x: 16, y: 227, text: "pas de vertèbres", size: 8, align: "start" },
    { x: 78, y: 73, text: "4 membres", size: 8, align: "start" },
    { x: 78, y: 185, text: "pattes articulées", size: 8, align: "start" },
    ...groups.map(([, , traits], index) => ({ x: 240, y: groupY(index) + 3.5, text: traits })),
  ],
  parts: groups.map(([id, label], index) => ({
    id,
    label,
    shapes: [rect(170, groupY(index) - 11, 140, 22, 11)],
    anchor: [240, groupY(index)] as const,
  })),
};

// ---------------------------------------------------------------------------

/** Every diagram, by ID. */
export const diagrams: Readonly<Record<string, Diagram>> = Object.fromEntries(
  [solarSystem, organs, skeleton, earthLayers, atmosphere, treeOfLife].map((diagram) => [
    diagram.id,
    diagram,
  ]),
);

/** A diagram's part, or undefined when the diagram has no such part. */
export const diagramPart = (diagram: string, part: string): DiagramPart | undefined =>
  diagrams[diagram]?.parts.find((candidate) => candidate.id === part);
