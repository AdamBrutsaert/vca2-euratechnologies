/**
 * The Système solaire Course as static, type-checked data: the Sun, its
 * planets, their moons and the small bodies, in themed Lessons. Each body has
 * a clue that names it and a Description. Drafted for human review.
 */

export type BodyKind =
  | "star"
  | "rockyPlanet"
  | "gasGiant"
  | "iceGiant"
  | "dwarfPlanet"
  | "moon"
  | "asteroid"
  | "comet"
  | "belt";

/** Each kind of body as the Learner reads it. */
export const bodyKindNames: Readonly<Record<BodyKind, string>> = {
  star: "Étoile",
  rockyPlanet: "Planète tellurique",
  gasGiant: "Géante gazeuse",
  iceGiant: "Géante de glace",
  dwarfPlanet: "Planète naine",
  moon: "Lune",
  asteroid: "Astéroïde",
  comet: "Comète",
  belt: "Ceinture de petits corps",
};

export interface CelestialBody {
  /** Stable, unique in the Course, such as `"mars"`. */
  readonly id: string;
  /** French, as the Learner reads it. */
  readonly name: string;
  /** Other names the Learner may type. */
  readonly alternativeNames: ReadonlyArray<string>;
  readonly kind: BodyKind;
  /** French, a few words that tell it apart from every other body, without naming it. */
  readonly clue: string;
  /**
   * Its part of the solar system diagram: where it is, or for a moon the
   * planet it goes around. None for a body the diagram can't show.
   */
  readonly part?: string;
  /** French, one or two sentences of about 200 characters at most. */
  readonly description: string;
}

export interface SolarSystemLesson {
  readonly id: string;
  readonly title: string;
  /** As `Lesson.prerequisites` in `index.ts`. */
  readonly prerequisites?: ReadonlyArray<string>;
  /** In the order their Concepts are introduced. */
  readonly bodies: ReadonlyArray<CelestialBody>;
}

export interface SolarSystem {
  /** In Course order. */
  readonly lessons: ReadonlyArray<SolarSystemLesson>;
}

export const solarSystem: SolarSystem = {
  lessons: [
    {
      id: "inner-planets",
      title: "Le Soleil et les planètes telluriques",
      bodies: [
        {
          id: "sun",
          name: "Soleil",
          alternativeNames: [],
          kind: "star",
          clue: "L’étoile au centre du système solaire",
          part: "sun",
          description:
            "Une boule de gaz brûlant, surtout de l’hydrogène, qui fusionne en son cœur. Sa lumière met environ 8 minutes à nous parvenir.",
        },
        {
          id: "mercury",
          name: "Mercure",
          alternativeNames: [],
          kind: "rockyPlanet",
          clue: "La planète la plus proche du Soleil",
          part: "mercury",
          description:
            "La plus petite des huit planètes. Sans vraie atmosphère pour garder la chaleur, elle passe de 430 °C le jour à −180 °C la nuit.",
        },
        {
          id: "venus",
          name: "Vénus",
          alternativeNames: [],
          kind: "rockyPlanet",
          clue: "La planète la plus chaude du système solaire",
          part: "venus",
          description:
            "Son épaisse atmosphère de gaz carbonique piège la chaleur : plus de 460 °C au sol. Très brillante, on l’appelle aussi l’étoile du Berger.",
        },
        {
          id: "earth",
          name: "Terre",
          alternativeNames: [],
          kind: "rockyPlanet",
          clue: "La seule planète connue pour abriter la vie",
          part: "earth",
          description:
            "Recouverte d’eau liquide aux trois quarts, elle fait le tour du Soleil en un peu plus de 365 jours.",
        },
        {
          id: "mars",
          name: "Mars",
          alternativeNames: [],
          kind: "rockyPlanet",
          clue: "La planète rouge",
          part: "mars",
          description:
            "Sa couleur vient de l’oxyde de fer, la rouille, qui couvre son sol. Elle abrite Olympus Mons, le plus haut volcan connu du système solaire.",
        },
      ],
    },
    {
      id: "giant-planets",
      title: "Les planètes géantes",
      prerequisites: ["inner-planets"],
      bodies: [
        {
          id: "jupiter",
          name: "Jupiter",
          alternativeNames: [],
          kind: "gasGiant",
          clue: "La plus grande planète du système solaire",
          part: "jupiter",
          description:
            "Plus de 1 300 fois plus volumineuse que la Terre. Sa Grande Tache rouge est une tempête plus large que notre planète.",
        },
        {
          id: "saturn",
          name: "Saturne",
          alternativeNames: [],
          kind: "gasGiant",
          clue: "La planète aux anneaux les plus spectaculaires",
          part: "saturn",
          description:
            "Ses anneaux sont faits de milliards de blocs de glace et de roche. Elle est si peu dense qu’elle flotterait dans une baignoire géante.",
        },
        {
          id: "uranus",
          name: "Uranus",
          alternativeNames: [],
          kind: "iceGiant",
          clue: "La planète qui tourne couchée sur le côté",
          part: "uranus",
          description:
            "Son axe est incliné de près de 98 degrés, sans doute après une collision géante. Le méthane de son atmosphère lui donne sa couleur bleu-vert.",
        },
        {
          id: "neptune",
          name: "Neptune",
          alternativeNames: [],
          kind: "iceGiant",
          clue: "La planète la plus éloignée du Soleil",
          part: "neptune",
          description:
            "Découverte en 1846 par le calcul avant d’être observée. Ses vents sont les plus rapides du système solaire, à plus de 2 000 km/h.",
        },
      ],
    },
    {
      id: "moons",
      title: "Les lunes",
      prerequisites: ["giant-planets"],
      bodies: [
        {
          id: "moon",
          name: "Lune",
          alternativeNames: [],
          kind: "moon",
          clue: "Le seul satellite naturel de la Terre",
          part: "earth",
          description:
            "Elle nous montre toujours la même face. En 1969, Neil Armstrong y a fait les premiers pas humains, lors de la mission Apollo 11.",
        },
        {
          id: "phobos",
          name: "Phobos",
          alternativeNames: [],
          kind: "moon",
          clue: "La plus grande des deux lunes de la planète rouge",
          part: "mars",
          description:
            "Une petite lune en forme de patate, de 27 km de long. Elle se rapproche lentement de sa planète et finira par s’y écraser ou se briser en anneau.",
        },
        {
          id: "deimos",
          name: "Déimos",
          alternativeNames: [],
          kind: "moon",
          clue: "La plus petite des deux lunes de la planète rouge",
          part: "mars",
          description:
            "Un caillou de 12 km à peine, couvert de poussière. Depuis le sol martien, elle ressemble plus à une étoile brillante qu’à une lune.",
        },
        {
          id: "io",
          name: "Io",
          alternativeNames: [],
          kind: "moon",
          clue: "La lune la plus volcanique du système solaire",
          part: "jupiter",
          description:
            "Tirée et compressée par sa planète géante, elle chauffe de l’intérieur. Des centaines de volcans y crachent du soufre, qui la colore de jaune.",
        },
        {
          id: "europa",
          name: "Europe",
          alternativeNames: ["Europa"],
          kind: "moon",
          clue: "La lune glacée qui cache un océan sous sa surface",
          part: "jupiter",
          description:
            "Sous sa croûte de glace s’étend un océan d’eau salée, plus vaste que tous ceux de la Terre. C’est l’un des endroits où l’on cherche de la vie.",
        },
        {
          id: "ganymede",
          name: "Ganymède",
          alternativeNames: [],
          kind: "moon",
          clue: "La plus grande lune du système solaire",
          part: "jupiter",
          description:
            "Plus grande que la planète Mercure, c’est la seule lune connue à avoir son propre champ magnétique.",
        },
        {
          id: "callisto",
          name: "Callisto",
          alternativeNames: [],
          kind: "moon",
          clue: "La lune la plus criblée de cratères du système solaire",
          part: "jupiter",
          description:
            "Sa surface sombre et glacée, presque inchangée depuis des milliards d’années, est couverte d’impacts. C’est la plus éloignée des quatre lunes vues par Galilée.",
        },
        {
          id: "titan",
          name: "Titan",
          alternativeNames: [],
          kind: "moon",
          clue: "La lune où coulent des rivières de méthane",
          part: "saturn",
          description:
            "La seule lune dotée d’une atmosphère épaisse. Il y pleut du méthane, qui remplit des lacs et des mers. La sonde Huygens s’y est posée en 2005.",
        },
        {
          id: "enceladus",
          name: "Encelade",
          alternativeNames: [],
          kind: "moon",
          clue: "La lune qui projette des geysers d’eau dans l’espace",
          part: "saturn",
          description:
            "Cette petite lune blanche, très brillante, rejette par les fissures de son pôle Sud des jets de vapeur d’eau venus d’un océan caché.",
        },
        {
          id: "triton",
          name: "Triton",
          alternativeNames: [],
          kind: "moon",
          clue: "La grande lune qui tourne à l’envers autour de sa planète",
          part: "neptune",
          description:
            "Elle tourne dans le sens inverse de sa planète : sans doute un ancien astre de la ceinture de Kuiper, capturé au passage.",
        },
      ],
    },
    {
      id: "small-bodies",
      title: "Planètes naines et petits corps",
      prerequisites: ["giant-planets"],
      bodies: [
        {
          id: "asteroid-belt",
          name: "Ceinture d’astéroïdes",
          alternativeNames: ["Ceinture principale"],
          kind: "belt",
          clue: "L’anneau de rochers entre Mars et Jupiter",
          part: "asteroid-belt",
          description:
            "Des millions de blocs rocheux, restes de la formation des planètes. Ils sont si espacés que les sondes la traversent sans rien heurter.",
        },
        {
          id: "ceres",
          name: "Cérès",
          alternativeNames: [],
          kind: "dwarfPlanet",
          clue: "Le plus gros objet entre Mars et Jupiter",
          part: "asteroid-belt",
          description:
            "Découverte en 1801, elle fut d’abord prise pour une planète. Assez grosse pour être ronde, elle est classée planète naine depuis 2006.",
        },
        {
          id: "vesta",
          name: "Vesta",
          alternativeNames: [],
          kind: "asteroid",
          clue: "L’astéroïde le plus brillant vu depuis la Terre",
          part: "asteroid-belt",
          description:
            "Parfois visible à l’œil nu, ce gros astéroïde porte un cratère géant à son pôle Sud. Des météorites tombées sur Terre en viennent.",
        },
        {
          id: "kuiper-belt",
          name: "Ceinture de Kuiper",
          alternativeNames: [],
          kind: "belt",
          clue: "Le vaste anneau de corps glacés au-delà de Neptune",
          part: "kuiper-belt",
          description:
            "Une immense réserve de corps glacés, restes de la naissance du système solaire. Elle tient son nom de l’astronome Gerard Kuiper.",
        },
        {
          id: "pluto",
          name: "Pluton",
          alternativeNames: [],
          kind: "dwarfPlanet",
          clue: "L’ancienne neuvième planète",
          part: "kuiper-belt",
          description:
            "Découverte en 1930, elle a perdu son titre de planète en 2006. La sonde New Horizons y a photographié en 2015 un glacier en forme de cœur.",
        },
        {
          id: "eris",
          name: "Éris",
          alternativeNames: [],
          kind: "dwarfPlanet",
          clue: "La planète naine dont la découverte a fait déclasser Pluton",
          description:
            "Découverte en 2005, presque aussi grande que Pluton, elle a obligé les astronomes à définir ce qu’est une planète. Elle porte le nom de la déesse de la discorde.",
        },
        {
          id: "makemake",
          name: "Makémaké",
          alternativeNames: [],
          kind: "dwarfPlanet",
          clue: "La planète naine baptisée d’après un dieu de l’île de Pâques",
          part: "kuiper-belt",
          description:
            "Découverte peu après Pâques 2005, elle est l’un des plus brillants objets au-delà de Neptune. Sa surface est couverte de glace de méthane.",
        },
        {
          id: "haumea",
          name: "Haumea",
          alternativeNames: [],
          kind: "dwarfPlanet",
          clue: "La planète naine en forme de ballon de rugby",
          part: "kuiper-belt",
          description:
            "Elle tourne sur elle-même en moins de 4 heures, si vite qu’elle s’est étirée. Elle a aussi un anneau et deux petites lunes.",
        },
        {
          id: "halley",
          name: "Comète de Halley",
          alternativeNames: ["Halley"],
          kind: "comet",
          clue: "La comète qui revient tous les 76 ans environ",
          description:
            "Edmond Halley a prédit son retour pour 1758, après sa mort. Visible à l’œil nu, elle repassera près du Soleil en 2061.",
        },
      ],
    },
  ],
};
