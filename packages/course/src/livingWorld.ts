/**
 * The Le vivant Course as static, type-checked data: animals, each with its
 * group on the tree of life and its diet, in themed Lessons. Each has a clue
 * that names it and a Description. Drafted for human review.
 */

/** The animal groups: each is a part of the tree of life diagram, by the same ID. */
export type AnimalGroup =
  | "mammals"
  | "birds"
  | "reptiles"
  | "amphibians"
  | "fish"
  | "insects"
  | "arachnids"
  | "crustaceans"
  | "molluscs"
  | "cnidarians";

/** Each group as the Learner reads it. */
export const animalGroupNames: Readonly<Record<AnimalGroup, string>> = {
  mammals: "Mammifères",
  birds: "Oiseaux",
  reptiles: "Reptiles",
  amphibians: "Amphibiens",
  fish: "Poissons",
  insects: "Insectes",
  arachnids: "Arachnides",
  crustaceans: "Crustacés",
  molluscs: "Mollusques",
  cnidarians: "Cnidaires",
};

export type Diet = "carnivore" | "herbivore" | "omnivore" | "insectivore";

/** Each diet as the Learner reads it. */
export const dietNames: Readonly<Record<Diet, string>> = {
  carnivore: "Carnivore",
  herbivore: "Herbivore",
  omnivore: "Omnivore",
  insectivore: "Insectivore",
};

export interface Animal {
  /** Stable, unique in the Course, such as `"bat"`. */
  readonly id: string;
  /** French, as the Learner reads it. */
  readonly name: string;
  /** Other names the Learner may type. */
  readonly alternativeNames: ReadonlyArray<string>;
  readonly group: AnimalGroup;
  readonly diet: Diet;
  /** French, a few words that tell it apart from every other animal, without naming it. */
  readonly clue: string;
  /** French, one or two sentences of about 200 characters at most. */
  readonly description: string;
}

export interface LivingWorldLesson {
  readonly id: string;
  readonly title: string;
  /** As `Lesson.prerequisites` in `index.ts`. */
  readonly prerequisites?: ReadonlyArray<string>;
  /** In the order their Concepts are introduced. */
  readonly animals: ReadonlyArray<Animal>;
}

export interface LivingWorld {
  /** In Course order. */
  readonly lessons: ReadonlyArray<LivingWorldLesson>;
}

export const livingWorld: LivingWorld = {
  lessons: [
    {
      id: "mammals",
      title: "Des mammifères étonnants",
      animals: [
        {
          id: "blue-whale",
          name: "Baleine bleue",
          alternativeNames: ["Rorqual bleu"],
          group: "mammals",
          diet: "carnivore",
          clue: "Le plus gros animal ayant jamais vécu",
          description:
            "Elle peut dépasser 25 mètres et 150 tonnes. Ce géant avale chaque jour des tonnes de krill, de minuscules crevettes filtrées par ses fanons.",
        },
        {
          id: "bat",
          name: "Chauve-souris",
          alternativeNames: [],
          group: "mammals",
          diet: "insectivore",
          clue: "Elle s’oriente dans le noir grâce à l’écho de ses cris",
          description:
            "Ses ailes sont une peau tendue entre ses très longs doigts. Une seule peut dévorer des centaines de moustiques en une nuit.",
        },
        {
          id: "dolphin",
          name: "Dauphin",
          alternativeNames: [],
          group: "mammals",
          diet: "carnivore",
          clue: "Il dort avec une moitié du cerveau éveillée",
          description:
            "Il respire de l’air par un évent sur le dessus de la tête. Très sociable, il communique par des sifflements et des clics.",
        },
        {
          id: "platypus",
          name: "Ornithorynque",
          alternativeNames: [],
          group: "mammals",
          diet: "carnivore",
          clue: "Un animal à bec de canard qui pond des œufs et allaite ses petits",
          description:
            "Il vit en Australie et chasse sous l’eau les yeux fermés. Le mâle porte aux pattes arrière un ergot venimeux.",
        },
        {
          id: "kangaroo",
          name: "Kangourou",
          alternativeNames: [],
          group: "mammals",
          diet: "herbivore",
          clue: "Il porte son petit dans une poche sur le ventre",
          description:
            "Il avance par bonds pouvant dépasser 8 mètres. Son petit naît minuscule et finit de grandir dans la poche de sa mère.",
        },
        {
          id: "hedgehog",
          name: "Hérisson",
          alternativeNames: [],
          group: "mammals",
          diet: "insectivore",
          clue: "Il se roule en boule hérissée de piquants",
          description:
            "Ses quelque 6 000 piquants sont des poils durcis. Il hiberne l’hiver et chasse la nuit insectes, vers et limaces.",
        },
      ],
    },
    {
      id: "birds",
      title: "Les oiseaux",
      animals: [
        {
          id: "emperor-penguin",
          name: "Manchot empereur",
          alternativeNames: ["Manchot"],
          group: "birds",
          diet: "carnivore",
          clue: "Il couve son œuf sur ses pattes en plein hiver antarctique",
          description:
            "Il ne vole pas, mais ses ailes en nageoires le propulsent sous l’eau. Pendant deux mois, le mâle couve sans manger, serré contre les autres.",
        },
        {
          id: "ostrich",
          name: "Autruche",
          alternativeNames: [],
          group: "birds",
          diet: "omnivore",
          clue: "Elle court à 70 km/h mais ne vole pas",
          description:
            "Haute de plus de 2 mètres, elle pond les plus gros œufs du monde, de plus d’un kilo. Un coup de sa patte peut être mortel.",
        },
        {
          id: "hummingbird",
          name: "Colibri",
          alternativeNames: ["Oiseau-mouche"],
          group: "birds",
          diet: "omnivore",
          clue: "Il peut voler sur place et même en marche arrière",
          description:
            "Ses ailes battent jusqu’à 80 fois par seconde. Il butine le nectar des fleurs et complète son repas de petits insectes.",
        },
        {
          id: "barn-owl",
          name: "Chouette effraie",
          alternativeNames: ["Effraie", "Effraie des clochers"],
          group: "birds",
          diet: "carnivore",
          clue: "Elle chasse la nuit grâce à son ouïe très fine",
          description:
            "Son visage en forme de cœur guide les sons vers ses oreilles. Ses plumes douces lui permettent de fondre sans bruit sur les souris.",
        },
        {
          id: "peregrine-falcon",
          name: "Faucon pèlerin",
          alternativeNames: ["Faucon"],
          group: "birds",
          diet: "carnivore",
          clue: "L’animal le plus rapide du monde, en piqué",
          description:
            "En fondant sur sa proie, il dépasse les 300 km/h. Il niche aussi en ville, au sommet des tours et des cathédrales.",
        },
      ],
    },
    {
      id: "reptiles-and-amphibians",
      title: "Reptiles et amphibiens",
      prerequisites: ["mammals"],
      animals: [
        {
          id: "crocodile",
          name: "Crocodile",
          alternativeNames: [],
          group: "reptiles",
          diet: "carnivore",
          clue: "Un chasseur au museau en V qui guette, immobile, au bord de l’eau",
          description:
            "Ses ancêtres vivaient déjà au temps des dinosaures. La température du nid décide si ses petits seront mâles ou femelles.",
        },
        {
          id: "chameleon",
          name: "Caméléon",
          alternativeNames: [],
          group: "reptiles",
          diet: "insectivore",
          clue: "Il change de couleur et bouge ses yeux l’un sans l’autre",
          description:
            "Sa langue collante, plus longue que son corps, attrape un insecte en une fraction de seconde. Ses couleurs traduisent surtout son humeur.",
        },
        {
          id: "leatherback-turtle",
          name: "Tortue luth",
          alternativeNames: [],
          group: "reptiles",
          diet: "carnivore",
          clue: "La plus grande des tortues, qui se nourrit de méduses",
          description:
            "Elle peut dépasser 2 mètres et plonger à plus de 1 000 mètres. Les sacs plastiques, qu’elle confond avec des méduses, la menacent.",
        },
        {
          id: "python",
          name: "Python",
          alternativeNames: [],
          group: "reptiles",
          diet: "carnivore",
          clue: "Un serpent qui étouffe ses proies avant de les avaler entières",
          description:
            "Il n’est pas venimeux. Grâce à sa mâchoire très souple, il peut avaler une antilope, puis jeûner pendant des semaines.",
        },
        {
          id: "frog",
          name: "Grenouille",
          alternativeNames: [],
          group: "amphibians",
          diet: "insectivore",
          clue: "Elle naît têtard dans l’eau avant de sauter sur terre",
          description:
            "Elle respire en partie par sa peau, qui doit rester humide. Elle attrape les insectes d’un coup de langue collante.",
        },
        {
          id: "axolotl",
          name: "Axolotl",
          alternativeNames: [],
          group: "amphibians",
          diet: "carnivore",
          clue: "Il fait repousser ses pattes et même une partie de son cœur",
          description:
            "Cette salamandre du Mexique garde toute sa vie ses branchies en plumeau, comme un têtard. Elle a presque disparu à l’état sauvage.",
        },
        {
          id: "fire-salamander",
          name: "Salamandre tachetée",
          alternativeNames: ["Salamandre"],
          group: "amphibians",
          diet: "carnivore",
          clue: "Noire tachée de jaune, elle sort par temps de pluie",
          description:
            "Ses couleurs vives avertissent que sa peau est toxique. On la croyait autrefois capable de vivre dans le feu.",
        },
      ],
    },
    {
      id: "fish",
      title: "Les poissons",
      prerequisites: ["birds"],
      animals: [
        {
          id: "great-white-shark",
          name: "Requin blanc",
          alternativeNames: ["Grand requin blanc"],
          group: "fish",
          diet: "carnivore",
          clue: "Un grand prédateur des mers qui renouvelle sans cesse ses dents",
          description:
            "Son squelette est fait de cartilage, pas d’os. Il sent une goutte de sang diluée dans une immense quantité d’eau.",
        },
        {
          id: "seahorse",
          name: "Hippocampe",
          alternativeNames: [],
          group: "fish",
          diet: "carnivore",
          clue: "C’est le mâle qui porte les petits dans sa poche",
          description:
            "Il nage debout, très lentement, et s’accroche aux algues avec sa queue. Il aspire de minuscules crevettes avec son museau en tube.",
        },
        {
          id: "clownfish",
          name: "Poisson-clown",
          alternativeNames: [],
          group: "fish",
          diet: "omnivore",
          clue: "Il vit à l’abri des tentacules d’une anémone de mer",
          description:
            "Un mucus le protège des piqûres de l’anémone. Tous naissent mâles, et le plus gros du groupe peut devenir femelle.",
        },
        {
          id: "salmon",
          name: "Saumon",
          alternativeNames: [],
          group: "fish",
          diet: "carnivore",
          clue: "Il remonte la rivière où il est né pour pondre",
          description:
            "Après des années en mer, il retrouve sa rivière natale à l’odeur, en sautant les cascades à contre-courant.",
        },
        {
          id: "manta-ray",
          name: "Raie manta",
          alternativeNames: ["Manta"],
          group: "fish",
          diet: "carnivore",
          clue: "Ses grandes nageoires en forme d’ailes peuvent mesurer 7 mètres d’envergure",
          description:
            "Ce géant inoffensif filtre le plancton en nageant la bouche ouverte. Comme le requin, elle a un squelette de cartilage.",
        },
      ],
    },
    {
      id: "invertebrates",
      title: "Les invertébrés",
      prerequisites: ["reptiles-and-amphibians", "fish"],
      animals: [
        {
          id: "bee",
          name: "Abeille",
          alternativeNames: [],
          group: "insects",
          diet: "herbivore",
          clue: "Elle fabrique le miel et vit dans une ruche",
          description:
            "Elle danse pour indiquer aux autres où trouver des fleurs. En butinant, elle transporte le pollen et aide les plantes à se reproduire.",
        },
        {
          id: "ant",
          name: "Fourmi",
          alternativeNames: [],
          group: "insects",
          diet: "omnivore",
          clue: "Elle porte plusieurs fois son poids et vit en colonie",
          description:
            "Certaines colonies comptent des millions d’individus et une seule reine. Elles communiquent par des odeurs, les phéromones.",
        },
        {
          id: "butterfly",
          name: "Papillon",
          alternativeNames: [],
          group: "insects",
          diet: "herbivore",
          clue: "Il naît chenille et se transforme dans une chrysalide",
          description:
            "Ses ailes sont couvertes de minuscules écailles colorées. Il goûte les fleurs avec ses pattes et aspire le nectar avec sa trompe.",
        },
        {
          id: "spider",
          name: "Araignée",
          alternativeNames: [],
          group: "arachnids",
          diet: "carnivore",
          clue: "Elle tisse une toile de soie pour piéger ses proies",
          description:
            "Sa soie est, à poids égal, plus résistante que l’acier. La plupart paralysent leurs proies d’une morsure venimeuse.",
        },
        {
          id: "scorpion",
          name: "Scorpion",
          alternativeNames: [],
          group: "arachnids",
          diet: "carnivore",
          clue: "Il porte un dard venimeux au bout de sa queue recourbée",
          description:
            "Il brille d’un bleu-vert sous une lampe à ultraviolets. La mère transporte ses petits sur son dos.",
        },
        {
          id: "crab",
          name: "Crabe",
          alternativeNames: [],
          group: "crustaceans",
          diet: "omnivore",
          clue: "Il marche de côté et porte deux pinces",
          description:
            "Pour grandir, il doit quitter sa carapace devenue trop étroite : c’est la mue. Le crabe des cocotiers peut ouvrir une noix de coco.",
        },
        {
          id: "octopus",
          name: "Pieuvre",
          alternativeNames: ["Poulpe"],
          group: "molluscs",
          diet: "carnivore",
          clue: "Elle a huit bras couverts de ventouses et trois cœurs",
          description:
            "Très intelligente, elle sait ouvrir un bocal. Elle change de couleur en un instant et crache de l’encre pour fuir.",
        },
        {
          id: "snail",
          name: "Escargot",
          alternativeNames: [],
          group: "molluscs",
          diet: "herbivore",
          clue: "Il porte sa coquille sur le dos et laisse une trace de bave",
          description:
            "Il avance sur un pied unique, glissant sur son mucus. Ses yeux sont au bout de ses deux grands tentacules.",
        },
        {
          id: "jellyfish",
          name: "Méduse",
          alternativeNames: [],
          group: "cnidarians",
          diet: "carnivore",
          clue: "Un animal fait d’eau à plus de 95 %, sans cerveau ni cœur",
          description:
            "Ses tentacules portent des cellules urticantes qui paralysent ses proies. Elle existe depuis plus de 500 millions d’années.",
        },
      ],
    },
  ],
};
