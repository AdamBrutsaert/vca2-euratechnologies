/**
 * The Savants et découvertes Course as static, type-checked data: one
 * discovery per Concept, with the scientist who made it and its year, in
 * themed Lessons in date order. Each scientist makes one discovery only, so
 * naming them is never ambiguous. Each has a Description. Drafted for human
 * review.
 */

export interface Discovery {
  /** Stable, unique in the Course, such as `"gravitation"`. */
  readonly id: string;
  /** French, as the Learner reads it, without the scientist's name. */
  readonly name: string;
  /** As the Learner reads it, such as "Isaac Newton". */
  readonly scientist: string;
  /** Other names for the scientist the Learner may type, such as "Newton". */
  readonly scientistAlternativeNames: ReadonlyArray<string>;
  /** Negative is before Christ; there is no year 0. */
  readonly year: number;
  /** Whether the year is only roughly known. */
  readonly circa?: boolean;
  /** French, one or two sentences of about 200 characters at most, without the year. */
  readonly description: string;
}

export interface ScientistsLesson {
  readonly id: string;
  readonly title: string;
  /** As `Lesson.prerequisites` in `index.ts`. */
  readonly prerequisites?: ReadonlyArray<string>;
  /** In the order their Concepts are introduced: date order. */
  readonly discoveries: ReadonlyArray<Discovery>;
}

export interface Scientists {
  /** In Course order. */
  readonly lessons: ReadonlyArray<ScientistsLesson>;
}

/** A discovery's year as the Learner reads it, such as "1687", "vers 250 av. J.-C.". */
export const discoveryYearLabel = ({ year, circa }: Discovery): string =>
  `${circa === true ? "vers " : ""}${year < 0 ? `${-year} av. J.-C.` : year}`;

export const scientists: Scientists = {
  lessons: [
    {
      id: "greeks-to-renaissance",
      title: "Des Grecs à la Renaissance",
      discoveries: [
        {
          id: "buoyancy",
          name: "La poussée qui fait flotter les objets dans l’eau",
          scientist: "Archimède",
          scientistAlternativeNames: [],
          year: -250,
          circa: true,
          description:
            "Un corps plongé dans un liquide est poussé vers le haut par une force égale au poids du liquide déplacé. Il aurait crié « Eurêka ! » dans son bain.",
        },
        {
          id: "earth-circumference",
          name: "La mesure de la circonférence de la Terre",
          scientist: "Ératosthène",
          scientistAlternativeNames: [],
          year: -240,
          circa: true,
          description:
            "En comparant l’ombre du Soleil à Syène et à Alexandrie le même jour, il trouva une valeur proche des 40 000 km réels.",
        },
        {
          id: "heliocentrism",
          name: "La Terre tourne autour du Soleil",
          scientist: "Nicolas Copernic",
          scientistAlternativeNames: ["Copernic"],
          year: 1543,
          description:
            "Contre l’idée d’une Terre immobile au centre du monde, il place le Soleil au centre. Son livre paraît l’année de sa mort.",
        },
        {
          id: "planetary-orbits",
          name: "Les orbites des planètes sont des ellipses",
          scientist: "Johannes Kepler",
          scientistAlternativeNames: ["Kepler"],
          year: 1609,
          description:
            "En étudiant la course de Mars, il comprend que les planètes ne tournent pas en cercles parfaits mais en ovales, plus vite près du Soleil.",
        },
        {
          id: "jupiter-moons",
          name: "Les lunes de Jupiter, vues à la lunette",
          scientist: "Galilée",
          scientistAlternativeNames: ["Galileo Galilei", "Galileo"],
          year: 1610,
          description:
            "Il pointe l’une des premières lunettes vers le ciel et voit quatre lunes tourner autour de Jupiter : tout ne tourne donc pas autour de la Terre.",
        },
        {
          id: "blood-circulation",
          name: "La circulation du sang",
          scientist: "William Harvey",
          scientistAlternativeNames: ["Harvey"],
          year: 1628,
          description:
            "Ce médecin anglais montre que le cœur pompe le sang, qui part par les artères et revient par les veines, en circuit fermé.",
        },
        {
          id: "cells",
          name: "Les cellules, vues au microscope",
          scientist: "Robert Hooke",
          scientistAlternativeNames: ["Hooke"],
          year: 1665,
          description:
            "En observant une fine tranche de liège, il voit de petites cases qu’il appelle « cellules », comme les chambres des moines.",
        },
      ],
    },
    {
      id: "laws-of-physics",
      title: "Les lois de la physique",
      prerequisites: ["greeks-to-renaissance"],
      discoveries: [
        {
          id: "gravitation",
          name: "La gravitation universelle",
          scientist: "Isaac Newton",
          scientistAlternativeNames: ["Newton"],
          year: 1687,
          description:
            "La même force fait tomber une pomme et garde la Lune autour de la Terre. On raconte qu’une pomme tombée d’un arbre lui en aurait donné l’idée.",
        },
        {
          id: "lightning-rod",
          name: "Le paratonnerre",
          scientist: "Benjamin Franklin",
          scientistAlternativeNames: ["Franklin"],
          year: 1752,
          description:
            "Avec un cerf-volant lancé dans l’orage, il montre que la foudre est de l’électricité. Une tige de métal sur les toits la guide vers le sol.",
        },
        {
          id: "electric-battery",
          name: "La pile électrique",
          scientist: "Alessandro Volta",
          scientistAlternativeNames: ["Volta"],
          year: 1800,
          description:
            "Il empile des disques de zinc et de cuivre séparés de carton mouillé : le premier courant électrique continu. Le volt porte son nom.",
        },
        {
          id: "electromagnetic-induction",
          name: "L’induction électromagnétique",
          scientist: "Michael Faraday",
          scientistAlternativeNames: ["Faraday"],
          year: 1831,
          description:
            "Un aimant qui bouge près d’un fil y fait naître un courant. C’est ainsi que les centrales et les dynamos de vélo produisent l’électricité.",
        },
        {
          id: "light-bulb",
          name: "L’ampoule électrique durable",
          scientist: "Thomas Edison",
          scientistAlternativeNames: ["Edison"],
          year: 1879,
          description:
            "D’autres avaient fait briller un filament, mais le sien, en carbone, tient des heures. Il bâtit ensuite tout un réseau pour éclairer les villes.",
        },
        {
          id: "radio-waves",
          name: "Les ondes radio",
          scientist: "Heinrich Hertz",
          scientistAlternativeNames: ["Hertz"],
          year: 1887,
          description:
            "Il produit et détecte des ondes électromagnétiques invisibles, ouvrant la voie à la radio. L’unité de fréquence, le hertz, porte son nom.",
        },
        {
          id: "special-relativity",
          name: "La relativité restreinte (E = mc²)",
          scientist: "Albert Einstein",
          scientistAlternativeNames: ["Einstein"],
          year: 1905,
          description:
            "Le temps passe moins vite pour ce qui va très vite, et la masse est une forme d’énergie. Il n’a alors que 26 ans et travaille dans un bureau des brevets.",
        },
      ],
    },
    {
      id: "chemistry-and-life",
      title: "La chimie et le vivant",
      prerequisites: ["greeks-to-renaissance"],
      discoveries: [
        {
          id: "conservation-of-mass",
          name: "La conservation de la masse",
          scientist: "Antoine Lavoisier",
          scientistAlternativeNames: ["Lavoisier"],
          year: 1789,
          description:
            "« Rien ne se perd, rien ne se crée, tout se transforme » : au cours d’une réaction chimique, la masse totale reste la même.",
        },
        {
          id: "smallpox-vaccine",
          name: "Le premier vaccin, contre la variole",
          scientist: "Edward Jenner",
          scientistAlternativeNames: ["Jenner"],
          year: 1796,
          description:
            "Il remarque que les fermières qui ont attrapé la variole de la vache, bénigne, ne prennent pas la variole humaine. Le mot vaccin vient de vache.",
        },
        {
          id: "natural-selection",
          name: "L’évolution des espèces par la sélection naturelle",
          scientist: "Charles Darwin",
          scientistAlternativeNames: ["Darwin"],
          year: 1859,
          description:
            "Les êtres vivants les mieux adaptés survivent et transmettent leurs traits. Son voyage aux îles Galápagos l’a mis sur la piste.",
        },
        {
          id: "heredity",
          name: "Les lois de l’hérédité",
          scientist: "Gregor Mendel",
          scientistAlternativeNames: ["Mendel"],
          year: 1865,
          description:
            "Ce moine croise des milliers de plants de petits pois et découvre comment les traits se transmettent. Son travail reste ignoré pendant 35 ans.",
        },
        {
          id: "periodic-table",
          name: "Le tableau périodique des éléments",
          scientist: "Dmitri Mendeleïev",
          scientistAlternativeNames: ["Mendeleïev"],
          year: 1869,
          description:
            "Il range les éléments chimiques par masse et par propriétés, en laissant des cases vides pour ceux qu’on n’a pas encore découverts.",
        },
        {
          id: "rabies-vaccine",
          name: "Le vaccin contre la rage",
          scientist: "Louis Pasteur",
          scientistAlternativeNames: ["Pasteur"],
          year: 1885,
          description:
            "Il sauve le petit Joseph Meister, mordu par un chien enragé. Il a aussi montré que les microbes causent les maladies.",
        },
        {
          id: "penicillin",
          name: "La pénicilline, premier antibiotique",
          scientist: "Alexander Fleming",
          scientistAlternativeNames: ["Fleming"],
          year: 1928,
          description:
            "De retour de vacances, il voit qu’une moisissure a tué les bactéries d’une de ses boîtes de culture. Les antibiotiques ont depuis sauvé des millions de vies.",
        },
      ],
    },
    {
      id: "twentieth-century",
      title: "Atomes, continents et Univers",
      prerequisites: ["laws-of-physics", "chemistry-and-life"],
      discoveries: [
        {
          id: "radioactivity",
          name: "La radioactivité",
          scientist: "Henri Becquerel",
          scientistAlternativeNames: ["Becquerel"],
          year: 1896,
          description:
            "Des sels d’uranium rangés dans un tiroir voilent une plaque photographique sans lumière : ils émettent un rayonnement invisible.",
        },
        {
          id: "radium",
          name: "Le polonium et le radium",
          scientist: "Marie Curie",
          scientistAlternativeNames: ["Curie", "Marie et Pierre Curie"],
          year: 1898,
          description:
            "Avec Pierre, elle isole deux nouveaux éléments, très radioactifs. Elle sera la première personne à recevoir deux prix Nobel.",
        },
        {
          id: "atomic-nucleus",
          name: "Le noyau de l’atome",
          scientist: "Ernest Rutherford",
          scientistAlternativeNames: ["Rutherford"],
          year: 1911,
          description:
            "En bombardant une fine feuille d’or, il découvre que l’atome est presque vide, avec toute sa masse dans un minuscule noyau.",
        },
        {
          id: "continental-drift",
          name: "La dérive des continents",
          scientist: "Alfred Wegener",
          scientistAlternativeNames: ["Wegener"],
          year: 1912,
          description:
            "Les côtes de l’Afrique et de l’Amérique du Sud s’emboîtent comme un puzzle : les continents ont bougé. On s’est moqué de lui pendant des décennies.",
        },
        {
          id: "expanding-universe",
          name: "L’expansion de l’Univers",
          scientist: "Edwin Hubble",
          scientistAlternativeNames: ["Hubble"],
          year: 1929,
          description:
            "Les galaxies s’éloignent de nous, d’autant plus vite qu’elles sont loin. Un célèbre télescope spatial porte aujourd’hui son nom.",
        },
        {
          id: "nuclear-fission",
          name: "La fission nucléaire",
          scientist: "Otto Hahn et Lise Meitner",
          scientistAlternativeNames: [
            "Hahn et Meitner",
            "Otto Hahn",
            "Lise Meitner",
            "Hahn",
            "Meitner",
          ],
          year: 1938,
          description:
            "Bombardé de neutrons, un noyau d’uranium se brise en deux et libère une énergie énorme. C’est le principe des centrales nucléaires.",
        },
        {
          id: "dna-double-helix",
          name: "La structure en double hélice de l’ADN",
          scientist: "James Watson et Francis Crick",
          scientistAlternativeNames: ["Watson et Crick", "Watson", "Crick"],
          year: 1953,
          description:
            "La molécule qui porte l’hérédité est une échelle tordue en spirale. Les clichés aux rayons X de Rosalind Franklin ont été décisifs.",
        },
      ],
    },
  ],
};
