/**
 * The Science Course as static, type-checked data: the 118 chemical elements,
 * with their French names, symbols, places in the periodic table, families and
 * Descriptions.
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
  /**
   * What the element is or what it is used for, in French, in a sentence or
   * two of about 200 characters at most. It never gives the symbol, family or
   * place in the table away, as the Exercises ask for them.
   */
  readonly description: string;
}

export interface ElementLesson {
  readonly id: string;
  /** French title. */
  readonly title: string;
  /** As `Lesson.prerequisites` in `index.ts`. */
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
  description: string,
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
  elements: rows.map(([number, symbol, name, family, description, alternativeNames = []]) => ({
    number,
    symbol,
    name,
    alternativeNames,
    ...placeOf(number),
    family,
    description,
  })),
});

export const elements: Elements = {
  lessons: [
    lesson(
      "periods-1-2",
      "Périodes 1 et 2",
      [],
      [
        [
          1,
          "H",
          "Hydrogène",
          "nonmetal",
          "Le plus léger et le plus abondant des éléments de l’Univers. Il alimente les étoiles par fusion et forme l’eau en se liant à l’oxygène.",
        ],
        [
          2,
          "He",
          "Hélium",
          "nobleGas",
          "Gaz très léger et ininflammable, le deuxième élément le plus abondant de l’Univers. Il gonfle les ballons et refroidit les aimants des appareils d’IRM.",
        ],
        [
          3,
          "Li",
          "Lithium",
          "alkaliMetal",
          "Le plus léger des métaux, assez tendre pour se couper au couteau. Il est au cœur des batteries des téléphones et des voitures électriques.",
        ],
        [
          4,
          "Be",
          "Béryllium",
          "alkalineEarthMetal",
          "Métal léger et rigide, mais toxique, présent dans l’émeraude. Transparent aux rayons X, il sert de fenêtre dans les appareils de radiographie.",
        ],
        [
          5,
          "B",
          "Bore",
          "metalloid",
          "Élément dur et léger, extrait du borax. Il rend le verre des plats allant au four résistant à la chaleur et renforce certains matériaux composites.",
        ],
        [
          6,
          "C",
          "Carbone",
          "nonmetal",
          "Base de toute la chimie du vivant. Selon l’arrangement de ses atomes, il forme le graphite des crayons ou le diamant, le minéral naturel le plus dur.",
        ],
        [
          7,
          "N",
          "Azote",
          "nonmetal",
          "Gaz incolore qui forme environ 78 % de l’air. Indispensable aux protéines, il entre dans les engrais ; liquide, il sert à congeler très vite.",
        ],
        [
          8,
          "O",
          "Oxygène",
          "nonmetal",
          "Gaz qui forme environ 21 % de l’air et que nous respirons. Il entretient les combustions et, lié à l’hydrogène, forme l’eau.",
        ],
        [
          9,
          "F",
          "Fluor",
          "halogen",
          "Gaz jaune pâle, le plus réactif de tous les éléments. Sous forme de fluorures, il protège l’émail des dents dans les dentifrices.",
        ],
        [
          10,
          "Ne",
          "Néon",
          "nobleGas",
          "Gaz inerte qui brille d’un rouge-orangé vif dans un tube sous tension : il a donné son nom aux enseignes lumineuses.",
        ],
      ],
    ),
    lesson(
      "period-3",
      "Période 3",
      ["periods-1-2"],
      [
        [
          11,
          "Na",
          "Sodium",
          "alkaliMetal",
          "Métal mou qui réagit violemment avec l’eau. Lié au chlore, il forme le sel de cuisine ; il colore en jaune l’éclairage de certaines routes.",
        ],
        [
          12,
          "Mg",
          "Magnésium",
          "alkalineEarthMetal",
          "Métal léger qui brûle d’une flamme blanche éblouissante. Il allège les alliages et se trouve au cœur de la chlorophylle des plantes.",
        ],
        [
          13,
          "Al",
          "Aluminium",
          "postTransitionMetal",
          "Métal le plus abondant de l’écorce terrestre, léger et résistant à la corrosion. On en fait des canettes, du papier d’emballage et des avions.",
        ],
        [
          14,
          "Si",
          "Silicium",
          "metalloid",
          "Deuxième élément le plus abondant de l’écorce terrestre, présent dans le sable. Semi-conducteur, il est la matière des puces électroniques.",
        ],
        [
          15,
          "P",
          "Phosphore",
          "nonmetal",
          "Élément indispensable à l’ADN et aux os. Il entre dans les engrais, et l’une de ses formes, rouge, garnit le grattoir des boîtes d’allumettes.",
        ],
        [
          16,
          "S",
          "Soufre",
          "nonmetal",
          "Élément jaune, connu depuis l’Antiquité, qui s’échappe des volcans. Il sert à fabriquer l’acide sulfurique et à vulcaniser le caoutchouc des pneus.",
        ],
        [
          17,
          "Cl",
          "Chlore",
          "halogen",
          "Gaz jaune-vert toxique. Lié au sodium, il forme le sel de cuisine ; on l’utilise pour désinfecter l’eau du robinet et des piscines.",
        ],
        [
          18,
          "Ar",
          "Argon",
          "nobleGas",
          "Gaz inerte, le troisième gaz le plus abondant de l’air. Il remplit des ampoules et protège les soudures de l’oxygène.",
        ],
      ],
    ),
    lesson(
      "period-4",
      "Période 4",
      ["period-3"],
      [
        [
          19,
          "K",
          "Potassium",
          "alkaliMetal",
          "Métal mou qui réagit vivement avec l’eau. Essentiel au fonctionnement des nerfs et des muscles, on le trouve dans la banane et les engrais.",
        ],
        [
          20,
          "Ca",
          "Calcium",
          "alkalineEarthMetal",
          "Métal qui forme les os et les dents. Présent dans le calcaire, la craie et le lait, il entre dans la fabrication du ciment et de la chaux.",
        ],
        [
          21,
          "Sc",
          "Scandium",
          "transitionMetal",
          "Métal léger et rare. Ajouté en petite quantité à l’aluminium, il donne des alliages solides pour les cadres de vélos et l’aéronautique.",
        ],
        [
          22,
          "Ti",
          "Titane",
          "transitionMetal",
          "Métal aussi solide que l’acier mais bien plus léger, qui ne rouille pas. Il sert dans les avions et les prothèses ; son oxyde blanchit les peintures.",
        ],
        [
          23,
          "V",
          "Vanadium",
          "transitionMetal",
          "Métal dur qui, ajouté à l’acier, le rend plus résistant aux chocs. Il sert dans les outils et les ressorts, et dans certaines grandes batteries.",
        ],
        [
          24,
          "Cr",
          "Chrome",
          "transitionMetal",
          "Métal brillant et dur. Il rend l’acier inoxydable et donne aux pièces chromées leur éclat de miroir ; il colore aussi le rubis en rouge.",
        ],
        [
          25,
          "Mn",
          "Manganèse",
          "transitionMetal",
          "Métal dur et cassant, indispensable à la fabrication de l’acier. Son oxyde entre aussi dans les piles alcalines.",
        ],
        [
          26,
          "Fe",
          "Fer",
          "transitionMetal",
          "Métal le plus utilisé au monde : allié au carbone, il donne l’acier. Il forme l’essentiel du noyau terrestre et transporte l’oxygène dans le sang.",
        ],
        [
          27,
          "Co",
          "Cobalt",
          "transitionMetal",
          "Métal dont les composés donnent le bleu intense des verres et des céramiques. Il sert dans les batteries des voitures électriques et les aimants.",
        ],
        [
          28,
          "Ni",
          "Nickel",
          "transitionMetal",
          "Métal argenté qui résiste à la corrosion. Il entre dans l’acier inoxydable, les pièces de monnaie et les batteries rechargeables.",
        ],
        [
          29,
          "Cu",
          "Cuivre",
          "transitionMetal",
          "Métal rougeâtre, excellent conducteur de l’électricité, qui forme les fils électriques. Allié à l’étain, il donne le bronze ; au zinc, le laiton.",
        ],
        [
          30,
          "Zn",
          "Zinc",
          "transitionMetal",
          "Métal qui protège l’acier de la rouille par galvanisation. Allié au cuivre, il forme le laiton ; il couvre aussi de nombreux toits de Paris.",
        ],
        [
          31,
          "Ga",
          "Gallium",
          "postTransitionMetal",
          "Métal qui fond dans la main, vers 30 °C. Ses composés font briller les LED et équipent les chargeurs rapides.",
        ],
        [
          32,
          "Ge",
          "Germanium",
          "metalloid",
          "Semi-conducteur des premiers transistors. Transparent aux infrarouges, il sert aux lentilles des caméras thermiques et aux fibres optiques.",
        ],
        [
          33,
          "As",
          "Arsenic",
          "metalloid",
          "Élément célèbre comme poison, longtemps surnommé « poudre de succession ». Il sert aussi en électronique, dans certains semi-conducteurs.",
        ],
        [
          34,
          "Se",
          "Sélénium",
          "nonmetal",
          "Élément qui conduit mieux l’électricité à la lumière, ce qui l’a fait utiliser dans les photocopieurs. À petites doses, il est essentiel à la santé.",
        ],
        [
          35,
          "Br",
          "Brome",
          "halogen",
          "L’un des deux seuls éléments liquides à température ambiante, rouge-brun et à l’odeur suffocante. Ses composés servent à ignifuger des plastiques.",
        ],
        [
          36,
          "Kr",
          "Krypton",
          "nobleGas",
          "Gaz inerte et rare de l’air. Il remplit certaines ampoules et isole des doubles vitrages ; la kryptonite de Superman lui doit son nom.",
        ],
      ],
    ),
    lesson(
      "period-5",
      "Période 5",
      ["period-4"],
      [
        [
          37,
          "Rb",
          "Rubidium",
          "alkaliMetal",
          "Métal mou qui s’enflamme au contact de l’air. Il bat dans des horloges atomiques, notamment celles des satellites de navigation.",
        ],
        [
          38,
          "Sr",
          "Strontium",
          "alkalineEarthMetal",
          "Métal dont les sels donnent leur rouge vif aux feux d’artifice et aux fusées de détresse.",
        ],
        [
          39,
          "Y",
          "Yttrium",
          "transitionMetal",
          "Métal rare qui entre dans les luminophores rouges des écrans, dans des lasers et dans des céramiques supraconductrices.",
        ],
        [
          40,
          "Zr",
          "Zirconium",
          "transitionMetal",
          "Métal qui résiste à la corrosion et laisse passer les neutrons : il gaine le combustible des réacteurs nucléaires. Son oxyde imite le diamant.",
        ],
        [
          41,
          "Nb",
          "Niobium",
          "transitionMetal",
          "Métal qui renforce l’acier en petite quantité. Ses alliages supraconducteurs forment les aimants des IRM et des accélérateurs de particules.",
        ],
        [
          42,
          "Mo",
          "Molybdène",
          "transitionMetal",
          "Métal qui fond à très haute température et durcit les aciers des outils et des blindages. Les plantes en ont besoin à l’état de traces.",
        ],
        [
          43,
          "Tc",
          "Technétium",
          "transitionMetal",
          "Premier élément fabriqué par l’homme ; aucune de ses formes n’est stable. Radioactif, il sert en médecine nucléaire pour les scintigraphies.",
        ],
        [
          44,
          "Ru",
          "Ruthénium",
          "transitionMetal",
          "Métal précieux et dur, cousin du platine. Il durcit les alliages de platine et sert dans des contacts électriques et des disques durs.",
        ],
        [
          45,
          "Rh",
          "Rhodium",
          "transitionMetal",
          "L’un des métaux les plus rares et les plus chers. Il sert dans les pots catalytiques des voitures et donne leur éclat aux bijoux en or blanc.",
        ],
        [
          46,
          "Pd",
          "Palladium",
          "transitionMetal",
          "Métal précieux qui absorbe l’hydrogène comme une éponge. Il sert surtout dans les pots catalytiques, mais aussi en dentisterie et en bijouterie.",
        ],
        [
          47,
          "Ag",
          "Argent",
          "transitionMetal",
          "Métal précieux, le meilleur conducteur de l’électricité et de la chaleur. On en fait bijoux, couverts et pièces ; ses sels ont fait la photographie.",
        ],
        [
          48,
          "Cd",
          "Cadmium",
          "transitionMetal",
          "Métal toxique, longtemps utilisé dans des batteries rechargeables et des pigments jaunes et rouges ; son usage est aujourd’hui très limité.",
        ],
        [
          49,
          "In",
          "Indium",
          "postTransitionMetal",
          "Métal très mou. Son oxyde, mêlé à celui de l’étain, forme une couche transparente et conductrice sur les écrans tactiles.",
        ],
        [
          50,
          "Sn",
          "Étain",
          "postTransitionMetal",
          "Métal mou connu depuis l’Antiquité. Allié au cuivre, il forme le bronze ; il sert aux soudures électroniques et recouvre le fer-blanc des conserves.",
        ],
        [
          51,
          "Sb",
          "Antimoine",
          "metalloid",
          "Élément connu depuis l’Antiquité, dont le sulfure noir servait de khôl. Il durcit le plomb des batteries et aide les plastiques à ne pas brûler.",
        ],
        [
          52,
          "Te",
          "Tellure",
          "metalloid",
          "Élément rare et cassant. Il sert dans des panneaux solaires en couches minces et, allié au bismuth, dans des modules qui produisent du froid.",
        ],
        [
          53,
          "I",
          "Iode",
          "halogen",
          "Élément aux cristaux gris-violet qui libèrent une vapeur violette. Sa teinture désinfecte les plaies, et la thyroïde en a besoin pour ses hormones.",
        ],
        [
          54,
          "Xe",
          "Xénon",
          "nobleGas",
          "Gaz inerte et rare de l’air. Il éclaire des phares de voitures et les flashs d’appareils photo ; il peut aussi servir d’anesthésiant.",
        ],
      ],
    ),
    lesson(
      "period-6",
      "Période 6",
      ["period-5"],
      [
        [
          55,
          "Cs",
          "Césium",
          "alkaliMetal",
          "Métal mou qui fond vers 28 °C et réagit violemment avec l’eau. Les vibrations de ses atomes définissent la seconde dans les horloges atomiques.",
          ["Cæsium"],
        ],
        [
          56,
          "Ba",
          "Baryum",
          "alkalineEarthMetal",
          "Métal dont le sulfate, opaque aux rayons X, permet de radiographier le tube digestif. Ses sels donnent leur vert aux feux d’artifice.",
        ],
        [
          72,
          "Hf",
          "Hafnium",
          "transitionMetal",
          "Métal qui absorbe très bien les neutrons : il forme des barres de contrôle des réacteurs nucléaires. Il sert aussi dans les puces électroniques.",
        ],
        [
          73,
          "Ta",
          "Tantale",
          "transitionMetal",
          "Métal très résistant à la corrosion, extrait du coltan. Il sert dans les condensateurs des téléphones et dans les implants chirurgicaux.",
        ],
        [
          74,
          "W",
          "Tungstène",
          "transitionMetal",
          "Métal qui fond à la plus haute température de tous, plus de 3 400 °C. Il formait les filaments des ampoules et durcit les outils de coupe.",
          ["Wolfram"],
        ],
        [
          75,
          "Re",
          "Rhénium",
          "transitionMetal",
          "L’un des métaux les plus rares de l’écorce terrestre. Il fond à très haute température et renforce les alliages des moteurs d’avions à réaction.",
        ],
        [
          76,
          "Os",
          "Osmium",
          "transitionMetal",
          "Métal le plus dense de tous, très dur. Ses alliages ont servi aux pointes de stylos-plumes et aux aiguilles de phonographes.",
        ],
        [
          77,
          "Ir",
          "Iridium",
          "transitionMetal",
          "Métal très dense et le plus résistant à la corrosion. Une fine couche riche en cet élément, laissée par un astéroïde, marque la fin des dinosaures.",
        ],
        [
          78,
          "Pt",
          "Platine",
          "transitionMetal",
          "Métal précieux, très peu réactif. Il sert en bijouterie, dans les pots catalytiques et en chimie ; l’ancien mètre étalon en était fait pour l’essentiel.",
        ],
        [
          79,
          "Au",
          "Or",
          "transitionMetal",
          "Métal précieux jaune, inaltérable et très malléable. Monnaie et parure depuis l’Antiquité, il assure aussi des contacts fiables en électronique.",
        ],
        [
          80,
          "Hg",
          "Mercure",
          "transitionMetal",
          "Seul métal liquide à température ambiante. Il remplissait les thermomètres et les baromètres, abandonnés à cause de sa toxicité.",
        ],
        [
          81,
          "Tl",
          "Thallium",
          "postTransitionMetal",
          "Métal mou et très toxique, autrefois utilisé dans la mort-aux-rats. Il sert aujourd’hui en imagerie médicale du cœur.",
        ],
        [
          82,
          "Pb",
          "Plomb",
          "postTransitionMetal",
          "Métal dense et mou, connu depuis l’Antiquité. Toxique, il a été retiré de l’essence et des peintures ; il sert encore dans les batteries de voitures.",
        ],
        [
          83,
          "Bi",
          "Bismuth",
          "postTransitionMetal",
          "Métal cassant aux cristaux irisés en escalier. Peu toxique, il remplace le plomb dans des soudures et entre dans des médicaments pour l’estomac.",
        ],
        [
          84,
          "Po",
          "Polonium",
          "postTransitionMetal",
          "Élément très radioactif découvert par Marie et Pierre Curie, qui l’ont nommé en hommage à la Pologne, pays natal de Marie.",
        ],
        [
          85,
          "At",
          "Astate",
          "halogen",
          "L’un des éléments naturels les plus rares : l’écorce terrestre n’en contient à tout instant que d’infimes traces. Très radioactif, il est étudié contre des cancers.",
        ],
        [
          86,
          "Rn",
          "Radon",
          "nobleGas",
          "Gaz radioactif issu de la désintégration de l’uranium. Il s’accumule dans certaines caves et maisons, où il augmente le risque de cancer du poumon.",
        ],
      ],
    ),
    lesson(
      "lanthanides",
      "Lanthanides",
      ["period-6"],
      [
        [
          57,
          "La",
          "Lanthane",
          "lanthanide",
          "Métal tendre qui entre dans les verres d’objectifs photo, dans les batteries des voitures hybrides et dans les catalyseurs du raffinage du pétrole.",
        ],
        [
          58,
          "Ce",
          "Cérium",
          "lanthanide",
          "Le plus abondant des métaux des terres rares. Il forme les pierres à briquet, sert à polir le verre et aide à épurer les gaz d’échappement.",
        ],
        [
          59,
          "Pr",
          "Praséodyme",
          "lanthanide",
          "Métal des terres rares qui, avec le néodyme, forme des aimants puissants. Il teinte en vert le verre et les lunettes des souffleurs de verre.",
        ],
        [
          60,
          "Nd",
          "Néodyme",
          "lanthanide",
          "Métal des terres rares qui forme les aimants permanents les plus puissants, dans les éoliennes, les moteurs électriques et les écouteurs.",
        ],
        [
          61,
          "Pm",
          "Prométhium",
          "lanthanide",
          "Métal des terres rares radioactif, presque absent de la nature. Il a servi dans des peintures luminescentes et des piles atomiques.",
        ],
        [
          62,
          "Sm",
          "Samarium",
          "lanthanide",
          "Métal des terres rares qui forme, avec le cobalt, des aimants résistant à la chaleur. Il absorbe aussi les neutrons dans les réacteurs.",
        ],
        [
          63,
          "Eu",
          "Europium",
          "lanthanide",
          "Métal des terres rares qui donnait la lumière rouge des anciens téléviseurs. Sa fluorescence protège les billets en euros contre les faux.",
        ],
        [
          64,
          "Gd",
          "Gadolinium",
          "lanthanide",
          "Métal des terres rares magnétique. Injecté au patient, il sert de produit de contraste pour les examens d’IRM.",
        ],
        [
          65,
          "Tb",
          "Terbium",
          "lanthanide",
          "Métal des terres rares qui donne la lumière verte des lampes fluocompactes et des écrans. Son nom vient du village suédois d’Ytterby.",
        ],
        [
          66,
          "Dy",
          "Dysprosium",
          "lanthanide",
          "Métal des terres rares ajouté aux aimants au néodyme pour qu’ils résistent à la chaleur, dans les moteurs des voitures électriques.",
        ],
        [
          67,
          "Ho",
          "Holmium",
          "lanthanide",
          "Métal des terres rares au plus fort moment magnétique des éléments. Il concentre le champ d’aimants puissants et sert dans des lasers médicaux.",
        ],
        [
          68,
          "Er",
          "Erbium",
          "lanthanide",
          "Métal des terres rares qui amplifie la lumière dans les fibres optiques des télécommunications. Il colore aussi le verre en rose.",
        ],
        [
          69,
          "Tm",
          "Thulium",
          "lanthanide",
          "L’un des métaux des terres rares les moins abondants. Il sert dans des lasers et des appareils portables de radiographie.",
        ],
        [
          70,
          "Yb",
          "Ytterbium",
          "lanthanide",
          "Métal des terres rares qui bat dans certaines des horloges atomiques les plus précises au monde, et qui sert dans des lasers.",
        ],
        [
          71,
          "Lu",
          "Lutécium",
          "lanthanide",
          "Métal des terres rares, l’un des plus chers. Il sert en médecine nucléaire contre certains cancers ; son nom vient de Lutèce, l’ancien Paris.",
          ["Lutétium"],
        ],
      ],
    ),
    lesson(
      "actinides",
      "Actinides",
      ["lanthanides"],
      [
        [
          89,
          "Ac",
          "Actinium",
          "actinide",
          "Métal radioactif rare qui luit d’un bleu pâle dans l’obscurité. Il est étudié pour traiter certains cancers par radiothérapie ciblée.",
        ],
        [
          90,
          "Th",
          "Thorium",
          "actinide",
          "Métal faiblement radioactif, plus abondant que l’uranium. Il a servi dans les manchons des lampes à gaz et pourrait devenir un combustible nucléaire.",
        ],
        [
          91,
          "Pa",
          "Protactinium",
          "actinide",
          "Métal radioactif très rare, issu de la désintégration de l’uranium. Il ne sert guère qu’à la recherche.",
        ],
        [
          92,
          "U",
          "Uranium",
          "actinide",
          "Métal radioactif très dense. Il est le combustible des centrales nucléaires et a armé la bombe atomique d’Hiroshima.",
        ],
        [
          93,
          "Np",
          "Neptunium",
          "actinide",
          "Premier élément plus lourd que l’uranium à avoir été fabriqué. Il est nommé d’après la planète Neptune, comme l’uranium l’est d’après Uranus.",
        ],
        [
          94,
          "Pu",
          "Plutonium",
          "actinide",
          "Métal radioactif fabriqué dans les réacteurs nucléaires. Il sert de combustible, d’explosif nucléaire et de source d’énergie pour des sondes spatiales.",
        ],
        [
          95,
          "Am",
          "Américium",
          "actinide",
          "Élément radioactif artificiel présent dans de nombreux détecteurs de fumée. Il est nommé d’après les Amériques.",
        ],
        [
          96,
          "Cm",
          "Curium",
          "actinide",
          "Élément radioactif artificiel nommé en hommage à Marie et Pierre Curie. Il équipe des instruments d’analyse des robots martiens.",
        ],
        [
          97,
          "Bk",
          "Berkélium",
          "actinide",
          "Élément radioactif artificiel nommé d’après Berkeley, en Californie, où il a été créé. Il sert surtout à fabriquer des éléments plus lourds.",
        ],
        [
          98,
          "Cf",
          "Californium",
          "actinide",
          "Élément radioactif artificiel qui émet beaucoup de neutrons. Il sert à démarrer des réacteurs nucléaires et à sonder les puits de pétrole.",
        ],
        [
          99,
          "Es",
          "Einsteinium",
          "actinide",
          "Élément radioactif artificiel découvert dans les retombées de la première bombe à hydrogène. Il est nommé en hommage à Albert Einstein.",
        ],
        [
          100,
          "Fm",
          "Fermium",
          "actinide",
          "Élément radioactif artificiel découvert lui aussi dans les retombées de la première bombe à hydrogène. Il est nommé en hommage à Enrico Fermi.",
        ],
        [
          101,
          "Md",
          "Mendélévium",
          "actinide",
          "Élément radioactif artificiel nommé en hommage au chimiste russe Dmitri Mendeleïev, qui a ordonné les éléments dans le tableau périodique.",
        ],
        [
          102,
          "No",
          "Nobélium",
          "actinide",
          "Élément radioactif artificiel nommé en hommage à Alfred Nobel, fondateur des prix Nobel. On n’en a jamais produit que d’infimes quantités.",
        ],
        [
          103,
          "Lr",
          "Lawrencium",
          "actinide",
          "Élément radioactif artificiel nommé en hommage à Ernest Lawrence, l’inventeur du cyclotron, un accélérateur de particules.",
        ],
      ],
    ),
    lesson(
      "period-7",
      "Période 7",
      ["actinides"],
      [
        [
          87,
          "Fr",
          "Francium",
          "alkaliMetal",
          "Métal très radioactif, l’un des plus rares de la nature. Découvert par Marguerite Perey à l’Institut Curie, il est nommé d’après la France.",
        ],
        [
          88,
          "Ra",
          "Radium",
          "alkalineEarthMetal",
          "Métal radioactif découvert par Marie et Pierre Curie. Ses sels luisent dans le noir et ont éclairé les aiguilles des montres, avant qu’on en mesure les dangers.",
        ],
        [
          104,
          "Rf",
          "Rutherfordium",
          "transitionMetal",
          "Élément radioactif artificiel nommé en hommage à Ernest Rutherford, qui a découvert le noyau de l’atome. Il ne vit que quelques heures au plus.",
        ],
        [
          105,
          "Db",
          "Dubnium",
          "transitionMetal",
          "Élément radioactif artificiel nommé d’après la ville russe de Doubna, où il a été créé dans un accélérateur de particules.",
        ],
        [
          106,
          "Sg",
          "Seaborgium",
          "transitionMetal",
          "Élément radioactif artificiel nommé en hommage au chimiste américain Glenn Seaborg, de son vivant, ce qui était alors une première.",
        ],
        [
          107,
          "Bh",
          "Bohrium",
          "transitionMetal",
          "Élément radioactif artificiel nommé en hommage au physicien danois Niels Bohr, pionnier de la structure de l’atome.",
        ],
        [
          108,
          "Hs",
          "Hassium",
          "transitionMetal",
          "Élément radioactif artificiel nommé d’après la Hesse, la région allemande où se trouve le laboratoire qui l’a créé.",
        ],
        [
          109,
          "Mt",
          "Meitnérium",
          "transitionMetal",
          "Élément radioactif artificiel nommé en hommage à Lise Meitner, physicienne qui a contribué à expliquer la fission nucléaire.",
        ],
        [
          110,
          "Ds",
          "Darmstadtium",
          "transitionMetal",
          "Élément radioactif artificiel nommé d’après la ville allemande de Darmstadt, où il a été créé. Il ne vit que quelques secondes au plus.",
        ],
        [
          111,
          "Rg",
          "Roentgenium",
          "transitionMetal",
          "Élément radioactif artificiel nommé en hommage au physicien allemand Wilhelm Röntgen, qui a découvert les rayons X.",
        ],
        [
          112,
          "Cn",
          "Copernicium",
          "transitionMetal",
          "Élément radioactif artificiel nommé en hommage à Nicolas Copernic, qui a placé le Soleil au centre du système des planètes.",
        ],
        [
          113,
          "Nh",
          "Nihonium",
          "postTransitionMetal",
          "Élément radioactif artificiel, le premier découvert en Asie. Il porte le nom du Japon, où il a été créé : « Nihon » en japonais.",
        ],
        [
          114,
          "Fl",
          "Flérovium",
          "postTransitionMetal",
          "Élément radioactif artificiel nommé d’après le laboratoire russe de Doubna qui porte le nom du physicien Gueorgui Flerov.",
        ],
        [
          115,
          "Mc",
          "Moscovium",
          "postTransitionMetal",
          "Élément radioactif artificiel nommé d’après la région de Moscou, où se trouve le laboratoire de Doubna qui l’a créé.",
        ],
        [
          116,
          "Lv",
          "Livermorium",
          "postTransitionMetal",
          "Élément radioactif artificiel nommé d’après le laboratoire Lawrence Livermore, en Californie, qui a participé à sa découverte.",
        ],
        [
          117,
          "Ts",
          "Tennesse",
          "halogen",
          "Élément radioactif artificiel nommé d’après le Tennessee, l’État américain dont les laboratoires ont fourni de quoi le créer.",
          ["Tennessine"],
        ],
        [
          118,
          "Og",
          "Oganesson",
          "nobleGas",
          "Le plus lourd des éléments connus, artificiel et radioactif. Il est nommé en hommage au physicien russe Iouri Oganessian, de son vivant.",
        ],
      ],
    ),
  ],
};
