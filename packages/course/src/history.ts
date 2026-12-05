/**
 * The History Course as static, type-checked data: historical events and
 * their dates, in Lessons by period. Lessons, and events within them, are in
 * date order.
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
}

export interface HistoryLesson {
  readonly id: string;
  /** French title of the period. */
  readonly title: string;
  /**
   * The Lesson IDs of its Prerequisites: Lessons of the same Course that must
   * be Completed before it opens. None, or left out, means open from the start.
   */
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
        },
        { id: "code-of-hammurabi", name: "Code de Hammurabi", date: { century: -18 } },
        {
          id: "first-olympic-games",
          name: "Premiers Jeux olympiques antiques",
          date: { year: -776 },
        },
        { id: "founding-of-rome", name: "Fondation légendaire de Rome", date: { year: -753 } },
        { id: "battle-of-marathon", name: "Bataille de Marathon", date: { year: -490 } },
        {
          id: "death-of-alexander-the-great",
          name: "Mort d’Alexandre le Grand",
          date: { year: -323 },
        },
        { id: "battle-of-alesia", name: "Bataille d’Alésia", date: { year: -52 } },
        {
          id: "assassination-of-julius-caesar",
          name: "Assassinat de Jules César",
          date: { year: -44 },
        },
        {
          id: "eruption-of-vesuvius",
          name: "Éruption du Vésuve qui ensevelit Pompéi",
          date: { year: 79 },
        },
        { id: "edict-of-milan", name: "Édit de Milan", date: { year: 313 } },
        {
          id: "fall-of-the-western-roman-empire",
          name: "Chute de l’Empire romain d’Occident",
          date: { year: 476 },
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
        },
        {
          id: "coronation-of-charlemagne",
          name: "Couronnement de Charlemagne empereur",
          date: { year: 800 },
        },
        { id: "treaty-of-verdun", name: "Traité de Verdun", date: { year: 843 } },
        {
          id: "election-of-hugh-capet",
          name: "Hugues Capet devient roi des Francs",
          date: { year: 987 },
        },
        { id: "battle-of-hastings", name: "Bataille d’Hastings", date: { year: 1066 } },
        {
          id: "call-for-the-first-crusade",
          name: "Appel à la première croisade à Clermont",
          date: { year: 1095 },
        },
        {
          id: "magna-carta",
          name: "Grande Charte (Magna Carta) en Angleterre",
          date: { year: 1215 },
        },
        {
          id: "start-of-the-hundred-years-war",
          name: "Début de la guerre de Cent Ans",
          date: { year: 1337 },
        },
        {
          id: "black-death-reaches-europe",
          name: "Arrivée de la peste noire en Europe",
          date: { year: 1347 },
        },
        {
          id: "siege-of-orleans-lifted",
          name: "Jeanne d’Arc délivre Orléans",
          date: { year: 1429 },
        },
        {
          id: "fall-of-constantinople",
          name: "Prise de Constantinople par les Ottomans",
          date: { year: 1453 },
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
        },
        {
          id: "columbus-reaches-the-americas",
          name: "Christophe Colomb atteint l’Amérique",
          date: { year: 1492 },
        },
        { id: "battle-of-marignano", name: "Bataille de Marignan", date: { year: 1515 } },
        {
          id: "ninety-five-theses",
          name: "Luther publie ses 95 thèses",
          date: { year: 1517 },
        },
        {
          id: "st-bartholomews-day-massacre",
          name: "Massacre de la Saint-Barthélemy",
          date: { year: 1572 },
        },
        { id: "edict-of-nantes", name: "Édit de Nantes", date: { year: 1598 } },
        {
          id: "court-moves-to-versailles",
          name: "Louis XIV installe la cour à Versailles",
          date: { year: 1682 },
        },
        { id: "death-of-louis-xiv", name: "Mort de Louis XIV", date: { year: 1715 } },
        {
          id: "us-declaration-of-independence",
          name: "Déclaration d’indépendance des États-Unis",
          date: { year: 1776 },
        },
      ],
    },
    {
      id: "revolutions",
      title: "Révolutions et XIXe siècle",
      prerequisites: ["early-modern"],
      events: [
        { id: "storming-of-the-bastille", name: "Prise de la Bastille", date: { year: 1789 } },
        { id: "execution-of-louis-xvi", name: "Exécution de Louis XVI", date: { year: 1793 } },
        {
          id: "coronation-of-napoleon",
          name: "Sacre de Napoléon Ier",
          date: { year: 1804 },
        },
        { id: "battle-of-waterloo", name: "Bataille de Waterloo", date: { year: 1815 } },
        {
          id: "abolition-of-slavery-in-france",
          name: "Abolition définitive de l’esclavage en France",
          date: { year: 1848 },
        },
        {
          id: "start-of-the-american-civil-war",
          name: "Début de la guerre de Sécession",
          date: { year: 1861 },
        },
        { id: "paris-commune", name: "Commune de Paris", date: { year: 1871 } },
        {
          id: "inauguration-of-the-eiffel-tower",
          name: "Inauguration de la tour Eiffel",
          date: { year: 1889 },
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
        },
        { id: "sinking-of-the-titanic", name: "Naufrage du Titanic", date: { year: 1912 } },
        {
          id: "start-of-world-war-i",
          name: "Début de la Première Guerre mondiale",
          date: { year: 1914 },
        },
        {
          id: "october-revolution",
          name: "Révolution d’Octobre en Russie",
          date: { year: 1917 },
        },
        {
          id: "armistice-of-world-war-i",
          name: "Armistice de la Première Guerre mondiale",
          date: { year: 1918 },
        },
        {
          id: "wall-street-crash",
          name: "Krach boursier de Wall Street",
          date: { year: 1929 },
        },
        {
          id: "start-of-world-war-ii",
          name: "Début de la Seconde Guerre mondiale",
          date: { year: 1939 },
        },
        { id: "normandy-landings", name: "Débarquement en Normandie", date: { year: 1944 } },
        {
          id: "end-of-world-war-ii-in-europe",
          name: "Capitulation de l’Allemagne nazie",
          date: { year: 1945 },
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
        },
        {
          id: "treaty-of-rome",
          name: "Traité de Rome fondant la CEE",
          date: { year: 1957 },
        },
        {
          id: "first-human-in-space",
          name: "Youri Gagarine, premier homme dans l’espace",
          date: { year: 1961 },
        },
        {
          id: "independence-of-algeria",
          name: "Indépendance de l’Algérie",
          date: { year: 1962 },
        },
        {
          id: "first-steps-on-the-moon",
          name: "Premiers pas de l’homme sur la Lune",
          date: { year: 1969 },
        },
        { id: "fall-of-the-berlin-wall", name: "Chute du mur de Berlin", date: { year: 1989 } },
        {
          id: "dissolution-of-the-soviet-union",
          name: "Dissolution de l’URSS",
          date: { year: 1991 },
        },
        {
          id: "mandela-elected-president",
          name: "Nelson Mandela élu président de l’Afrique du Sud",
          date: { year: 1994 },
        },
        {
          id: "euro-notes-and-coins",
          name: "Mise en circulation des pièces et billets en euros",
          date: { year: 2002 },
        },
      ],
    },
  ],
};
