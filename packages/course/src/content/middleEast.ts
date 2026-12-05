import type { Lesson } from "../index.ts";
import { capital, country } from "./country.ts";

/**
 * The Middle East's Lessons, in Course order: UN M49 Western Asia, so Turkey,
 * Cyprus and the Caucasus too.
 * Jerusalem's status is disputed: Israel's capital is given as Jérusalem and
 * Palestine's as Jérusalem-Est, with Ramallah, its seat of government.
 * Each country describes its flag, capital and location. Descriptions
 * drafted for human review.
 */
export const middleEast: ReadonlyArray<Lesson> = [
  {
    id: "arabian-peninsula",
    title: "Péninsule arabique",
    countries: [
      country("SA", "Arabie saoudite", [capital("Riyad", "Riyadh")], {
        descriptions: {
          flag: "Fond vert, couleur de l’islam, portant la profession de foi musulmane au-dessus d’un sabre. Comme il porte un texte sacré, il n’est jamais mis en berne.",
          capital:
            "Son nom signifie « les jardins » : ancienne oasis du désert du Nejd, elle est devenue une métropole de plus de 7 millions d’habitants hérissée de gratte-ciel.",
          location:
            "Occupe l’essentiel de la péninsule arabique, entre la mer Rouge et le golfe Persique ; on y trouve La Mecque et Médine, les villes saintes de l’islam.",
        },
      }),
      country("AE", "Émirats arabes unis", [capital("Abou Dabi", "Abou Dhabi", "Abu Dhabi")], {
        alternativeNames: ["EAU", "Émirats"],
        descriptions: {
          flag: "Rouge, vert, blanc et noir : les couleurs panarabes, issues du drapeau de la Grande révolte arabe de 1916. Ici, une bande rouge verticale côté mât.",
          capital:
            "Bâtie sur une île du golfe Persique, elle abrite la grande mosquée Cheikh Zayed et une antenne du musée du Louvre, ouverte en 2017.",
          location:
            "Fédération de sept monarchies à la pointe est de la péninsule arabique, au bord du golfe Persique, entre l’Arabie saoudite et Oman.",
        },
      }),
      country("QA", "Qatar", "Doha", {
        descriptions: {
          flag: "Blanc et bordeaux séparés par une ligne dentelée à neuf pointes, pour le 9e émirat lié aux Britanniques par le traité de 1916. Le rouge d’origine a foncé au soleil.",
          capital:
            "Port du golfe Persique où vit l’essentiel de la population du pays, elle abrite le musée d’Art islamique et a accueilli la Coupe du monde de football 2022.",
          location:
            "Petite péninsule avancée dans le golfe Persique, face à Bahreïn ; sa seule frontière terrestre la relie à l’Arabie saoudite.",
        },
      }),
      country("KW", "Koweït", [capital("Koweït", "Koweït City", "Kuwait City")], {
        alternativeNames: ["Kuwait"],
        descriptions: {
          flag: "Bandes verte, blanche et rouge, avec un trapèze noir côté mât : les couleurs panarabes, héritées du drapeau de la Grande révolte arabe de 1916.",
          capital:
            "Elle porte le même nom que son pays. Ses célèbres tours ornées de sphères bleues, inaugurées en 1979, dominent la baie, au fond du golfe Persique.",
          location:
            "Petit pays au fond du golfe Persique, entre l’Irak au nord et l’Arabie saoudite au sud ; envahi par l’Irak en 1990, il fut libéré pendant la guerre du Golfe.",
        },
      }),
      country("OM", "Oman", [capital("Mascate", "Muscat")], {
        descriptions: {
          flag: "Blanc pour la paix, rouge pour les luttes contre les envahisseurs, vert pour la fertilité ; en haut, l’emblème : deux sabres croisés et un poignard, le khanjar.",
          capital:
            "Port blotti entre montagnes arides et mer, longtemps convoité par les Portugais, qui y ont laissé les forts jumeaux de Jalali et Mirani.",
          location:
            "Occupe la pointe sud-est de la péninsule arabique, face à l’océan Indien ; son enclave de Musandam garde le détroit d’Ormuz.",
        },
      }),
      country("BH", "Bahreïn", "Manama", {
        alternativeNames: ["Bahrain"],
        descriptions: {
          flag: "Blanc et rouge séparés par une ligne dentelée à cinq pointes, une pour chacun des cinq piliers de l’islam.",
          capital:
            "Centre financier du Golfe bâti sur une île, elle est reliée à l’Arabie saoudite par une chaussée de 25 km, le pont du Roi-Fahd.",
          location:
            "Archipel du golfe Persique, entre la côte saoudienne et la péninsule du Qatar ; c’est le plus petit pays du Moyen-Orient.",
        },
      }),
      country("YE", "Yémen", [capital("Sanaa", "Sana’a", "Sana'a")], {
        descriptions: {
          flag: "Rouge, blanc et noir : trois des couleurs panarabes, issues de la Grande révolte arabe de 1916. Ce tricolore sans emblème est né de l’union du Nord et du Sud en 1990.",
          capital:
            "Perchée à plus de 2 200 m d’altitude, sa vieille ville aux maisons-tours de brique ornées de motifs blancs est inscrite au patrimoine mondial de l’Unesco.",
          location:
            "À la pointe sud-ouest de la péninsule arabique, il borde le détroit de Bab el-Mandeb, entre la mer Rouge et le golfe d’Aden, face à la Corne de l’Afrique.",
        },
      }),
    ],
  },
  {
    id: "near-east",
    title: "Proche-Orient",
    prerequisites: ["arabian-peninsula"],
    countries: [
      country("TR", "Turquie", "Ankara", {
        alternativeNames: ["Türkiye"],
        descriptions: {
          flag: "Croissant et étoile blancs sur fond rouge, symboles hérités de l’Empire ottoman ; une légende y voit le reflet de la lune dans une mare de sang après une bataille.",
          capital:
            "Choisie par Atatürk en 1923 à la place d’Istanbul, elle abrite son mausolée. Son nom antique, Angora, a été donné à une race de chats et de chèvres.",
          location:
            "À cheval sur l’Europe et l’Asie de part et d’autre du Bosphore, entre la mer Noire au nord et la Méditerranée au sud.",
        },
      }),
      country("IL", "Israël", [capital("Jérusalem")], {
        descriptions: {
          flag: "Une étoile de David bleue entre deux bandes bleues, sur fond blanc : le dessin s’inspire du châle de prière juif, le talit.",
          capital:
            "Ville sainte du judaïsme, du christianisme et de l’islam : le mur des Lamentations, le Saint-Sépulcre et le dôme du Rocher se trouvent dans sa vieille ville.",
          location:
            "Étroite bande au bord de la Méditerranée orientale, entre le Liban au nord, l’Égypte au sud-ouest et la Jordanie à l’est ; elle touche la mer Morte.",
        },
      }),
      country("PS", "Palestine", [capital("Jérusalem-Est"), capital("Ramallah")], {
        alternativeNames: ["État de Palestine", "Territoires palestiniens"],
        descriptions: {
          flag: "Presque le drapeau de la Grande révolte arabe de 1916 : bandes noire, blanche et verte, triangle rouge, les couleurs panarabes. Sans l’étoile blanche du voisin jordanien.",
          capital:
            "Partie orientale de la ville sainte, avec sa vieille ville et l’esplanade des Mosquées ; revendiquée comme capitale, elle est contrôlée par Israël depuis 1967.",
          location:
            "Deux territoires séparés par Israël : la Cisjordanie, à l’ouest du Jourdain, et la bande de Gaza, au bord de la Méditerranée, près de l’Égypte.",
        },
      }),
      country("LB", "Liban", [capital("Beyrouth", "Beirut")], {
        descriptions: {
          flag: "Un cèdre vert entre deux bandes rouges, sur fond blanc : le cèdre, arbre biblique des montagnes du pays, symbolise l’éternité et la tolérance.",
          capital:
            "Port méditerranéen jadis surnommé « le Paris du Moyen-Orient », ravagé par la guerre civile (1975-1990) puis par l’explosion de son port en 2020.",
          location:
            "Étroit pays de montagnes au bord de la Méditerranée orientale, entre la Syrie au nord et à l’est et Israël au sud.",
        },
      }),
      country("JO", "Jordanie", "Amman", {
        descriptions: {
          flag: "Bandes noire, blanche et verte et triangle rouge : les couleurs panarabes de la Grande révolte arabe de 1916. Son étoile blanche le distingue du drapeau palestinien.",
          capital:
            "Antique Philadelphie des Romains, bâtie à l’origine sur sept collines ; son théâtre romain de 6 000 places est toujours au cœur de la ville.",
          location:
            "Presque enclavé, il n’a qu’un petit accès à la mer Rouge, à Aqaba ; il borde la mer Morte et abrite Pétra, entre Israël, la Syrie, l’Irak et l’Arabie saoudite.",
        },
      }),
      country("SY", "Syrie", [capital("Damas", "Damascus")], {
        descriptions: {
          flag: "Vert, blanc et noir avec trois étoiles rouges : le drapeau de l’indépendance, repris après la chute du régime en 2024. Ses couleurs panarabes viennent de la révolte de 1916.",
          capital:
            "Souvent citée parmi les plus anciennes villes habitées sans interruption ; sa Grande Mosquée des Omeyyades date du VIIIe siècle.",
          location:
            "Sur la Méditerranée orientale, entre la Turquie au nord, l’Irak à l’est, la Jordanie au sud et le Liban à l’ouest ; l’Euphrate la traverse.",
        },
      }),
      country("IQ", "Irak", [capital("Bagdad", "Baghdad")], {
        alternativeNames: ["Iraq"],
        descriptions: {
          flag: "Rouge, blanc et noir, les couleurs panarabes héritées de la Grande révolte arabe de 1916, avec « Allahu akbar » écrit en vert sur la bande blanche.",
          capital:
            "Fondée en 762 par le calife abbasside al-Mansour, la « ville ronde » des Mille et Une Nuits fut le grand centre du savoir de l’âge d’or islamique.",
          location:
            "L’ancienne Mésopotamie, la terre entre le Tigre et l’Euphrate, avec un petit accès au golfe Persique, entre l’Iran à l’est et la Syrie à l’ouest.",
        },
      }),
      country("IR", "Iran", [capital("Téhéran", "Tehran")], {
        descriptions: {
          flag: "Vert, blanc et rouge, avec l’emblème de la République islamique au centre et « Allahu akbar » écrit 22 fois sur les bords, pour la date de la révolution de 1979.",
          capital:
            "Mégapole au pied des monts Elbourz, que domine au loin le volcan Damavand ; sa tour Azadi, bâtie en 1971, en est le symbole.",
          location:
            "Entre la mer Caspienne au nord et le Golfe au sud, voisin de l’Irak et de la Turquie à l’ouest, de l’Afghanistan et du Pakistan à l’est.",
        },
      }),
      country("CY", "Chypre", [capital("Nicosie", "Nicosia")], {
        descriptions: {
          flag: "Avec celui du Kosovo, l’un des seuls drapeaux à montrer la carte du pays : l’île, couleur cuivre, au-dessus de deux rameaux d’olivier, symbole de paix.",
          capital:
            "Dernière capitale divisée d’Europe : une « ligne verte » gardée par l’ONU la coupe en deux depuis 1974, entre partie grecque au sud et turque au nord.",
          location:
            "Île de la Méditerranée orientale, au sud de la Turquie et à l’ouest de la Syrie et du Liban ; c’est la troisième plus grande île de la Méditerranée.",
        },
      }),
    ],
  },
  {
    id: "caucasus",
    title: "Caucase",
    prerequisites: ["near-east"],
    countries: [
      country("GE", "Géorgie", [capital("Tbilissi", "Tbilisi")], {
        descriptions: {
          flag: "Une grande croix rouge cantonnée de quatre petites croix, sur fond blanc : le « drapeau aux cinq croix », repris d’un étendard royal du Moyen Âge.",
          capital:
            "Son nom vient d’un mot qui signifie « chaud », pour ses sources sulfureuses : on s’y baigne encore dans des bains à coupoles de brique, au pied de la vieille ville.",
          location:
            "Au sud du Grand Caucase, au bord de la mer Noire, entre la Russie au nord, la Turquie et l’Arménie au sud et l’Azerbaïdjan à l’est.",
        },
      }),
      country("AM", "Arménie", [capital("Erevan", "Yerevan")], {
        descriptions: {
          flag: "Rouge pour le sang versé, bleu pour le ciel, orange pour la fertilité et le travail ; il reprend celui de la république indépendante de 1918.",
          capital:
            "Fondée en 782 av. J.-C., c’est l’une des plus anciennes villes habitées ; surnommée la « ville rose » pour sa pierre volcanique, elle fait face au mont Ararat.",
          location:
            "Petit pays enclavé du Caucase du Sud, entre la Géorgie au nord, l’Azerbaïdjan à l’est, l’Iran au sud et la Turquie à l’ouest.",
        },
      }),
      country("AZ", "Azerbaïdjan", [capital("Bakou", "Baku")], {
        descriptions: {
          flag: "Bleu pour l’héritage turc, rouge pour le progrès, vert pour l’islam ; au centre, un croissant et une étoile à huit branches.",
          capital:
            "Port sur la mer Caspienne, berceau de l’industrie pétrolière au XIXe siècle ; ses trois tours en forme de flammes s’illuminent la nuit.",
          location:
            "Sur la rive ouest de la mer Caspienne, entre la Russie, la Géorgie, l’Arménie et l’Iran ; son exclave du Nakhitchevan touche la Turquie.",
        },
      }),
    ],
  },
];
