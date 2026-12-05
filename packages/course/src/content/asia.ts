import type { Lesson } from "../index.ts";
import { capital, country } from "./country.ts";

/**
 * Asia's Lessons, in Course order. Western Asia (Turkey, Iran, the Arabian
 * Peninsula, the Levant and the Caucasus) is in the Middle East's Lessons.
 * Each country describes its flag, capital and location. Descriptions
 * drafted for human review.
 */
export const asia: ReadonlyArray<Lesson> = [
  {
    id: "east-asia",
    title: "Asie de l’Est",
    countries: [
      country("CN", "Chine", capital("Pékin", "Beijing"), {
        descriptions: {
          flag: "Sur fond rouge, couleur de la révolution, une grande étoile jaune pour le Parti communiste et quatre petites pour les classes du peuple qui l’entourent.",
          capital:
            "Son nom signifie « capitale du Nord ». En son cœur, la Cité interdite fut le palais des empereurs pendant près de 500 ans.",
          location:
            "Immense pays d’Asie de l’Est aux 14 voisins terrestres, record partagé avec la Russie ; l’Himalaya le borde au sud-ouest et l’océan Pacifique à l’est.",
        },
      }),
      country("JP", "Japon", "Tokyo", {
        descriptions: {
          flag: "Un disque rouge sur fond blanc, le Hinomaru, « cercle du soleil » : le pays se voit comme celui du soleil levant, à l’est du continent.",
          capital:
            "Son nom signifie « capitale de l’Est » ; l’ancienne Edo forme l’une des plus grandes agglomérations du monde, avec environ 37 millions d’habitants.",
          location:
            "Archipel du Pacifique à l’est de l’Asie, face à la Corée et à la Chine ; il compte quatre grandes îles et des milliers d’îlots.",
        },
      }),
      country("KR", "Corée du Sud", "Séoul", {
        alternativeNames: ["République de Corée"],
        descriptions: {
          flag: "Le Taegukgi : un cercle yin-yang rouge et bleu, symbole d’équilibre, entouré de quatre trigrammes pour le ciel, la terre, l’eau et le feu.",
          capital:
            "Mégapole traversée par le fleuve Han, à une cinquantaine de kilomètres de la frontière la plus militarisée du monde ; elle a accueilli les Jeux olympiques de 1988.",
          location:
            "Moitié sud d’une péninsule entre la mer Jaune et la mer du Japon, séparée du Nord par une zone démilitarisée proche du 38e parallèle.",
        },
      }),
      country("KP", "Corée du Nord", "Pyongyang", {
        alternativeNames: ["République populaire démocratique de Corée"],
        descriptions: {
          flag: "Une étoile rouge, symbole du communisme, dans un disque blanc, sur une large bande rouge bordée de blanc et de bleu.",
          capital:
            "Ville vitrine du régime aux avenues monumentales, dominée par l’hôtel Ryugyong, pyramide de 105 étages restée inachevée.",
          location:
            "Moitié nord d’une péninsule, bordée par la Chine le long du fleuve Yalou et, sur quelques kilomètres, par la Russie ; une zone démilitarisée la sépare du Sud.",
        },
      }),
      country("MN", "Mongolie", capital("Oulan-Bator", "Ulaanbaatar"), {
        descriptions: {
          flag: "Bandes rouge, bleue et rouge ; côté mât, le Soyombo, symbole national réunissant feu, soleil, lune et yin-yang. Le bleu représente le ciel éternel.",
          capital:
            "Capitale la plus froide du monde, sous 0 °C en moyenne sur l’année ; son nom signifie « héros rouge » et près de la moitié du pays y vit.",
          location:
            "Vaste pays enclavé de steppes et du désert de Gobi, coincé entre la Russie au nord et la Chine au sud.",
        },
      }),
    ],
  },
  {
    id: "southeast-asia",
    title: "Asie du Sud-Est",
    prerequisites: ["east-asia"],
    countries: [
      country("TH", "Thaïlande", "Bangkok", {
        descriptions: {
          flag: "Rouge pour la nation, blanc pour la religion, bleu pour la monarchie ; la bande bleue centrale est deux fois plus haute que les autres.",
          capital:
            "Son nom officiel complet est le plus long nom de lieu du monde ; ses habitants l’appellent Krung Thep, « la cité des anges ».",
          location:
            "Au cœur de l’Asie du Sud-Est, entre la Birmanie, le Laos, le Cambodge et la Malaisie, avec une côte sur la mer d’Andaman et une autre sur un golfe.",
        },
      }),
      country("VN", "Vietnam", capital("Hanoï"), {
        alternativeNames: ["Viêt Nam"],
        descriptions: {
          flag: "Une étoile jaune sur fond rouge : le rouge pour la révolution, les cinq branches pour les ouvriers, paysans, soldats, intellectuels et jeunes.",
          capital:
            "Son nom signifie « en deçà du fleuve », le fleuve Rouge ; parsemée de lacs, elle a fêté ses mille ans en 2010.",
          location:
            "Longue bande en forme de S le long de la mer de Chine méridionale, entre la Chine au nord, le Laos et le Cambodge à l’ouest.",
        },
      }),
      country("ID", "Indonésie", "Jakarta", {
        descriptions: {
          flag: "Rouge sur blanc, couleurs de l’ancien empire de Majapahit ; il est presque identique au drapeau de Monaco, mais plus allongé.",
          capital:
            "L’ancienne Batavia des Hollandais s’enfonce par endroits de plusieurs centimètres par an ; une nouvelle capitale, Nusantara, est en chantier sur Bornéo.",
          location:
            "Plus grand archipel du monde, plus de 17 000 îles entre l’océan Indien et le Pacifique ; il partage Bornéo avec la Malaisie et la Nouvelle-Guinée avec la Papouasie.",
        },
      }),
      country("PH", "Philippines", capital("Manille", "Manila"), {
        descriptions: {
          flag: "Un soleil à huit rayons pour les huit provinces révoltées contre l’Espagne en 1896, trois étoiles pour les grandes régions ; en temps de guerre, le rouge passe en haut.",
          capital:
            "Port sur une grande baie, autour de la vieille ville espagnole fortifiée d’Intramuros ; c’est l’une des villes les plus densément peuplées du monde.",
          location:
            "Archipel de plus de 7 600 îles dans l’ouest du Pacifique, au sud de Taïwan et au nord-est de Bornéo, entre Luçon au nord et Mindanao au sud.",
        },
      }),
      country("MY", "Malaisie", "Kuala Lumpur", {
        descriptions: {
          flag: "Ses 14 bandes rouges et blanches rappellent la bannière étoilée américaine ; le croissant et l’étoile jaunes à 14 branches évoquent l’islam et l’union des États.",
          capital:
            "Son nom signifie « confluent boueux » ; ses tours jumelles Petronas, hautes de 452 m, furent les plus hautes du monde de 1998 à 2004.",
          location:
            "En deux parties séparées par la mer de Chine méridionale : une péninsule au sud de la Thaïlande, et le nord de Bornéo, partagé avec l’Indonésie et Brunei.",
        },
      }),
      country("SG", "Singapour", "Singapour", {
        descriptions: {
          flag: "Rouge pour la fraternité, blanc pour la pureté ; le croissant de lune figure une jeune nation et les cinq étoiles ses idéaux, dont la démocratie et la paix.",
          capital:
            "Cité-État : la capitale et le pays ne font qu’un. Son nom sanskrit signifie « ville du lion », d’où le Merlion, sa statue mi-lion mi-poisson.",
          location:
            "Petite île à la pointe sud de la péninsule malaise, reliée à la Malaisie par deux ponts et séparée de l’Indonésie par un détroit.",
        },
      }),
      country("KH", "Cambodge", "Phnom Penh", {
        descriptions: {
          flag: "Un temple blanc, Angkor Vat, trône sur une bande rouge entre deux bandes bleues : c’est l’un des rares drapeaux à montrer un monument.",
          capital:
            "Au confluent du Mékong et du Tonlé Sap, elle doit son nom à une colline et à dame Penh, qui y aurait fait bâtir un temple au XIVe siècle.",
          location:
            "Entre la Thaïlande, le Laos et le Vietnam, autour du grand lac Tonlé Sap et du Mékong, avec une côte sur le golfe de Thaïlande.",
        },
      }),
      country("LA", "Laos", "Vientiane", {
        descriptions: {
          flag: "Un disque blanc, comme la pleine lune sur le Mékong, sur une bande bleue entre deux bandes rouges, couleur du sang versé pour l’indépendance.",
          capital:
            "Paisible ville au bord du Mékong, face à la Thaïlande ; son grand stupa doré, le Pha That Luang, en est le symbole.",
          location:
            "Seul pays enclavé d’Asie du Sud-Est, entre la Chine, le Vietnam, le Cambodge, la Thaïlande et la Birmanie ; le Mékong trace une grande partie de sa frontière.",
        },
      }),
      country("MM", "Birmanie", capital("Naypyidaw", "Nay Pyi Taw"), {
        alternativeNames: ["Myanmar"],
        descriptions: {
          flag: "Bandes jaune, verte et rouge pour la solidarité, la paix et le courage, et une grande étoile blanche pour l’unité du pays ; il date de 2010.",
          capital:
            "Bâtie en secret par la junte militaire et devenue capitale en 2005, elle est connue pour ses autoroutes immenses, jusqu’à vingt voies, presque vides.",
          location:
            "À l’ouest de l’Asie du Sud-Est, au bord du golfe du Bengale, entre l’Inde et le Bangladesh à l’ouest, la Chine au nord et la Thaïlande à l’est.",
        },
      }),
      country("BN", "Brunei", "Bandar Seri Begawan", {
        descriptions: {
          flag: "Fond jaune, couleur du sultan, traversé de bandes blanche et noire en diagonale ; au centre, un emblème rouge avec un croissant, un parasol et deux mains.",
          capital:
            "Son nom honore le père du sultan actuel ; elle abrite Kampong Ayer, un immense village de maisons sur pilotis au-dessus de la rivière.",
          location:
            "Petit sultanat de la côte nord de Bornéo, en deux morceaux entourés par la Malaisie, ouverts sur la mer de Chine méridionale.",
        },
      }),
      country("TL", "Timor oriental", "Dili", {
        alternativeNames: ["Timor-Leste"],
        descriptions: {
          flag: "Sur fond rouge pour la lutte, un triangle jaune pour le colonialisme, un noir pour l’obscurantisme à vaincre, et une étoile blanche, guide vers la paix.",
          capital:
            "Port de la côte nord, ancienne ville coloniale portugaise, dominée par une statue du Christ de 27 m, le Cristo Rei.",
          location:
            "Moitié est d’une île au bout de l’archipel indonésien, au nord de l’Australie, avec l’enclave d’Oecusse dans la moitié ouest.",
        },
      }),
    ],
  },
  {
    id: "south-asia",
    title: "Asie du Sud",
    prerequisites: ["southeast-asia"],
    countries: [
      country("IN", "Inde", "New Delhi", {
        descriptions: {
          flag: "Safran pour le courage, blanc pour la paix, vert pour la foi et la fertilité ; au centre, la roue bleue d’Ashoka, à 24 rayons.",
          capital:
            "Ville nouvelle dessinée par les architectes britanniques Lutyens et Baker, inaugurée en 1931 à côté de la vieille ville moghole.",
          location:
            "Vaste péninsule entre la mer d’Arabie et le golfe du Bengale, bordée au nord par l’Himalaya, entre le Pakistan à l’ouest et la Chine au nord.",
        },
      }),
      country("PK", "Pakistan", "Islamabad", {
        descriptions: {
          flag: "Vert pour la majorité musulmane, bande blanche côté mât pour les minorités religieuses ; le croissant figure le progrès, l’étoile la lumière.",
          capital:
            "Ville nouvelle construite dans les années 1960 au pied des collines de Margalla ; la mosquée Faisal, l’une des plus grandes du monde, la domine.",
          location:
            "Entre l’Inde à l’est, l’Afghanistan et l’Iran à l’ouest et la Chine au nord ; l’Indus le traverse jusqu’à la mer d’Arabie.",
        },
      }),
      country("BD", "Bangladesh", capital("Dacca", "Dhaka"), {
        descriptions: {
          flag: "Un disque rouge, pour le sang versé pendant la guerre de libération de 1971, sur fond vert ; il est décalé vers le mât pour paraître centré quand il flotte.",
          capital:
            "Surnommée la « ville des mosquées » et capitale mondiale du rickshaw, c’est l’une des villes les plus densément peuplées de la planète.",
          location:
            "Presque entouré par l’Inde, il occupe le delta du Gange et du Brahmapoutre, au bord du golfe du Bengale, et touche la Birmanie au sud-est.",
        },
      }),
      // Kotte is the legislative capital; Colombo is the executive and judicial one.
      country(
        "LK",
        "Sri Lanka",
        [
          capital("Sri Jayawardenapura Kotte", "Kotte", "Sri Jayawardenepura Kotte"),
          capital("Colombo"),
        ],
        {
          descriptions: {
            flag: "Un lion d’or tenant un sabre, héritage des anciens rois cinghalais, à côté de deux bandes verte et orange pour les minorités musulmane et tamoule.",
            capital:
              "Capitale législative depuis 1982 : son Parlement se dresse sur une île au milieu d’un lac. Elle jouxte le grand port qui reste le siège du gouvernement.",
            location:
              "Île en forme de goutte dans l’océan Indien, au sud-est de la pointe de l’Inde, dont la sépare le détroit de Palk.",
          },
        },
      ),
      country("NP", "Népal", capital("Katmandou", "Kathmandu"), {
        descriptions: {
          flag: "Seul drapeau national qui n’est pas rectangulaire : deux triangles superposés, qui évoquent l’Himalaya, ornés d’une lune et d’un soleil.",
          capital:
            "Dans une vallée à 1 400 m d’altitude, entourée de sept ensembles de monuments inscrits à l’Unesco, dont le grand stupa de Bodnath.",
          location:
            "Pays enclavé sur le versant sud de l’Himalaya, entre la Chine au nord et l’Inde au sud ; il abrite huit des quatorze sommets de plus de 8 000 m, dont l’Everest.",
        },
      }),
      country("BT", "Bhoutan", capital("Thimphou", "Thimphu"), {
        descriptions: {
          flag: "Un dragon blanc, le « dragon du tonnerre », tient des joyaux dans ses griffes ; le jaune représente le pouvoir du roi, l’orange le bouddhisme.",
          capital:
            "L’une des rares capitales sans feux de circulation : au carrefour principal, un policier règle le trafic à la main depuis un petit kiosque.",
          location:
            "Petit royaume enclavé de l’Himalaya oriental, entre le Tibet chinois au nord et l’Inde au sud.",
        },
      }),
      country("MV", "Maldives", "Malé", {
        descriptions: {
          flag: "Un croissant blanc, symbole de l’islam, dans un rectangle vert pour les palmiers et la paix, sur fond rouge pour le sang des héros.",
          capital:
            "L’une des villes les plus denses du monde, elle couvre une île d’à peine 2 km² ; faute de place, son aéroport est sur l’île voisine.",
          location:
            "Chapelet de 26 atolls coralliens dans l’océan Indien, au sud-ouest de l’Inde et du Sri Lanka ; c’est le pays le plus bas du monde.",
        },
      }),
      country("AF", "Afghanistan", capital("Kaboul", "Kabul"), {
        descriptions: {
          flag: "Noir pour un passé sombre, rouge pour le sang versé pour l’indépendance, vert pour l’espoir, avec une mosquée au centre. Les talibans lui préfèrent un drapeau blanc.",
          capital:
            "Perchée à environ 1 800 m d’altitude dans une vallée de l’Hindou Kouch, elle abrite les jardins de Babur, fondateur de l’Empire moghol, qui y est enterré.",
          location:
            "Pays enclavé au carrefour de l’Asie centrale et du Sud, entre l’Iran à l’ouest et le Pakistan au sud et à l’est ; l’Hindou Kouch le traverse.",
        },
      }),
    ],
  },
  {
    id: "central-asia",
    title: "Asie centrale",
    prerequisites: ["south-asia"],
    countries: [
      country("KZ", "Kazakhstan", "Astana", {
        descriptions: {
          flag: "Un soleil doré et un aigle des steppes planant sur fond bleu ciel, couleur du ciel et des peuples turcs ; côté mât, un motif ornemental traditionnel.",
          capital:
            "Son nom signifie simplement « capitale » : ville nouvelle sortie de la steppe après 1997, elle s’est appelée Noursoultan de 2019 à 2022.",
          location:
            "Plus grand pays enclavé du monde, au cœur de l’Asie centrale, entre la Russie au nord et la Chine à l’est, bordé par la mer Caspienne à l’ouest.",
        },
      }),
      country("UZ", "Ouzbékistan", capital("Tachkent", "Tashkent"), {
        descriptions: {
          flag: "Bleu pour le ciel et l’eau, blanc pour la paix, vert pour la nature ; le croissant figure l’indépendance et les 12 étoiles les mois de l’année.",
          capital:
            "Son nom signifie « ville de pierre » ; reconstruite après le séisme de 1966, elle a le premier métro d’Asie centrale, aux stations richement décorées.",
          location:
            "Au cœur de l’Asie centrale, l’un des deux seuls pays doublement enclavés du monde, avec le Liechtenstein ; Samarcande et Boukhara s’y trouvent.",
        },
      }),
      country("TM", "Turkménistan", capital("Achgabat", "Ashgabat", "Achkhabad"), {
        descriptions: {
          flag: "Fond vert avec un croissant et cinq étoiles ; côté mât, une bande rouge porte cinq motifs de tapis, un pour chacune des grandes tribus.",
          capital:
            "Reconstruite après le séisme de 1948, la « ville de marbre blanc » détient le record du monde de densité de bâtiments couverts de marbre.",
          location:
            "Entre la mer Caspienne à l’ouest et l’Amou-Daria à l’est, couvert surtout par le désert du Karakoum, voisin de l’Iran et de l’Afghanistan au sud.",
        },
      }),
      country("KG", "Kirghizistan", capital("Bichkek", "Bishkek"), {
        alternativeNames: ["Kirghizstan", "Kyrgyzstan"],
        descriptions: {
          flag: "Un soleil jaune à 40 rayons, pour les 40 tribus réunies par le héros Manas, sur fond rouge ; au centre, le tunduk, le sommet de la yourte.",
          capital:
            "Au pied des monts Ala-Too, elle s’appelait Frounzé à l’époque soviétique ; son nom évoquerait la baratte du lait de jument fermenté.",
          location:
            "Pays enclavé de montagnes, presque couvert par le Tian Shan, entre le Kazakhstan au nord et la Chine à l’est ; il abrite le grand lac Issyk-Koul.",
        },
      }),
      country("TJ", "Tadjikistan", capital("Douchanbé", "Dushanbe"), {
        descriptions: {
          flag: "Bandes rouge, blanche et verte ; au centre, une couronne d’or sous un arc de sept étoiles, symbole de l’unité du peuple.",
          capital:
            "Son nom signifie « lundi », en souvenir du marché qui s’y tenait ce jour-là ; elle s’est appelée Stalinabad de 1929 à 1961.",
          location:
            "Pays de très hautes montagnes, couvert à plus de 90 % par le Pamir et les chaînes voisines, entre l’Afghanistan au sud et la Chine à l’est.",
        },
      }),
    ],
  },
];
