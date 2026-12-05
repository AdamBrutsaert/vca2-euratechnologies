/**
 * The History Course as static, type-checked data: historical events and
 * their dates, in Lessons by period. Lessons, and events within them, are in
 * date order. Each event has a Description. Drafted for human review.
 */

/**
 * When an event happened: a year, or a century for older ones whose year is
 * not known precisely. Negative numbers are before Christ; there is no year
 * or century 0.
 */
export type HistoricalDate = { readonly year: number } | { readonly century: number };

export interface HistoricalEvent {
  /** Stable, unique across the Course, such as `"storming-of-the-bastille"`. */
  readonly id: string;
  /** French name, as shown to the Learner, without its date. */
  readonly name: string;
  readonly date: HistoricalDate;
  /**
   * French, one or two sentences of about 200 characters at most: what
   * happened and why it mattered, without giving its date away.
   */
  readonly description: string;
}

export interface HistoryLesson {
  readonly id: string;
  /** French title of the period. */
  readonly title: string;
  /** As `Lesson.prerequisites` in `index.ts`. */
  readonly prerequisites?: ReadonlyArray<string>;
  /** In the order their Concepts are introduced: date order. */
  readonly events: ReadonlyArray<HistoricalEvent>;
}

export interface History {
  /** In Course order. */
  readonly lessons: ReadonlyArray<HistoryLesson>;
}

const romanNumerals: ReadonlyArray<readonly [number, string]> = [
  [1000, "M"],
  [900, "CM"],
  [500, "D"],
  [400, "CD"],
  [100, "C"],
  [90, "XC"],
  [50, "L"],
  [40, "XL"],
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

const roman = (value: number): string => {
  let left = value;
  let numeral = "";
  for (const [step, letters] of romanNumerals) {
    while (left >= step) {
      numeral += letters;
      left -= step;
    }
  }
  return numeral;
};

const beforeChrist = " av. J.-C.";

/** The date as the Learner reads it, such as `"1789"`, `"52 av. J.-C."` or `"XVe siècle"`. */
export const dateLabel = (date: HistoricalDate): string => {
  if ("year" in date) {
    return date.year > 0 ? `${date.year}` : `${-date.year}${beforeChrist}`;
  }
  const century = Math.abs(date.century);
  const ordinal = century === 1 ? `${roman(century)}er` : `${roman(century)}e`;
  return `${ordinal} siècle${date.century > 0 ? "" : beforeChrist}`;
};

/**
 * Every way the Learner may type the date, the label first. A date before
 * Christ must say so, as in "52 avant J.-C.": "52" alone is another date.
 */
export const dateSpellings = (date: HistoricalDate): readonly [string, ...Array<string>] => {
  const label = dateLabel(date);
  const bc = ("year" in date ? date.year : date.century) < 0;
  const suffixes = bc ? [" av. J.-C.", " avant J.-C.", " avant Jésus-Christ"] : [""];
  if ("year" in date) {
    const year = Math.abs(date.year);
    return [label, ...suffixes.map((suffix) => `${year}${suffix}`)];
  }
  const century = Math.abs(date.century);
  const ordinals =
    century === 1
      ? ["Ier", "1er", "premier", "I", "1"]
      : [`${roman(century)}e`, `${century}e`, `${century}ème`, roman(century), `${century}`];
  return [
    label,
    ...ordinals.flatMap((ordinal) =>
      suffixes.flatMap((suffix) => [`${ordinal} siècle${suffix}`, `${ordinal}${suffix}`]),
    ),
  ];
};

export const history: History = {
  lessons: [
    {
      id: "antiquity",
      title: "Antiquité",
      events: [
        {
          id: "great-pyramid-of-giza",
          name: "Construction de la pyramide de Khéops",
          date: { century: -26 },
          description:
            "Le pharaon Khéops se fait bâtir à Gizeh un tombeau géant. C’est la seule des Sept Merveilles du monde antique encore debout.",
        },
        {
          id: "code-of-hammurabi",
          name: "Code de Hammurabi",
          date: { century: -18 },
          description:
            "Le roi de Babylone fait graver ses lois sur une stèle de basalte. C’est l’un des plus anciens recueils de lois connus, célèbre pour « œil pour œil ».",
        },
        {
          id: "first-olympic-games",
          name: "Premiers Jeux olympiques antiques",
          date: { year: -776 },
          description:
            "À Olympie, une course à pied en l’honneur de Zeus ouvre les premiers Jeux connus. Les Grecs les reprennent tous les quatre ans et s’en servent pour compter le temps.",
        },
        {
          id: "founding-of-rome",
          name: "Fondation légendaire de Rome",
          date: { year: -753 },
          description:
            "Selon la légende, Romulus fonde Rome après avoir tué son jumeau Rémus. Les deux frères auraient été nourris par une louve.",
        },
        {
          id: "battle-of-marathon",
          name: "Bataille de Marathon",
          date: { year: -490 },
          description:
            "Les Athéniens repoussent l’armée perse débarquée près d’Athènes. Un messager aurait couru jusqu’à la ville annoncer la victoire, d’où le nom de la course.",
        },
        {
          id: "death-of-alexander-the-great",
          name: "Mort d’Alexandre le Grand",
          date: { year: -323 },
          description:
            "Le roi de Macédoine meurt à Babylone, à 32 ans, maître d’un empire allant de la Grèce à l’Inde. Ses généraux se le partagent.",
        },
        {
          id: "battle-of-alesia",
          name: "Bataille d’Alésia",
          date: { year: -52 },
          description:
            "Jules César assiège Vercingétorix et son armée gauloise dans l’oppidum d’Alésia. La reddition du chef arverne achève la conquête de la Gaule par Rome.",
        },
        {
          id: "assassination-of-julius-caesar",
          name: "Assassinat de Jules César",
          date: { year: -44 },
          description:
            "Jules César est poignardé en plein Sénat par des sénateurs, dont Brutus, qui craignent qu’il se fasse roi. Sa mort ouvre la voie à l’Empire romain.",
        },
        {
          id: "eruption-of-vesuvius",
          name: "Éruption du Vésuve qui ensevelit Pompéi",
          date: { year: 79 },
          description:
            "Le volcan proche de Naples ensevelit Pompéi et Herculanum sous les cendres. Figées, les deux villes montrent aujourd’hui la vie quotidienne des Romains.",
        },
        {
          id: "edict-of-milan",
          name: "Édit de Milan",
          date: { year: 313 },
          description:
            "Les empereurs Constantin et Licinius accordent la liberté de culte. Les chrétiens, longtemps persécutés, peuvent pratiquer leur religion dans tout l’Empire romain.",
        },
        {
          id: "fall-of-the-western-roman-empire",
          name: "Chute de l’Empire romain d’Occident",
          date: { year: 476 },
          description:
            "Le chef germain Odoacre dépose Romulus Augustule, dernier empereur romain d’Occident. On en fait traditionnellement la fin de l’Antiquité.",
        },
      ],
    },
    {
      id: "middle-ages",
      title: "Moyen Âge",
      prerequisites: ["antiquity"],
      events: [
        {
          id: "battle-of-poitiers",
          name: "Bataille de Poitiers (Charles Martel)",
          date: { year: 732 },
          description:
            "Charles Martel arrête une armée omeyyade venue d’Espagne. Cette victoire renforce le pouvoir de sa famille, les futurs Carolingiens.",
        },
        {
          id: "coronation-of-charlemagne",
          name: "Couronnement de Charlemagne empereur",
          date: { year: 800 },
          description:
            "Le pape couronne Charlemagne empereur à Rome, le jour de Noël. Pour la première fois depuis la chute de Rome, l’Occident a de nouveau un empereur.",
        },
        {
          id: "treaty-of-verdun",
          name: "Traité de Verdun",
          date: { year: 843 },
          description:
            "Les trois petits-fils de Charlemagne se partagent son empire. La part de Charles le Chauve, à l’ouest, est l’ancêtre de la France.",
        },
        {
          id: "election-of-hugh-capet",
          name: "Hugues Capet devient roi des Francs",
          date: { year: 987 },
          description:
            "Les grands du royaume élisent Hugues Capet roi des Francs. Ses descendants, les Capétiens, régneront sur la France pendant plus de huit cents ans.",
        },
        {
          id: "battle-of-hastings",
          name: "Bataille d’Hastings",
          date: { year: 1066 },
          description:
            "Guillaume, duc de Normandie, bat le roi Harold et conquiert l’Angleterre. La tapisserie de Bayeux raconte cette conquête normande.",
        },
        {
          id: "call-for-the-first-crusade",
          name: "Appel à la première croisade à Clermont",
          date: { year: 1095 },
          description:
            "Le pape Urbain II appelle les chrétiens à partir délivrer Jérusalem. C’est le début des croisades, des expéditions armées vers la Terre sainte.",
        },
        {
          id: "magna-carta",
          name: "Grande Charte (Magna Carta) en Angleterre",
          date: { year: 1215 },
          description:
            "Les barons anglais imposent au roi Jean sans Terre une charte qui limite son pouvoir. Elle inspirera plus tard les droits des citoyens face à l’État.",
        },
        {
          id: "start-of-the-hundred-years-war",
          name: "Début de la guerre de Cent Ans",
          date: { year: 1337 },
          description:
            "Le roi d’Angleterre Édouard III revendique la couronne de France. Commence entre les deux royaumes une guerre qui durera en fait plus de cent ans.",
        },
        {
          id: "black-death-reaches-europe",
          name: "Arrivée de la peste noire en Europe",
          date: { year: 1347 },
          description:
            "Venue d’Asie par les navires marchands, la peste noire tue en quelques années entre un tiers et la moitié des Européens.",
        },
        {
          id: "siege-of-orleans-lifted",
          name: "Jeanne d’Arc délivre Orléans",
          date: { year: 1429 },
          description:
            "Jeanne d’Arc, jeune paysanne lorraine, libère Orléans assiégée par les Anglais. Elle mène ensuite Charles VII se faire sacrer roi à Reims.",
        },
        {
          id: "fall-of-constantinople",
          name: "Prise de Constantinople par les Ottomans",
          date: { year: 1453 },
          description:
            "Le sultan Mehmed II prend Constantinople : l’Empire byzantin disparaît. La ville devient la capitale ottomane, l’actuelle Istanbul.",
        },
      ],
    },
    {
      id: "early-modern",
      title: "Temps modernes",
      prerequisites: ["middle-ages"],
      events: [
        {
          id: "gutenberg-printing-press",
          name: "Invention de l’imprimerie de Gutenberg",
          date: { century: 15 },
          description:
            "À Mayence, Gutenberg imprime avec des caractères métalliques mobiles. Les livres, jusque-là copiés à la main, se diffusent bien plus vite et moins cher.",
        },
        {
          id: "columbus-reaches-the-americas",
          name: "Christophe Colomb atteint l’Amérique",
          date: { year: 1492 },
          description:
            "Cherchant une route vers les Indes par l’ouest, Christophe Colomb aborde une île des Caraïbes. Il ouvre la colonisation européenne des Amériques.",
        },
        {
          id: "battle-of-marignano",
          name: "Bataille de Marignan",
          date: { year: 1515 },
          description:
            "Au début de son règne, le jeune roi François Ier bat les Suisses en Italie. C’est l’une des victoires françaises les plus célèbres.",
        },
        {
          id: "ninety-five-theses",
          name: "Luther publie ses 95 thèses",
          date: { year: 1517 },
          description:
            "Le moine allemand Martin Luther dénonce la vente des indulgences par l’Église. Son geste lance la Réforme protestante.",
        },
        {
          id: "st-bartholomews-day-massacre",
          name: "Massacre de la Saint-Barthélemy",
          date: { year: 1572 },
          description:
            "En pleines guerres de Religion, des milliers de protestants sont massacrés à Paris par des catholiques. La tuerie gagne ensuite d’autres villes du royaume.",
        },
        {
          id: "edict-of-nantes",
          name: "Édit de Nantes",
          date: { year: 1598 },
          description:
            "Henri IV accorde aux protestants la liberté de culte, sous conditions. L’édit met fin aux guerres de Religion qui déchiraient la France.",
        },
        {
          id: "court-moves-to-versailles",
          name: "Louis XIV installe la cour à Versailles",
          date: { year: 1682 },
          description:
            "Louis XIV fait de Versailles, ancien pavillon de chasse de son père, le siège du pouvoir. Il y garde la noblesse près de lui pour mieux la contrôler.",
        },
        {
          id: "death-of-louis-xiv",
          name: "Mort de Louis XIV",
          date: { year: 1715 },
          description:
            "Le Roi-Soleil meurt après 72 ans de règne, le plus long de l’histoire de France. Son arrière-petit-fils, Louis XV, lui succède à cinq ans.",
        },
        {
          id: "us-declaration-of-independence",
          name: "Déclaration d’indépendance des États-Unis",
          date: { year: 1776 },
          description:
            "Les treize colonies britanniques d’Amérique proclament leur indépendance. Rédigée par Thomas Jefferson, la Déclaration affirme que tous les hommes sont créés égaux.",
        },
      ],
    },
    {
      id: "revolutions",
      title: "Révolutions et XIXe siècle",
      prerequisites: ["early-modern"],
      events: [
        {
          id: "storming-of-the-bastille",
          name: "Prise de la Bastille",
          date: { year: 1789 },
          description:
            "Le peuple de Paris prend d’assaut la Bastille, prison et symbole du pouvoir royal. Ce 14 Juillet est devenu la fête nationale française.",
        },
        {
          id: "execution-of-louis-xvi",
          name: "Exécution de Louis XVI",
          date: { year: 1793 },
          description:
            "Jugé coupable de trahison par la Convention, l’ancien roi Louis XVI est guillotiné à Paris. La France est désormais une république.",
        },
        {
          id: "coronation-of-napoleon",
          name: "Sacre de Napoléon Ier",
          date: { year: 1804 },
          description:
            "À Notre-Dame de Paris, Napoléon Bonaparte se couronne lui-même empereur des Français, devant le pape. David a peint la scène dans un immense tableau.",
        },
        {
          id: "battle-of-waterloo",
          name: "Bataille de Waterloo",
          date: { year: 1815 },
          description:
            "En Belgique, les Britanniques et les Prussiens battent Napoléon. Exilé sur l’île de Sainte-Hélène, il ne reviendra plus au pouvoir.",
        },
        {
          id: "abolition-of-slavery-in-france",
          name: "Abolition définitive de l’esclavage en France",
          date: { year: 1848 },
          description:
            "Poussée par Victor Schœlcher, la Deuxième République abolit l’esclavage dans les colonies françaises, cette fois pour de bon.",
        },
        {
          id: "start-of-the-american-civil-war",
          name: "Début de la guerre de Sécession",
          date: { year: 1861 },
          description:
            "Les États du Sud, qui veulent garder l’esclavage, font sécession. La guerre qui suit les oppose au Nord d’Abraham Lincoln, qui l’emporte.",
        },
        {
          id: "paris-commune",
          name: "Commune de Paris",
          date: { year: 1871 },
          description:
            "Après la défaite contre la Prusse, le peuple de Paris se soulève et gouverne la ville. Le gouvernement installé à Versailles écrase la Commune en une semaine sanglante.",
        },
        {
          id: "inauguration-of-the-eiffel-tower",
          name: "Inauguration de la tour Eiffel",
          date: { year: 1889 },
          description:
            "Gustave Eiffel bâtit pour l’Exposition universelle une tour de fer, la plus haute du monde à l’époque. Critiquée au début, elle devient le symbole de Paris.",
        },
      ],
    },
    {
      id: "world-wars",
      title: "De 1900 à 1945",
      prerequisites: ["revolutions"],
      events: [
        {
          id: "separation-of-church-and-state",
          name: "Loi de séparation des Églises et de l’État",
          date: { year: 1905 },
          description:
            "La République ne reconnaît plus et ne finance plus aucun culte, tout en garantissant la liberté de croire. C’est un pilier de la laïcité française.",
        },
        {
          id: "sinking-of-the-titanic",
          name: "Naufrage du Titanic",
          date: { year: 1912 },
          description:
            "Lors de son premier voyage, le paquebot réputé insubmersible heurte un iceberg dans l’Atlantique Nord. Plus de 1 500 personnes périssent.",
        },
        {
          id: "start-of-world-war-i",
          name: "Début de la Première Guerre mondiale",
          date: { year: 1914 },
          description:
            "L’assassinat de l’archiduc François-Ferdinand à Sarajevo entraîne l’Europe dans la guerre par le jeu des alliances. Près de dix millions de soldats y mourront.",
        },
        {
          id: "october-revolution",
          name: "Révolution d’Octobre en Russie",
          date: { year: 1917 },
          description:
            "Les bolcheviks de Lénine prennent le pouvoir à Petrograd. Ils fondent le premier État communiste, qui deviendra l’URSS.",
        },
        {
          id: "armistice-of-world-war-i",
          name: "Armistice de la Première Guerre mondiale",
          date: { year: 1918 },
          description:
            "L’Allemagne signe l’armistice dans un wagon, en forêt de Compiègne. Les combats cessent le 11 novembre, aujourd’hui jour férié en France.",
        },
        {
          id: "wall-street-crash",
          name: "Krach boursier de Wall Street",
          date: { year: 1929 },
          description:
            "La Bourse de New York s’effondre en quelques jours. Le krach déclenche la Grande Dépression, une crise économique qui gagne le monde entier.",
        },
        {
          id: "start-of-world-war-ii",
          name: "Début de la Seconde Guerre mondiale",
          date: { year: 1939 },
          description:
            "L’Allemagne d’Hitler envahit la Pologne. La France et le Royaume-Uni lui déclarent la guerre, qui deviendra la plus meurtrière de l’histoire.",
        },
        {
          id: "normandy-landings",
          name: "Débarquement en Normandie",
          date: { year: 1944 },
          description:
            "Le Jour J, les Alliés débarquent sur les plages normandes. Cette immense opération ouvre un nouveau front et mène à la libération de la France.",
        },
        {
          id: "end-of-world-war-ii-in-europe",
          name: "Capitulation de l’Allemagne nazie",
          date: { year: 1945 },
          description:
            "Quelques jours après le suicide d’Hitler, l’Allemagne capitule sans condition. Le 8 mai marque la fin de la guerre en Europe.",
        },
      ],
    },
    {
      id: "since-1945",
      title: "Depuis 1945",
      prerequisites: ["world-wars"],
      events: [
        {
          id: "independence-of-india",
          name: "Indépendance de l’Inde",
          date: { year: 1947 },
          description:
            "Après des années de lutte non violente menée par Gandhi, l’Inde obtient son indépendance du Royaume-Uni, qui la partage avec le Pakistan.",
        },
        {
          id: "treaty-of-rome",
          name: "Traité de Rome fondant la CEE",
          date: { year: 1957 },
          description:
            "Six pays, dont la France et l’Allemagne de l’Ouest, créent la Communauté économique européenne. C’est l’ancêtre de l’Union européenne.",
        },
        {
          id: "first-human-in-space",
          name: "Youri Gagarine, premier homme dans l’espace",
          date: { year: 1961 },
          description:
            "À bord de Vostok 1, le Soviétique Youri Gagarine fait le tour de la Terre en 108 minutes. C’est une victoire de l’URSS dans la course à l’espace.",
        },
        {
          id: "independence-of-algeria",
          name: "Indépendance de l’Algérie",
          date: { year: 1962 },
          description:
            "Après huit ans de guerre, les accords d’Évian mènent l’Algérie à l’indépendance. Elle était française depuis plus de cent trente ans.",
        },
        {
          id: "first-steps-on-the-moon",
          name: "Premiers pas de l’homme sur la Lune",
          date: { year: 1969 },
          description:
            "Lors de la mission Apollo 11, Neil Armstrong est le premier homme à marcher sur la Lune : « un petit pas pour l’homme, un bond de géant pour l’humanité ».",
        },
        {
          id: "fall-of-the-berlin-wall",
          name: "Chute du mur de Berlin",
          date: { year: 1989 },
          description:
            "Le mur qui coupait Berlin en deux depuis près de trente ans s’ouvre sous la pression des Allemands de l’Est. Il annonce la fin de la guerre froide en Europe.",
        },
        {
          id: "dissolution-of-the-soviet-union",
          name: "Dissolution de l’URSS",
          date: { year: 1991 },
          description:
            "L’Union soviétique éclate en quinze États indépendants, dont la Russie. La guerre froide entre l’Est et l’Ouest prend fin.",
        },
        {
          id: "mandela-elected-president",
          name: "Nelson Mandela élu président de l’Afrique du Sud",
          date: { year: 1994 },
          description:
            "Après 27 ans de prison, Nelson Mandela devient le premier président noir du pays, aux premières élections ouvertes à tous. L’apartheid a pris fin.",
        },
        {
          id: "euro-notes-and-coins",
          name: "Mise en circulation des pièces et billets en euros",
          date: { year: 2002 },
          description:
            "Les pièces et billets en euros remplacent le franc et les monnaies de onze autres pays. Les habitants de douze pays ont désormais la même monnaie en poche.",
        },
      ],
    },
  ],
};
