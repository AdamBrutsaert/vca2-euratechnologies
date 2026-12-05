/**
 * The Corps humain Course as static, type-checked data: organs and bones,
 * each with what it does, in themed Lessons. Each has a Description. Drafted
 * for human review.
 */

export type BodySystem =
  | "digestive"
  | "urinary"
  | "respiratory"
  | "circulatory"
  | "nervous"
  | "senses"
  | "skeleton";

/** Each system as the Learner reads it. */
export const bodySystemNames: Readonly<Record<BodySystem, string>> = {
  digestive: "Appareil digestif",
  urinary: "Appareil urinaire",
  respiratory: "Appareil respiratoire",
  circulatory: "Appareil circulatoire",
  nervous: "Système nerveux",
  senses: "Organe des sens",
  skeleton: "Squelette",
};

export interface BodyPart {
  /** Stable, unique in the Course, such as `"heart"`. */
  readonly id: string;
  /** French, as the Learner reads it. */
  readonly name: string;
  /** Other names the Learner may type. */
  readonly alternativeNames: ReadonlyArray<string>;
  readonly system: BodySystem;
  /** French, what it does, without naming it; unique in the Course. */
  readonly role: string;
  /** Where it is on a diagram of the body. None for a part the diagrams don't show. */
  readonly place?: { readonly diagram: "organs" | "skeleton"; readonly part: string };
  /** French, one or two sentences of about 200 characters at most. */
  readonly description: string;
}

export interface HumanBodyLesson {
  readonly id: string;
  readonly title: string;
  /** As `Lesson.prerequisites` in `index.ts`. */
  readonly prerequisites?: ReadonlyArray<string>;
  /** In the order their Concepts are introduced. */
  readonly parts: ReadonlyArray<BodyPart>;
}

export interface HumanBody {
  /** In Course order. */
  readonly lessons: ReadonlyArray<HumanBodyLesson>;
}

const organ = (part: string) => ({ diagram: "organs", part }) as const;
const bone = (part: string) => ({ diagram: "skeleton", part }) as const;

export const humanBody: HumanBody = {
  lessons: [
    {
      id: "digestion",
      title: "Digérer et éliminer",
      parts: [
        {
          id: "stomach",
          name: "Estomac",
          alternativeNames: [],
          system: "digestive",
          role: "Brasse les aliments avec des sucs acides",
          place: organ("stomach"),
          description:
            "Une poche musculaire qui peut contenir plus d’un litre. Son acide est si fort qu’une épaisse couche de mucus protège sa paroi.",
        },
        {
          id: "liver",
          name: "Foie",
          alternativeNames: [],
          system: "digestive",
          role: "Fabrique la bile et stocke des réserves de sucre",
          place: organ("liver"),
          description:
            "Le plus gros organe à l’intérieur du corps, environ 1,5 kg. Il filtre aussi le sang et peut repousser en partie après une opération.",
        },
        {
          id: "pancreas",
          name: "Pancréas",
          alternativeNames: [],
          system: "digestive",
          role: "Produit l’insuline qui règle le sucre dans le sang",
          place: organ("pancreas"),
          description:
            "Caché derrière l’estomac, il envoie aussi des sucs digestifs dans l’intestin. Quand il ne fait plus assez d’insuline, on parle de diabète.",
        },
        {
          id: "small-intestine",
          name: "Intestin grêle",
          alternativeNames: [],
          system: "digestive",
          role: "Fait passer les nutriments des aliments dans le sang",
          place: organ("small-intestine"),
          description:
            "Replié dans le ventre, il mesure environ 6 mètres. Ses millions de petits replis, les villosités, offrent une immense surface d’absorption.",
        },
        {
          id: "large-intestine",
          name: "Gros intestin",
          alternativeNames: ["Côlon"],
          system: "digestive",
          role: "Récupère l’eau des restes et forme les selles",
          place: organ("large-intestine"),
          description:
            "Plus court mais plus large que l’intestin grêle, il abrite des milliards de bactéries utiles : le microbiote intestinal.",
        },
        {
          id: "kidneys",
          name: "Reins",
          alternativeNames: ["Rein"],
          system: "urinary",
          role: "Filtrent le sang et fabriquent l’urine",
          place: organ("kidneys"),
          description:
            "Deux organes en forme de haricot, à l’arrière du ventre, sous les côtes. Ils filtrent tout le sang du corps des dizaines de fois par jour. On peut vivre avec un seul.",
        },
        {
          id: "bladder",
          name: "Vessie",
          alternativeNames: [],
          system: "urinary",
          role: "Stocke l’urine avant de l’évacuer",
          place: organ("bladder"),
          description:
            "Une poche élastique qui se gonfle en se remplissant. Passé environ 300 millilitres, elle signale au cerveau qu’il est temps d’aller aux toilettes.",
        },
      ],
    },
    {
      id: "breath-and-blood",
      title: "Respirer et faire circuler le sang",
      parts: [
        {
          id: "trachea",
          name: "Trachée",
          alternativeNames: [],
          system: "respiratory",
          role: "Conduit l’air de la gorge jusqu’aux bronches",
          place: organ("trachea"),
          description:
            "Un tube d’environ 12 cm, renforcé d’anneaux de cartilage qui l’empêchent de s’écraser. On les sent en touchant l’avant du cou.",
        },
        {
          id: "lungs",
          name: "Poumons",
          alternativeNames: ["Poumon"],
          system: "respiratory",
          role: "Font passer l’oxygène de l’air dans le sang",
          place: organ("lungs"),
          description:
            "Leurs 300 millions d’alvéoles, dépliées, couvriraient un terrain de tennis. Le gauche est un peu plus petit, pour laisser de la place au cœur.",
        },
        {
          id: "heart",
          name: "Cœur",
          alternativeNames: [],
          system: "circulatory",
          role: "Pompe le sang dans tout le corps",
          place: organ("heart"),
          description:
            "Un muscle gros comme un poing, qui bat environ 100 000 fois par jour. Il a quatre cavités : deux oreillettes et deux ventricules.",
        },
      ],
    },
    {
      id: "brain-and-senses",
      title: "Le cerveau et les sens",
      prerequisites: ["breath-and-blood"],
      parts: [
        {
          id: "brain",
          name: "Cerveau",
          alternativeNames: [],
          system: "nervous",
          role: "Commande le corps et traite les informations des sens",
          place: organ("brain"),
          description:
            "Il pèse environ 1,4 kg et compte près de 86 milliards de neurones. Il consomme à lui seul environ un cinquième de l’énergie du corps.",
        },
        {
          id: "spinal-cord",
          name: "Moelle épinière",
          alternativeNames: [],
          system: "nervous",
          role: "Transmet les messages entre le cerveau et le reste du corps",
          description:
            "Un cordon de nerfs protégé par les vertèbres. Elle commande aussi des réflexes, comme retirer sa main d’une plaque brûlante, sans attendre le cerveau.",
        },
        {
          id: "eye",
          name: "Œil",
          alternativeNames: ["Yeux"],
          system: "senses",
          role: "Capte la lumière et forme les images",
          description:
            "Le cristallin projette une image à l’envers sur la rétine, au fond de l’œil. C’est le cerveau qui la remet à l’endroit.",
        },
        {
          id: "ear",
          name: "Oreille",
          alternativeNames: [],
          system: "senses",
          role: "Capte les sons et aide à garder l’équilibre",
          description:
            "Elle abrite les plus petits os du corps : le marteau, l’enclume et l’étrier. Plus profond se cache l’organe de l’équilibre.",
        },
        {
          id: "nose",
          name: "Nez",
          alternativeNames: [],
          system: "senses",
          role: "Sent les odeurs et réchauffe l’air inspiré",
          description:
            "Il distingue des milliers d’odeurs. Une grande partie de ce qu’on croit être le goût d’un plat vient en fait de l’odorat.",
        },
        {
          id: "tongue",
          name: "Langue",
          alternativeNames: [],
          system: "senses",
          role: "Perçoit les saveurs grâce à ses papilles",
          description:
            "Un ensemble de muscles couvert de papilles. Elle perçoit le sucré, le salé, l’acide, l’amer et l’umami, le goût savoureux du bouillon.",
        },
        {
          id: "skin",
          name: "Peau",
          alternativeNames: [],
          system: "senses",
          role: "Protège le corps et perçoit le toucher, le chaud et le froid",
          description:
            "Le plus grand organe du corps : près de 2 m² chez un adulte. Sa couche de surface se renouvelle entièrement en un mois environ.",
        },
      ],
    },
    {
      id: "skeleton-trunk",
      title: "Le squelette : tête et tronc",
      parts: [
        {
          id: "skull",
          name: "Crâne",
          alternativeNames: [],
          system: "skeleton",
          role: "Protège le cerveau",
          place: bone("skull"),
          description:
            "Il est fait de plusieurs os soudés. Chez le bébé, ils ne sont pas encore joints : ce sont les fontanelles, qui laissent la tête grandir.",
        },
        {
          id: "jaw",
          name: "Mandibule",
          alternativeNames: ["Mâchoire", "Mâchoire inférieure"],
          system: "skeleton",
          role: "L’os du bas du visage, qui porte les dents du bas et permet de mâcher",
          place: bone("jaw"),
          description:
            "Elle porte les dents du bas. C’est l’os le plus grand et le plus solide du visage.",
        },
        {
          id: "collarbone",
          name: "Clavicule",
          alternativeNames: [],
          system: "skeleton",
          role: "Relie l’épaule au sternum",
          place: bone("collarbone"),
          description:
            "Cet os en forme de S se sent sous la peau, à la base du cou. C’est l’un des os qui se cassent le plus souvent, lors d’une chute sur l’épaule.",
        },
        {
          id: "ribs",
          name: "Côtes",
          alternativeNames: ["Côte", "Cage thoracique"],
          system: "skeleton",
          role: "Forment une cage qui protège le cœur et les poumons",
          place: bone("ribs"),
          description:
            "Douze paires d’os courbes. Elles bougent à chaque respiration, soulevées par des muscles placés entre elles.",
        },
        {
          id: "sternum",
          name: "Sternum",
          alternativeNames: [],
          system: "skeleton",
          role: "L’os plat au milieu de la poitrine, où s’attachent les côtes",
          place: bone("sternum"),
          description:
            "Il a la forme d’une épée, avec un manche, une lame et une pointe. C’est sur lui qu’on appuie lors d’un massage cardiaque.",
        },
        {
          id: "spine",
          name: "Colonne vertébrale",
          alternativeNames: ["Colonne", "Rachis"],
          system: "skeleton",
          role: "Soutient le dos et protège la moelle épinière",
          place: bone("spine"),
          description:
            "Une pile de 33 vertèbres environ, séparées par des disques qui amortissent les chocs. Ses courbes l’aident à porter le poids du corps.",
        },
        {
          id: "pelvis",
          name: "Bassin",
          alternativeNames: [],
          system: "skeleton",
          role: "Relie le dos aux jambes et porte les organes du bas du ventre",
          place: bone("pelvis"),
          description:
            "Une ceinture d’os formée de plusieurs pièces. Il est plus large chez les femmes, pour laisser passer le bébé à la naissance.",
        },
      ],
    },
    {
      id: "limbs",
      title: "Le squelette : bras et jambes",
      prerequisites: ["skeleton-trunk"],
      parts: [
        {
          id: "humerus",
          name: "Humérus",
          alternativeNames: [],
          system: "skeleton",
          role: "L’os du bras, entre l’épaule et le coude",
          place: bone("humerus"),
          description:
            "Long et solide, il s’articule à l’épaule et au coude. Le biceps et le triceps, qui plient et tendent le bras, glissent le long de lui.",
        },
        {
          id: "phalanges",
          name: "Phalanges",
          alternativeNames: ["Phalange"],
          system: "skeleton",
          role: "Les petits os des doigts",
          place: bone("phalanges"),
          description:
            "Chaque doigt en a trois, et le pouce deux. Avec les os du poignet et de la paume, la main compte 27 os.",
        },
        {
          id: "femur",
          name: "Fémur",
          alternativeNames: [],
          system: "skeleton",
          role: "L’os de la cuisse, le plus long du corps",
          place: bone("femur"),
          description:
            "Il mesure environ un quart de la taille d’une personne, et supporte plusieurs fois le poids du corps à chaque pas.",
        },
        {
          id: "kneecap",
          name: "Rotule",
          alternativeNames: ["Patella"],
          system: "skeleton",
          role: "Le petit os rond à l’avant du genou",
          place: bone("kneecap"),
          description:
            "Elle protège le genou et fait levier pour le muscle de la cuisse. Chez le bébé, elle n’est encore que du cartilage.",
        },
        {
          id: "tibia",
          name: "Tibia",
          alternativeNames: [],
          system: "skeleton",
          role: "Le gros os à l’avant de la jambe, sous le genou",
          place: bone("tibia"),
          description:
            "On le sent juste sous la peau, devant la jambe : c’est pourquoi un coup dessus fait si mal. À côté de lui court un os plus fin, le péroné.",
        },
      ],
    },
  ],
};
