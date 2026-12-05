/**
 * The Science Course as static, type-checked data: the 118 chemical elements,
 * with their French names, symbols, places in the periodic table and families.
 *
 * Lessons are rows of the periodic table, in Course order. The lanthanides and
 * actinides have their own Lessons, as most tables show them in their own
 * rows below the others. Drafted for human review.
 */

/**
 * The family of an element, as tables colour it. Groups 1, 2, 17 and 18 decide
 * the alkali metals, alkaline earth metals, halogens and noble gases (hydrogen
 * aside); groups 3 to 12 are transition metals, zinc's group included. The
 * superheavy elements, whose chemistry is little known, take their group's family.
 */
export type ElementFamily =
  | "alkaliMetal"
  | "alkalineEarthMetal"
  | "transitionMetal"
  | "postTransitionMetal"
  | "metalloid"
  | "nonmetal"
  | "halogen"
  | "nobleGas"
  | "lanthanide"
  | "actinide";

/** Each family's French name, lower case as in running text. */
export const familyNames: Readonly<Record<ElementFamily, string>> = {
  alkaliMetal: "métal alcalin",
  alkalineEarthMetal: "métal alcalino-terreux",
  transitionMetal: "métal de transition",
  postTransitionMetal: "métal pauvre",
  metalloid: "métalloïde",
  nonmetal: "non-métal",
  halogen: "halogène",
  nobleGas: "gaz noble",
  lanthanide: "lanthanide",
  actinide: "actinide",
};

export interface Element {
  /** Atomic number, from 1 to 118. */
  readonly number: number;
  /** Chemical symbol, such as `"Fe"`. */
  readonly symbol: string;
  /** French name, capitalised as tables print it, such as `"Fer"`. */
  readonly name: string;
  /** Other names a Learner may type for it, such as `"Wolfram"`. */
  readonly alternativeNames: ReadonlyArray<string>;
  /** Row of the periodic table, from 1 to 7. */
  readonly period: number;
  /**
   * Column of the periodic table, from 1 to 18; undefined for the lanthanides
   * (La to Lu) and actinides (Ac to Lr), shown in their own rows below.
   */
  readonly group: number | undefined;
  readonly family: ElementFamily;
}

export interface ElementLesson {
  readonly id: string;
  /** French title. */
  readonly title: string;
  /**
   * The Lesson IDs of its Prerequisites: Lessons of the same Course that must
   * be Completed before it opens. None, or left out, means open from the start.
   */
  readonly prerequisites?: ReadonlyArray<string>;
  /** In the order their Concepts are introduced: by atomic number. */
  readonly elements: ReadonlyArray<Element>;
}

export interface Elements {
  /** In Course order. */
  readonly lessons: ReadonlyArray<ElementLesson>;
}

/** The atomic number each row starts at. */
const periodStarts = [1, 3, 11, 19, 37, 55, 87];

/**
 * Where an atomic number sits in the periodic table: rows 2 and 3 skip groups
 * 3 to 12; in rows 6 and 7, the 15 elements after the second sit in the
 * lanthanide or actinide row, and group 3 of the main table stays empty.
 */
const placeOf = (number: number): { period: number; group: number | undefined } => {
  const period = periodStarts.findLastIndex((start) => start <= number) + 1;
  const offset = number - periodStarts[period - 1]!;
  if (period === 1) return { period, group: number === 1 ? 1 : 18 };
  if (offset < 2) return { period, group: offset + 1 };
  if (period <= 3) return { period, group: offset + 11 };
  if (period <= 5) return { period, group: offset + 1 };
  if (offset <= 16) return { period, group: undefined };
  return { period, group: offset - 13 };
};

type Row = readonly [
  number: number,
  symbol: string,
  name: string,
  family: ElementFamily,
  alternativeNames?: ReadonlyArray<string>,
];

const lesson = (
  id: string,
  title: string,
  prerequisites: ReadonlyArray<string>,
  rows: ReadonlyArray<Row>,
): ElementLesson => ({
  id,
  title,
  prerequisites,
  elements: rows.map(([number, symbol, name, family, alternativeNames = []]) => ({
    number,
    symbol,
    name,
    alternativeNames,
    ...placeOf(number),
    family,
  })),
});

export const elements: Elements = {
  lessons: [
    lesson(
      "periods-1-2",
      "Périodes 1 et 2",
      [],
      [
        [1, "H", "Hydrogène", "nonmetal"],
        [2, "He", "Hélium", "nobleGas"],
        [3, "Li", "Lithium", "alkaliMetal"],
        [4, "Be", "Béryllium", "alkalineEarthMetal"],
        [5, "B", "Bore", "metalloid"],
        [6, "C", "Carbone", "nonmetal"],
        [7, "N", "Azote", "nonmetal"],
        [8, "O", "Oxygène", "nonmetal"],
        [9, "F", "Fluor", "halogen"],
        [10, "Ne", "Néon", "nobleGas"],
      ],
    ),
    lesson(
      "period-3",
      "Période 3",
      ["periods-1-2"],
      [
        [11, "Na", "Sodium", "alkaliMetal"],
        [12, "Mg", "Magnésium", "alkalineEarthMetal"],
        [13, "Al", "Aluminium", "postTransitionMetal"],
        [14, "Si", "Silicium", "metalloid"],
        [15, "P", "Phosphore", "nonmetal"],
        [16, "S", "Soufre", "nonmetal"],
        [17, "Cl", "Chlore", "halogen"],
        [18, "Ar", "Argon", "nobleGas"],
      ],
    ),
    lesson(
      "period-4",
      "Période 4",
      ["period-3"],
      [
        [19, "K", "Potassium", "alkaliMetal"],
        [20, "Ca", "Calcium", "alkalineEarthMetal"],
        [21, "Sc", "Scandium", "transitionMetal"],
        [22, "Ti", "Titane", "transitionMetal"],
        [23, "V", "Vanadium", "transitionMetal"],
        [24, "Cr", "Chrome", "transitionMetal"],
        [25, "Mn", "Manganèse", "transitionMetal"],
        [26, "Fe", "Fer", "transitionMetal"],
        [27, "Co", "Cobalt", "transitionMetal"],
        [28, "Ni", "Nickel", "transitionMetal"],
        [29, "Cu", "Cuivre", "transitionMetal"],
        [30, "Zn", "Zinc", "transitionMetal"],
        [31, "Ga", "Gallium", "postTransitionMetal"],
        [32, "Ge", "Germanium", "metalloid"],
        [33, "As", "Arsenic", "metalloid"],
        [34, "Se", "Sélénium", "nonmetal"],
        [35, "Br", "Brome", "halogen"],
        [36, "Kr", "Krypton", "nobleGas"],
      ],
    ),
    lesson(
      "period-5",
      "Période 5",
      ["period-4"],
      [
        [37, "Rb", "Rubidium", "alkaliMetal"],
        [38, "Sr", "Strontium", "alkalineEarthMetal"],
        [39, "Y", "Yttrium", "transitionMetal"],
        [40, "Zr", "Zirconium", "transitionMetal"],
        [41, "Nb", "Niobium", "transitionMetal"],
        [42, "Mo", "Molybdène", "transitionMetal"],
        [43, "Tc", "Technétium", "transitionMetal"],
        [44, "Ru", "Ruthénium", "transitionMetal"],
        [45, "Rh", "Rhodium", "transitionMetal"],
        [46, "Pd", "Palladium", "transitionMetal"],
        [47, "Ag", "Argent", "transitionMetal"],
        [48, "Cd", "Cadmium", "transitionMetal"],
        [49, "In", "Indium", "postTransitionMetal"],
        [50, "Sn", "Étain", "postTransitionMetal"],
        [51, "Sb", "Antimoine", "metalloid"],
        [52, "Te", "Tellure", "metalloid"],
        [53, "I", "Iode", "halogen"],
        [54, "Xe", "Xénon", "nobleGas"],
      ],
    ),
    lesson(
      "period-6",
      "Période 6",
      ["period-5"],
      [
        [55, "Cs", "Césium", "alkaliMetal", ["Cæsium"]],
        [56, "Ba", "Baryum", "alkalineEarthMetal"],
        [72, "Hf", "Hafnium", "transitionMetal"],
        [73, "Ta", "Tantale", "transitionMetal"],
        [74, "W", "Tungstène", "transitionMetal", ["Wolfram"]],
        [75, "Re", "Rhénium", "transitionMetal"],
        [76, "Os", "Osmium", "transitionMetal"],
        [77, "Ir", "Iridium", "transitionMetal"],
        [78, "Pt", "Platine", "transitionMetal"],
        [79, "Au", "Or", "transitionMetal"],
        [80, "Hg", "Mercure", "transitionMetal"],
        [81, "Tl", "Thallium", "postTransitionMetal"],
        [82, "Pb", "Plomb", "postTransitionMetal"],
        [83, "Bi", "Bismuth", "postTransitionMetal"],
        [84, "Po", "Polonium", "postTransitionMetal"],
        [85, "At", "Astate", "halogen"],
        [86, "Rn", "Radon", "nobleGas"],
      ],
    ),
    lesson(
      "lanthanides",
      "Lanthanides",
      ["period-6"],
      [
        [57, "La", "Lanthane", "lanthanide"],
        [58, "Ce", "Cérium", "lanthanide"],
        [59, "Pr", "Praséodyme", "lanthanide"],
        [60, "Nd", "Néodyme", "lanthanide"],
        [61, "Pm", "Prométhium", "lanthanide"],
        [62, "Sm", "Samarium", "lanthanide"],
        [63, "Eu", "Europium", "lanthanide"],
        [64, "Gd", "Gadolinium", "lanthanide"],
        [65, "Tb", "Terbium", "lanthanide"],
        [66, "Dy", "Dysprosium", "lanthanide"],
        [67, "Ho", "Holmium", "lanthanide"],
        [68, "Er", "Erbium", "lanthanide"],
        [69, "Tm", "Thulium", "lanthanide"],
        [70, "Yb", "Ytterbium", "lanthanide"],
        [71, "Lu", "Lutécium", "lanthanide", ["Lutétium"]],
      ],
    ),
    lesson(
      "actinides",
      "Actinides",
      ["lanthanides"],
      [
        [89, "Ac", "Actinium", "actinide"],
        [90, "Th", "Thorium", "actinide"],
        [91, "Pa", "Protactinium", "actinide"],
        [92, "U", "Uranium", "actinide"],
        [93, "Np", "Neptunium", "actinide"],
        [94, "Pu", "Plutonium", "actinide"],
        [95, "Am", "Américium", "actinide"],
        [96, "Cm", "Curium", "actinide"],
        [97, "Bk", "Berkélium", "actinide"],
        [98, "Cf", "Californium", "actinide"],
        [99, "Es", "Einsteinium", "actinide"],
        [100, "Fm", "Fermium", "actinide"],
        [101, "Md", "Mendélévium", "actinide"],
        [102, "No", "Nobélium", "actinide"],
        [103, "Lr", "Lawrencium", "actinide"],
      ],
    ),
    lesson(
      "period-7",
      "Période 7",
      ["actinides"],
      [
        [87, "Fr", "Francium", "alkaliMetal"],
        [88, "Ra", "Radium", "alkalineEarthMetal"],
        [104, "Rf", "Rutherfordium", "transitionMetal"],
        [105, "Db", "Dubnium", "transitionMetal"],
        [106, "Sg", "Seaborgium", "transitionMetal"],
        [107, "Bh", "Bohrium", "transitionMetal"],
        [108, "Hs", "Hassium", "transitionMetal"],
        [109, "Mt", "Meitnérium", "transitionMetal"],
        [110, "Ds", "Darmstadtium", "transitionMetal"],
        [111, "Rg", "Roentgenium", "transitionMetal"],
        [112, "Cn", "Copernicium", "transitionMetal"],
        [113, "Nh", "Nihonium", "postTransitionMetal"],
        [114, "Fl", "Flérovium", "postTransitionMetal"],
        [115, "Mc", "Moscovium", "postTransitionMetal"],
        [116, "Lv", "Livermorium", "postTransitionMetal"],
        [117, "Ts", "Tennesse", "halogen", ["Tennessine"]],
        [118, "Og", "Oganesson", "nobleGas"],
      ],
    ),
  ],
};
