import type { HistoryCourse } from "../../history.ts";

/** The Époque contemporaine Course: its Lessons, each in date order. Drafted for human review. */
export const contemporary: HistoryCourse = {
  id: "contemporary",
  title: "Époque contemporaine",
  icon: "factory",
  lessons: [
    {
      id: "revolutions",
      title: "Révolutions et XIXe siècle",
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
