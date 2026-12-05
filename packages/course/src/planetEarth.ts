/**
 * The La Terre Course as static, type-checked data: the layers inside the
 * Earth and above it, volcanoes and earthquakes, rocks and the water cycle,
 * one term per Concept, in themed Lessons. Each has a definition and a
 * Description. Drafted for human review.
 */

export type EarthCategory =
  | "innerLayer"
  | "atmosphereLayer"
  | "geology"
  | "igneousRock"
  | "sedimentaryRock"
  | "metamorphicRock"
  | "waterCycle";

/** Each category as the Learner reads it. */
export const earthCategoryNames: Readonly<Record<EarthCategory, string>> = {
  innerLayer: "Couche interne de la Terre",
  atmosphereLayer: "Couche de l’atmosphère",
  geology: "Phénomène géologique",
  igneousRock: "Roche magmatique",
  sedimentaryRock: "Roche sédimentaire",
  metamorphicRock: "Roche métamorphique",
  waterCycle: "Cycle de l’eau",
};

export interface EarthTerm {
  /** Stable, unique in the Course, such as `"magma"`. */
  readonly id: string;
  /** French, as the Learner reads it. */
  readonly name: string;
  /** Other names the Learner may type. */
  readonly alternativeNames: ReadonlyArray<string>;
  readonly category: EarthCategory;
  /** French, what it is, without naming it; unique in the Course. */
  readonly definition: string;
  /** Where it is on a diagram. None for a term the diagrams don't show. */
  readonly place?: { readonly diagram: "earth-layers" | "atmosphere"; readonly part: string };
  /** French, one or two sentences of about 200 characters at most. */
  readonly description: string;
}

export interface PlanetEarthLesson {
  readonly id: string;
  readonly title: string;
  /** As `Lesson.prerequisites` in `index.ts`. */
  readonly prerequisites?: ReadonlyArray<string>;
  /** In the order their Concepts are introduced. */
  readonly terms: ReadonlyArray<EarthTerm>;
}

export interface PlanetEarth {
  /** In Course order. */
  readonly lessons: ReadonlyArray<PlanetEarthLesson>;
}

const inside = (part: string) => ({ diagram: "earth-layers", part }) as const;
const above = (part: string) => ({ diagram: "atmosphere", part }) as const;

export const planetEarth: PlanetEarth = {
  lessons: [
    {
      id: "inside",
      title: "Sous nos pieds",
      terms: [
        {
          id: "crust",
          name: "Croûte terrestre",
          alternativeNames: ["Croûte", "Écorce terrestre"],
          category: "innerLayer",
          definition: "La fine couche rocheuse sur laquelle nous vivons",
          place: inside("crust"),
          description:
            "Épaisse de 5 à 10 km sous les océans et de 30 à 70 km sous les continents. À l’échelle, elle est plus fine que la peau d’une pomme.",
        },
        {
          id: "upper-mantle",
          name: "Manteau supérieur",
          alternativeNames: [],
          category: "innerLayer",
          definition: "La couche juste sous la croûte, dont la roche chaude se déforme lentement",
          place: inside("upper-mantle"),
          description:
            "Sa partie haute, avec la croûte, forme les plaques tectoniques. Plus bas, la roche chaude coule très lentement, de quelques centimètres par an.",
        },
        {
          id: "lower-mantle",
          name: "Manteau inférieur",
          alternativeNames: [],
          category: "innerLayer",
          definition: "La couche rocheuse la plus épaisse de la Terre",
          place: inside("lower-mantle"),
          description:
            "Il descend jusqu’à 2 900 km de profondeur. La pression y est si forte que la roche reste solide malgré plus de 3 000 °C.",
        },
        {
          id: "outer-core",
          name: "Noyau externe",
          alternativeNames: [],
          category: "innerLayer",
          definition: "La couche de fer liquide qui crée le champ magnétique terrestre",
          place: inside("outer-core"),
          description:
            "Les mouvements de ce métal en fusion font de la Terre un aimant géant. C’est lui qui oriente l’aiguille des boussoles vers le nord.",
        },
        {
          id: "inner-core",
          name: "Noyau interne",
          alternativeNames: ["Graine"],
          category: "innerLayer",
          definition: "La boule de fer et de nickel solide au centre de la Terre",
          place: inside("inner-core"),
          description:
            "Il est presque aussi chaud que la surface du Soleil, environ 5 400 °C, mais la pression immense le garde solide.",
        },
      ],
    },
    {
      id: "atmosphere",
      title: "L’air au-dessus de nous",
      terms: [
        {
          id: "troposphere",
          name: "Troposphère",
          alternativeNames: [],
          category: "atmosphereLayer",
          definition:
            "La couche la plus basse de l’atmosphère, où se forment les nuages et la météo",
          place: above("troposphere"),
          description:
            "Elle contient l’essentiel de l’air et de la vapeur d’eau. Plus on y monte, plus il fait froid : environ 6 °C de moins tous les 1 000 mètres.",
        },
        {
          id: "stratosphere",
          name: "Stratosphère",
          alternativeNames: [],
          category: "atmosphereLayer",
          definition:
            "La couche calme au-dessus de la météo, où la température remonte avec l’altitude",
          place: above("stratosphere"),
          description:
            "Les avions de ligne volent souvent à sa limite basse, pour éviter les turbulences. Les ballons-sondes y montent jusqu’à 30 ou 40 km.",
        },
        {
          id: "ozone-layer",
          name: "Couche d’ozone",
          alternativeNames: ["Ozone"],
          category: "atmosphereLayer",
          definition: "La couche de gaz qui filtre les rayons ultraviolets du Soleil",
          place: above("ozone-layer"),
          description:
            "Dans les années 1980, on y a découvert un trou au-dessus de l’Antarctique. L’interdiction des gaz CFC, en 1987, lui permet de se reconstituer.",
        },
        {
          id: "mesosphere",
          name: "Mésosphère",
          alternativeNames: [],
          category: "atmosphereLayer",
          definition: "La couche où la plupart des étoiles filantes se consument",
          place: above("mesosphere"),
          description:
            "C’est la couche la plus froide de l’atmosphère : jusqu’à −90 °C. Les météores qui y entrent à grande vitesse brûlent en traînées lumineuses.",
        },
        {
          id: "thermosphere",
          name: "Thermosphère",
          alternativeNames: [],
          category: "atmosphereLayer",
          definition:
            "La couche où brillent les aurores polaires et où tourne la Station spatiale internationale",
          place: above("thermosphere"),
          description:
            "L’air y est si rare qu’on n’y sentirait pas la chaleur, bien que ses quelques particules dépassent souvent 1 000 °C.",
        },
        {
          id: "exosphere",
          name: "Exosphère",
          alternativeNames: [],
          category: "atmosphereLayer",
          definition: "La dernière couche de l’atmosphère, qui se fond dans l’espace",
          place: above("exosphere"),
          description:
            "Ses atomes, très espacés, peuvent s’échapper dans l’espace. Elle s’étend jusqu’à des milliers de kilomètres d’altitude.",
        },
      ],
    },
    {
      id: "volcanoes-and-earthquakes",
      title: "Volcans et séismes",
      prerequisites: ["inside"],
      terms: [
        {
          id: "tectonic-plate",
          name: "Plaque tectonique",
          alternativeNames: ["Plaque"],
          category: "geology",
          definition: "Un des grands morceaux rigides qui forment la surface de la Terre",
          description:
            "Une douzaine de grandes plaques bougent de quelques centimètres par an, à peu près la vitesse à laquelle poussent les ongles.",
        },
        {
          id: "magma",
          name: "Magma",
          alternativeNames: [],
          category: "geology",
          definition: "La roche fondue sous la surface de la Terre",
          description:
            "Plus léger que la roche autour, il remonte et s’accumule dans des réservoirs, les chambres magmatiques, sous les volcans.",
        },
        {
          id: "lava",
          name: "Lave",
          alternativeNames: [],
          category: "geology",
          definition: "La roche en fusion qui sort d’un volcan",
          description:
            "C’est le magma une fois arrivé à l’air libre. Elle peut dépasser 1 100 °C et devient de la roche en refroidissant.",
        },
        {
          id: "earthquake",
          name: "Séisme",
          alternativeNames: ["Tremblement de terre"],
          category: "geology",
          definition: "Une secousse du sol causée par une rupture brutale des roches",
          description:
            "Les roches se bloquent le long d’une faille, puis cèdent d’un coup. Sa puissance se mesure sur l’échelle de magnitude, dite de Richter.",
        },
        {
          id: "epicentre",
          name: "Épicentre",
          alternativeNames: [],
          category: "geology",
          definition: "Le point de la surface situé juste au-dessus du foyer d’un séisme",
          description:
            "C’est là que les secousses sont souvent les plus fortes. Le foyer, lui, est en profondeur, là où les roches ont rompu.",
        },
        {
          id: "tsunami",
          name: "Tsunami",
          alternativeNames: ["Raz-de-marée"],
          category: "geology",
          definition: "Une série de vagues géantes provoquée par un séisme sous la mer",
          description:
            "Au large, la vague est à peine visible, mais elle file à la vitesse d’un avion. Près des côtes, elle ralentit et grossit.",
        },
        {
          id: "subduction",
          name: "Subduction",
          alternativeNames: [],
          category: "geology",
          definition: "Le plongeon d’une plaque tectonique sous une autre",
          description:
            "En s’enfonçant, la plaque libère de l’eau qui fait fondre le manteau au-dessus : de là naissent les volcans explosifs de la ceinture de feu du Pacifique.",
        },
      ],
    },
    {
      id: "rocks",
      title: "Les roches",
      prerequisites: ["volcanoes-and-earthquakes"],
      terms: [
        {
          id: "granite",
          name: "Granite",
          alternativeNames: ["Granit"],
          category: "igneousRock",
          definition:
            "Une roche à gros grains de quartz, de feldspath et de mica, formée en profondeur",
          description:
            "Du magma refroidi lentement sous terre, ce qui laisse aux cristaux le temps de grandir. On le trouve en Bretagne ou dans le Massif central.",
        },
        {
          id: "basalt",
          name: "Basalte",
          alternativeNames: [],
          category: "igneousRock",
          definition: "La roche sombre formée par une lave qui refroidit vite",
          description:
            "Elle forme le fond de tous les océans. En refroidissant, elle se fend parfois en colonnes à six côtés, comme à la Chaussée des Géants.",
        },
        {
          id: "limestone",
          name: "Calcaire",
          alternativeNames: [],
          category: "sedimentaryRock",
          definition: "Une roche faite surtout de restes de coquillages et d’organismes marins",
          description:
            "Elle mousse au contact du vinaigre. L’eau de pluie la dissout lentement et y creuse des grottes, des gouffres et des stalactites.",
        },
        {
          id: "sandstone",
          name: "Grès",
          alternativeNames: [],
          category: "sedimentaryRock",
          definition: "Une roche formée de grains de sable soudés",
          description:
            "Rouge, jaune ou blanche selon le ciment qui lie ses grains. La cathédrale de Strasbourg est bâtie en grès rose des Vosges.",
        },
        {
          id: "coal",
          name: "Charbon",
          alternativeNames: ["Houille"],
          category: "sedimentaryRock",
          definition:
            "Une roche noire qui brûle, formée de plantes enfouies il y a des millions d’années",
          description:
            "Il s’est surtout formé il y a 300 millions d’années, dans d’immenses forêts marécageuses. Le nord de la France en a extrait pendant près de trois siècles.",
        },
        {
          id: "marble",
          name: "Marbre",
          alternativeNames: [],
          category: "metamorphicRock",
          definition: "Une roche formée de calcaire transformé par la chaleur et la pression",
          description:
            "Facile à tailler et à polir, il sert aux sculpteurs depuis l’Antiquité. Celui de Carrare, en Italie, d’un blanc pur, est le plus célèbre.",
        },
        {
          id: "slate",
          name: "Ardoise",
          alternativeNames: [],
          category: "metamorphicRock",
          definition: "Une roche qui se fend en fines plaques, utilisée pour couvrir les toits",
          description:
            "C’est de l’argile transformée par la pression. Ses plaques étanches couvrent les toits de l’Anjou et de la Bretagne, et servaient autrefois à écrire en classe.",
        },
      ],
    },
    {
      id: "water-cycle",
      title: "Le cycle de l’eau",
      prerequisites: ["atmosphere"],
      terms: [
        {
          id: "evaporation",
          name: "Évaporation",
          alternativeNames: [],
          category: "waterCycle",
          definition: "Le passage de l’eau liquide en vapeur sous l’effet de la chaleur",
          description:
            "Chaque jour, le Soleil fait monter dans l’air d’énormes quantités d’eau, surtout depuis les océans. Le sel, lui, reste dans la mer.",
        },
        {
          id: "condensation",
          name: "Condensation",
          alternativeNames: [],
          category: "waterCycle",
          definition: "Le passage de la vapeur d’eau en fines gouttelettes, qui forment les nuages",
          description:
            "En montant, l’air se refroidit et sa vapeur se change en gouttelettes. C’est aussi ce qui embue un miroir après une douche chaude.",
        },
        {
          id: "precipitation",
          name: "Précipitations",
          alternativeNames: ["Précipitation"],
          category: "waterCycle",
          definition: "L’eau qui retombe des nuages sous forme de pluie, de neige ou de grêle",
          description:
            "Quand les gouttelettes d’un nuage se regroupent et deviennent trop lourdes, elles tombent. Il pleut surtout au-dessus des océans.",
        },
        {
          id: "runoff",
          name: "Ruissellement",
          alternativeNames: [],
          category: "waterCycle",
          definition: "L’eau de pluie qui s’écoule à la surface du sol jusqu’aux rivières",
          description:
            "Il est plus fort sur un sol bétonné ou déjà gorgé d’eau. Trop de ruissellement d’un coup peut provoquer des crues et des coulées de boue.",
        },
        {
          id: "infiltration",
          name: "Infiltration",
          alternativeNames: [],
          category: "waterCycle",
          definition: "L’eau qui s’enfonce dans le sol à travers les roches",
          description:
            "Elle traverse lentement le sol et les roches poreuses, comme le sable, qui la filtrent. Une goutte peut mettre des années à rejoindre une nappe.",
        },
        {
          id: "groundwater",
          name: "Nappe phréatique",
          alternativeNames: ["Nappe souterraine"],
          category: "waterCycle",
          definition: "L’eau stockée dans les roches du sous-sol, qu’on puise avec des puits",
          description:
            "Elle alimente les sources et une bonne part de l’eau du robinet en France. Polluée, elle peut mettre des dizaines d’années à se nettoyer.",
        },
      ],
    },
  ],
};
