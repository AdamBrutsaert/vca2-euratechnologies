import type { Lesson } from "../index.ts";
import { capital, country } from "./country.ts";

/**
 * Africa's Lessons, in Course order. Each country describes its flag, its
 * capital and its location. Descriptions drafted for human review.
 */
export const africa: ReadonlyArray<Lesson> = [
  {
    id: "north-africa",
    title: "Afrique du Nord",
    countries: [
      country("MA", "Maroc", "Rabat", {
        descriptions: {
          flag: "Le rouge est la couleur de la dynastie alaouite, au pouvoir depuis le XVIIe siècle ; l’étoile verte à cinq branches, le sceau de Salomon, a été ajoutée en 1915.",
          capital:
            "Ville impériale sur l’Atlantique, à l’embouchure du Bouregreg ; la tour Hassan, minaret inachevé du XIIe siècle, y domine le fleuve.",
          location:
            "À l’angle nord-ouest de l’Afrique, face à l’Espagne de l’autre côté du détroit de Gibraltar, entre l’Atlantique, la Méditerranée et l’Algérie.",
        },
      }),
      country("EG", "Égypte", [capital("Le Caire", "Cairo")], {
        descriptions: {
          flag: "Rouge, blanc et noir : les couleurs panarabes, nées de la révolution de 1952 et partagées avec le Soudan, l’Irak, la Syrie et le Yémen. Au centre, l’aigle doré de Saladin.",
          capital:
            "Plus grande ville du monde arabe, sur les rives du Nil ; les pyramides de Gizeh se dressent à ses portes.",
          location:
            "À l’angle nord-est de l’Afrique, traversé par le Nil jusqu’à la Méditerranée ; le canal de Suez et le Sinaï le relient à l’Asie.",
        },
      }),
      country("DZ", "Algérie", [capital("Alger", "Algiers")], {
        descriptions: {
          flag: "Le vert de l’islam et le blanc de la paix portent un croissant et une étoile rouges, rouge du sang des martyrs de la guerre d’indépendance, gagnée en 1962.",
          capital:
            "Surnommée « la Blanche » pour ses immeubles clairs qui dominent la baie, elle garde sa vieille Casbah ottomane, classée à l’Unesco.",
          location:
            "Plus grand pays d’Afrique, de la Méditerranée au cœur du Sahara, entre le Maroc à l’ouest, la Tunisie et la Libye à l’est.",
        },
      }),
      country("TN", "Tunisie", "Tunis", {
        descriptions: {
          flag: "Un disque blanc portant un croissant et une étoile rouges sur fond rouge, hérités de l’Empire ottoman ; adopté vers 1830, c’est l’un des plus anciens du monde arabe.",
          capital:
            "Sa médina, classée à l’Unesco, abrite la mosquée Zitouna ; les ruines de Carthage, rivale antique de Rome, sont dans sa banlieue.",
          location:
            "Le plus petit pays du Maghreb, à la pointe nord de l’Afrique face à la Sicile, entre l’Algérie à l’ouest et la Libye au sud-est.",
        },
      }),
      country("LY", "Libye", "Tripoli", {
        descriptions: {
          flag: "Drapeau du royaume indépendant de 1951, banni par Kadhafi puis repris par la révolution de 2011 : bandes rouge, noire et verte, croissant et étoile blancs.",
          capital:
            "Port sur la Méditerranée fondé par les Phéniciens, dominé par la forteresse du Château rouge, Assaraya al-Hamra.",
          location:
            "Sur la Méditerranée entre la Tunisie et l’Égypte, ce pays est couvert à plus de 90 % par le Sahara.",
        },
      }),
      country("SD", "Soudan", "Khartoum", {
        descriptions: {
          flag: "Rouge, blanc et noir, les couleurs panarabes, comme l’Égypte voisine, avec un triangle vert côté mât pour l’islam. Adopté en 1970.",
          capital:
            "Bâtie au confluent du Nil Blanc et du Nil Bleu, qui s’y rejoignent pour former le Nil.",
          location:
            "Au sud de l’Égypte, sur la mer Rouge, traversé par le Nil ; en 2011, toute sa partie sud est devenue un pays indépendant.",
        },
      }),
    ],
  },
  {
    id: "west-africa",
    title: "Afrique de l’Ouest",
    prerequisites: ["north-africa"],
    countries: [
      country("SN", "Sénégal", "Dakar", {
        descriptions: {
          flag: "Vert, jaune et rouge, couleurs panafricaines venues de l’Éthiopie, jamais colonisée ; l’étoile verte au centre le distingue du drapeau du Mali, qui n’en a pas.",
          capital:
            "Ville la plus à l’ouest de l’Afrique continentale, au bout de la presqu’île du Cap-Vert ; en face, l’île de Gorée garde la mémoire de la traite.",
          location:
            "Pointe la plus occidentale de l’Afrique, sur l’Atlantique ; il entoure presque entièrement la Gambie, étroite bande de terre le long de son fleuve.",
        },
      }),
      // Yamoussoukro is the official capital; Abidjan holds most of the government.
      country("CI", "Côte d’Ivoire", [capital("Yamoussoukro"), capital("Abidjan")], {
        alternativeNames: ["Côte d'Ivoire", "Ivory Coast"],
        descriptions: {
          flag: "Orange pour la savane du nord, blanc pour la paix, vert pour les forêts du sud. C’est le drapeau irlandais à l’envers : ici l’orange est côté mât.",
          capital:
            "Village natal du premier président du pays, devenu capitale en 1983 ; sa basilique Notre-Dame-de-la-Paix rivalise avec Saint-Pierre de Rome.",
          location:
            "Sur le golfe de Guinée, entre le Liberia à l’ouest et le Ghana à l’est, au sud du Mali et du Burkina Faso.",
        },
      }),
      country("ML", "Mali", "Bamako", {
        descriptions: {
          flag: "Vert, or et rouge, couleurs panafricaines venues de l’Éthiopie ; sans emblème, il ressemble au Sénégal, qui ajoute une étoile, et à la Guinée, aux couleurs inversées.",
          capital:
            "Bâtie sur les deux rives du fleuve Niger ; son nom signifierait « le marigot des caïmans » en bambara.",
          location:
            "Grand pays sans accès à la mer au cœur de l’Afrique de l’Ouest ; le fleuve Niger le traverse et passe par Tombouctou, aux portes du Sahara.",
        },
      }),
      country("NG", "Nigeria", "Abuja", {
        alternativeNames: ["Nigéria"],
        descriptions: {
          flag: "Vert pour les forêts et l’agriculture, blanc pour la paix. Il a été dessiné en 1959 par un étudiant, Michael Taiwo Akinkunmi.",
          capital:
            "Ville nouvelle construite au centre du pays, elle a remplacé Lagos comme capitale en 1991 ; le rocher d’Aso la domine.",
          location:
            "Pays le plus peuplé d’Afrique, sur le golfe de Guinée, entre le Bénin à l’ouest et le Cameroun à l’est.",
        },
      }),
      country("GH", "Ghana", "Accra", {
        descriptions: {
          flag: "Premier pays d’Afrique noire indépendant, en 1957, il a repris le rouge, l’or et le vert de l’Éthiopie, lançant les couleurs panafricaines. L’étoile noire : la liberté.",
          capital:
            "Grand port sur le golfe de Guinée ; Kwame Nkrumah y a proclamé en 1957 la première indépendance d’Afrique subsaharienne.",
          location:
            "Sur le golfe de Guinée, entre la Côte d’Ivoire et le Togo ; le lac Volta, l’un des plus grands lacs artificiels du monde, occupe son centre.",
        },
      }),
      country("BF", "Burkina Faso", [capital("Ouagadougou", "Ouaga")], {
        alternativeNames: ["Burkina"],
        descriptions: {
          flag: "Rouge pour la révolution, vert pour l’agriculture, étoile jaune pour guider : adopté en 1984 par Thomas Sankara, en même temps que le nouveau nom du pays.",
          capital:
            "Ancien cœur de l’empire mossi, elle accueille tous les deux ans le FESPACO, le plus grand festival de cinéma d’Afrique.",
          location:
            "Pays enclavé au cœur de l’Afrique de l’Ouest, entre le Mali au nord-ouest, le Niger à l’est, le Ghana et la Côte d’Ivoire au sud.",
        },
      }),
      country("NE", "Niger", "Niamey", {
        descriptions: {
          flag: "Orange pour le Sahara au nord, vert pour les terres fertiles du sud, blanc pour la pureté ; le disque orange au centre figure le soleil.",
          capital:
            "Bâtie sur les rives d’un grand fleuve d’Afrique de l’Ouest, ce n’était qu’un village quand les Français en ont fait le chef-lieu de la colonie en 1926.",
          location:
            "Grand pays enclavé, surtout désertique, entre l’Algérie et la Libye au nord et le Nigeria au sud ; le lac Tchad borde son sud-est.",
        },
      }),
      // Porto-Novo is the official capital; Cotonou is the seat of government.
      country("BJ", "Bénin", [capital("Porto-Novo"), capital("Cotonou")], {
        descriptions: {
          flag: "Une bande verte côté mât, puis le jaune au-dessus du rouge : les couleurs panafricaines. Adopté en 1959, remplacé sous le régime marxiste, il est revenu en 1990.",
          capital:
            "Capitale officielle, alors que le gouvernement siège dans une ville voisine plus grande ; ses rues gardent des maisons afro-brésiliennes.",
          location:
            "Étroite bande de terre entre le Togo et le Nigeria, du golfe de Guinée au fleuve Niger ; c’était le royaume du Dahomey.",
        },
      }),
      country("TG", "Togo", "Lomé", {
        descriptions: {
          flag: "Cinq bandes vertes et jaunes pour les cinq régions, un carré rouge et une étoile blanche pour l’espoir, aux couleurs panafricaines venues de l’Éthiopie.",
          capital:
            "Port sur l’Atlantique collé à la frontière du Ghana ; son grand marché est célèbre pour les « Nana Benz », riches commerçantes de tissus.",
          location:
            "L’un des pays les plus étroits d’Afrique, entre le Ghana et le Bénin, du golfe de Guinée au Burkina Faso.",
        },
      }),
      country("GN", "Guinée", "Conakry", {
        alternativeNames: ["Guinée-Conakry"],
        descriptions: {
          flag: "Rouge, jaune et vert : les couleurs panafricaines dans l’ordre inverse du Mali voisin. Adopté en 1958, quand le pays a refusé de rester dans l’Empire français.",
          capital:
            "Bâtie sur l’île de Tombo et la presqu’île de Kaloum, qui s’avance dans l’Atlantique ; c’est un grand port d’exportation de bauxite.",
          location:
            "Sur l’Atlantique, au nord de la Sierra Leone et du Liberia ; son massif du Fouta-Djalon, château d’eau de l’Afrique de l’Ouest, voit naître les fleuves Sénégal et Gambie.",
        },
      }),
      country("MR", "Mauritanie", "Nouakchott", {
        descriptions: {
          flag: "Le vert et le croissant jaune disent l’islam ; les deux bandes rouges, ajoutées en 2017, honorent le sang versé pour l’indépendance.",
          capital:
            "Simple village devenu capitale à l’indépendance, en 1960, elle a été bâtie presque de rien au bord de l’Atlantique, face aux dunes du Sahara.",
          location:
            "Sur l’Atlantique, au sud du Sahara occidental et au nord du Sénégal ; le désert couvre la plus grande partie du pays.",
        },
      }),
      country("CV", "Cap-Vert", "Praia", {
        alternativeNames: ["Cabo Verde"],
        descriptions: {
          flag: "Bleu pour l’océan et le ciel ; le cercle de dix étoiles jaunes figure les dix îles de l’archipel. Il rappelle plus le drapeau européen que les couleurs panafricaines.",
          capital:
            "Sur l’île de Santiago, elle s’étend sur un plateau face à l’océan ; tout près, Cidade Velha fut la première ville coloniale européenne des tropiques.",
          location:
            "Archipel volcanique de dix îles dans l’Atlantique, à environ 600 km au large du Sénégal.",
        },
      }),
      country("GM", "Gambie", "Banjul", {
        descriptions: {
          flag: "Une bande bleue bordée de blanc figure le fleuve qui traverse le pays, entre le rouge du soleil et le vert de la terre et des cultures.",
          capital:
            "Bâtie sur l’île Sainte-Marie, à l’embouchure du fleuve qui donne son nom au pays ; elle s’appelait Bathurst jusqu’en 1973.",
          location:
            "Plus petit pays d’Afrique continentale : une mince bande de terre le long d’un fleuve, enclavée dans le Sénégal sauf sur sa côte atlantique.",
        },
      }),
      country("GW", "Guinée-Bissau", "Bissau", {
        descriptions: {
          flag: "Une bande rouge à étoile noire, puis le jaune et le vert : les couleurs panafricaines du PAIGC, le parti qui a mené la guerre d’indépendance contre le Portugal.",
          capital:
            "Fondée en 1687 par les Portugais à l’embouchure du rio Geba, c’est le premier port du pays.",
          location:
            "Petit pays sur l’Atlantique au sud du Sénégal, prolongé au large par les 88 îles de l’archipel des Bijagos.",
        },
      }),
      country("SL", "Sierra Leone", "Freetown", {
        descriptions: {
          flag: "Vert pour l’agriculture et les montagnes, blanc pour l’unité et la justice, bleu pour l’océan et le port naturel de la capitale.",
          capital:
            "Fondée en 1792 par d’anciens esclaves libérés venus de Nouvelle-Écosse ; son port naturel est l’un des plus grands du monde.",
          location:
            "Sur l’Atlantique, entre la Guinée au nord et le Liberia au sud-est ; la capitale s’étend au pied d’une presqu’île montagneuse.",
        },
      }),
      country("LR", "Liberia", "Monrovia", {
        alternativeNames: ["Libéria"],
        descriptions: {
          flag: "Copie du drapeau américain avec 11 bandes et une seule étoile : le pays a été fondé par d’anciens esclaves venus des États-Unis, indépendant dès 1847.",
          capital:
            "Fondée en 1822 pour accueillir des esclaves affranchis venus des États-Unis, elle porte le nom d’un président américain.",
          location:
            "Sur l’Atlantique, entre la Sierra Leone, la Guinée et la Côte d’Ivoire ; c’est la plus ancienne république d’Afrique.",
        },
      }),
    ],
  },
  {
    id: "southern-africa",
    title: "Afrique australe",
    prerequisites: ["east-africa"],
    countries: [
      // Executive, legislative and judicial capitals.
      country(
        "ZA",
        "Afrique du Sud",
        [capital("Pretoria", "Tshwane"), capital("Le Cap", "Cape Town"), capital("Bloemfontein")],
        {
          descriptions: {
            flag: "Adopté en 1994, à la fin de l’apartheid, il réunit six couleurs ; le Y couché figure des chemins différents qui se rejoignent pour avancer ensemble.",
            capital:
              "Siège du gouvernement, l’une des trois capitales du pays ; on la surnomme la « ville des jacarandas » pour les arbres qui la teintent de violet au printemps.",
            location:
              "À la pointe sud du continent, entre deux océans ; il entoure entièrement le Lesotho et borde la Namibie, le Botswana, le Zimbabwe et le Mozambique.",
          },
        },
      ),
      country("MZ", "Mozambique", "Maputo", {
        descriptions: {
          flag: "Seul drapeau au monde avec un fusil d’assaut, un AK-47 ; croisé avec une houe sur un livre, il dit la défense, l’agriculture et l’éducation.",
          capital:
            "Grand port sur l’océan Indien, appelée Lourenço Marques à l’époque portugaise ; ses avenues portent les noms de Marx, Lénine ou Mao.",
          location:
            "Longue côte sur l’océan Indien face à Madagascar, entre la Tanzanie au nord et l’Afrique du Sud au sud.",
        },
      }),
      country("AO", "Angola", "Luanda", {
        descriptions: {
          flag: "Rouge pour le sang versé, noir pour l’Afrique ; la roue dentée, la machette et l’étoile jaunes, inspirées de la faucille et du marteau, honorent ouvriers et paysans.",
          capital:
            "Fondée par les Portugais en 1576, c’est un grand port pétrolier, souvent classé parmi les villes les plus chères du monde.",
          location:
            "Sur l’Atlantique, au sud de la RD Congo et au nord de la Namibie ; son enclave de Cabinda est séparée du reste du pays.",
        },
      }),
      country("NA", "Namibie", "Windhoek", {
        descriptions: {
          flag: "Une bande rouge bordée de blanc sépare le bleu du ciel et de l’océan du vert des terres ; le soleil doré à 12 rayons dit la vie et l’énergie.",
          capital:
            "Perchée à plus de 1 600 m d’altitude au centre du pays, elle garde des bâtiments de l’époque coloniale allemande, comme la Christuskirche.",
          location:
            "Sur l’Atlantique, au nord de l’Afrique du Sud ; des dunes rouges parmi les plus hautes du monde bordent sa côte, et la bande de Caprivi pointe vers l’est.",
        },
      }),
      country("BW", "Botswana", "Gaborone", {
        descriptions: {
          flag: "Le bleu clair figure l’eau et la pluie, précieuses dans ce pays sec ; la bande noire bordée de blanc dit l’entente entre Noirs et Blancs.",
          capital:
            "Petit village choisi au début des années 1960 pour l’indépendance, parce qu’il était près du chemin de fer et d’une source d’eau ; il porte le nom d’un chef local.",
          location:
            "Pays enclavé au nord de l’Afrique du Sud ; le désert du Kalahari couvre son sud et le delta intérieur de l’Okavango son nord.",
        },
      }),
      country("ZW", "Zimbabwe", "Harare", {
        descriptions: {
          flag: "Les couleurs panafricaines et le noir de la majorité ; sur le triangle blanc, l’oiseau de pierre sculpté retrouvé dans les ruines d’une cité médiévale du pays.",
          capital:
            "Elle s’appelait Salisbury jusqu’en 1982 ; à près de 1 500 m d’altitude, elle connaît un climat doux toute l’année.",
          location:
            "Pays enclavé entre le Zambèze au nord et le Limpopo au sud ; les chutes Victoria, à la frontière de la Zambie, sont parmi les plus grandes du monde.",
        },
      }),
      country("ZM", "Zambie", "Lusaka", {
        descriptions: {
          flag: "Sur fond vert, un aigle orange survole trois bandes : rouge pour la lutte, noir pour le peuple, orange pour le cuivre, richesse du pays.",
          capital:
            "Petit village devenu capitale coloniale en 1935, sur un plateau au centre du pays ; c’est l’une des villes qui grandissent le plus vite d’Afrique australe.",
          location:
            "Pays enclavé au nord du Zimbabwe, entre la RD Congo et le Malawi ; il partage avec son voisin du sud les chutes Victoria et le lac Kariba.",
        },
      }),
      country("MW", "Malawi", "Lilongwe", {
        descriptions: {
          flag: "Noir pour le peuple, rouge pour les martyrs, vert pour la nature : les couleurs panafricaines de Marcus Garvey ; le soleil levant annonce la liberté.",
          capital:
            "Capitale depuis 1975 à la place de Zomba, plus au sud ; elle est partagée entre une vieille ville commerçante et une ville nouvelle administrative.",
          location:
            "Long pays enclavé qui borde la rive ouest d’un immense lac de la vallée du Rift, entre la Tanzanie, la Zambie et le Mozambique.",
        },
      }),
      // Administrative and royal-legislative capitals.
      country("SZ", "Eswatini", [capital("Mbabane"), capital("Lobamba")], {
        alternativeNames: ["Swaziland"],
        descriptions: {
          flag: "Sur la bande rouge, un bouclier nguni noir et blanc et deux lances protègent le royaume ; le noir et le blanc disent que deux peuples vivent en paix.",
          capital:
            "Capitale administrative perchée dans les collines, alors que le parlement et le palais royal sont dans une autre ville, toute proche.",
          location: "Petit royaume enclavé, coincé entre l’Afrique du Sud et le Mozambique.",
        },
      }),
      country("LS", "Lesotho", "Maseru", {
        descriptions: {
          flag: "Au centre, le mokorotlo, chapeau de paille conique traditionnel du pays ; le bleu est la pluie, le blanc la paix, le vert la prospérité.",
          capital:
            "Seule grande ville du pays, au bord de la rivière Caledon qui marque la frontière ; elle a été fondée en 1869 comme poste de police britannique.",
          location:
            "Petit royaume montagneux entièrement entouré par l’Afrique du Sud ; tout son territoire est à plus de 1 000 m d’altitude.",
        },
      }),
    ],
  },
  {
    id: "east-africa",
    title: "Afrique de l’Est",
    prerequisites: ["north-africa"],
    countries: [
      country("KE", "Kenya", "Nairobi", {
        descriptions: {
          flag: "Noir pour le peuple, rouge pour le sang versé, vert pour la terre, blanc pour la paix ; au centre, un bouclier massaï et deux lances.",
          capital:
            "Son nom vient du massaï « eau fraîche » ; c’est la seule capitale au monde avec un parc national, peuplé de lions et de girafes, à ses portes.",
          location:
            "Sur l’océan Indien, traversé par l’équateur ; le lac Victoria borde son ouest et le Kilimandjaro se dresse juste au-delà de sa frontière sud.",
        },
      }),
      country("ET", "Éthiopie", [capital("Addis-Abeba", "Addis Ababa")], {
        descriptions: {
          flag: "Le vert, le jaune et le rouge de ce pays jamais colonisé sont devenus les couleurs panafricaines ; l’étoile sur le disque bleu dit l’égalité des peuples.",
          capital:
            "Son nom veut dire « nouvelle fleur » ; perchée à plus de 2 300 m, elle accueille le siège de l’Union africaine.",
          location:
            "Haut plateau sans accès à la mer dans la Corne de l’Afrique, entre le Soudan, le Kenya et la Somalie ; le Nil Bleu y naît au lac Tana.",
        },
      }),
      country("TZ", "Tanzanie", "Dodoma", {
        descriptions: {
          flag: "Né de l’union de deux États en 1964 : une bande noire bordée de jaune sépare le vert de la terre et le bleu de l’océan.",
          capital:
            "Choisie en 1973 pour sa position centrale, elle a remplacé Dar es Salaam, restée la plus grande ville et le grand port du pays.",
          location:
            "Sur l’océan Indien, au sud du Kenya ; il abrite le Kilimandjaro, plus haut sommet d’Afrique, et l’archipel de Zanzibar.",
        },
      }),
      country("UG", "Ouganda", "Kampala", {
        alternativeNames: ["Uganda"],
        descriptions: {
          flag: "Six bandes noires, jaunes et rouges et, dans un disque blanc, une grue royale, l’oiseau national, une patte levée pour dire le pays en marche.",
          capital:
            "Bâtie à l’origine sur sept collines près du lac Victoria, elle était le cœur d’un royaume qui existe encore.",
          location:
            "Pays enclavé traversé par l’équateur, au nord du lac Victoria ; c’est là que le Nil Blanc sort du lac.",
        },
      }),
      country("RW", "Rwanda", "Kigali", {
        descriptions: {
          flag: "Adopté en 2001 pour tourner la page du génocide de 1994 : bleu du bonheur, jaune du développement, vert de la prospérité, et un soleil qui éclaire.",
          capital:
            "Bâtie sur des collines au centre du pays, elle est réputée pour sa propreté ; les sacs en plastique y sont interdits depuis 2008.",
          location:
            "Petit pays enclavé, surnommé « pays des mille collines », entre la RD Congo, l’Ouganda, la Tanzanie et le Burundi.",
        },
      }),
      // Political and economic capitals.
      country("BI", "Burundi", [capital("Gitega"), capital("Bujumbura")], {
        descriptions: {
          flag: "Une croix blanche en X sépare le rouge et le vert ; les trois étoiles du disque blanc figurent les trois peuples, Hutu, Tutsi et Twa.",
          capital:
            "Capitale politique depuis 2019, au centre du pays, là où siégeaient les anciens rois ; l’ancienne capitale, sur le lac, reste le cœur économique.",
          location: "Petit pays enclavé au sud du Rwanda, sur la rive nord-est du lac Tanganyika.",
        },
      }),
      country("SO", "Somalie", [capital("Mogadiscio", "Mogadishu")], {
        descriptions: {
          flag: "Le bleu de l’ONU, qui a accompagné l’indépendance ; les cinq branches de l’étoile blanche figurent les cinq territoires de la Corne où vit le même peuple.",
          capital:
            "Port très ancien de l’océan Indien, fréquenté par les marchands arabes et persans dès le Xe siècle.",
          location:
            "La pointe de la Corne de l’Afrique, avec la plus longue côte du continent, entre le golfe d’Aden et l’océan Indien.",
        },
      }),
      country("DJ", "Djibouti", "Djibouti", {
        descriptions: {
          flag: "Le bleu pour le peuple issa, le vert pour le peuple afar, le triangle blanc pour la paix et l’étoile rouge pour l’unité.",
          capital:
            "Port stratégique à l’entrée de la mer Rouge, elle abrite des bases militaires françaises, américaines, chinoises et japonaises.",
          location:
            "Petit pays sur le détroit de Bab-el-Mandeb, entre l’Érythrée, l’Éthiopie et la Somalie ; son lac Assal est le point le plus bas d’Afrique.",
        },
      }),
      country("ER", "Érythrée", "Asmara", {
        descriptions: {
          flag: "Un triangle rouge sépare le vert et le bleu ; la branche d’olivier dorée dans sa couronne rappelle le premier drapeau du pays, des années 1950.",
          capital:
            "Perchée à plus de 2 300 m, elle garde des bâtiments modernistes de l’époque italienne, dont une station-service en forme d’avion. Classée à l’Unesco.",
          location:
            "Pays sur la mer Rouge, au nord de l’Éthiopie, qu’il a privée d’accès à la mer en devenant indépendant en 1993.",
        },
      }),
      country("SS", "Soudan du Sud", [capital("Djouba", "Juba")], {
        descriptions: {
          flag: "Proche du drapeau kényan : noir du peuple, rouge du sang, vert de la terre, blanc de la paix ; le triangle bleu est le Nil, l’étoile dorée l’unité.",
          capital:
            "Port sur le Nil Blanc, elle est devenue capitale à l’indépendance du pays, en 2011, ce qui en fait l’une des plus jeunes capitales du monde.",
          location:
            "Pays enclavé entre l’Éthiopie, le Kenya, l’Ouganda, la RD Congo et la Centrafrique ; le Nil Blanc y forme les immenses marais du Sudd.",
        },
      }),
    ],
  },
  {
    id: "central-africa",
    title: "Afrique centrale",
    prerequisites: ["west-africa"],
    countries: [
      country("CM", "Cameroun", "Yaoundé", {
        descriptions: {
          flag: "Vert, rouge et jaune, couleurs panafricaines ; l’étoile jaune de l’unité, sur le rouge, le distingue du Sénégal, à l’étoile verte et aux couleurs dans un autre ordre.",
          capital:
            "Bâtie sur sept collines au cœur de la forêt, elle est la capitale politique, tandis que Douala, plus grande, est le grand port.",
          location:
            "Au fond du golfe de Guinée, entre le Nigeria et la Centrafrique ; on l’appelle « l’Afrique en miniature » pour ses paysages, du Sahel à la forêt.",
        },
      }),
      country("CD", "République démocratique du Congo", "Kinshasa", {
        alternativeNames: ["RDC", "RD Congo", "Congo-Kinshasa"],
        descriptions: {
          flag: "Le bleu ciel de la paix, l’étoile jaune d’un avenir radieux et la bande rouge bordée de jaune pour le sang des martyrs. Adopté en 2006.",
          capital:
            "Plus grande ville francophone du monde, elle s’appelait Léopoldville ; une autre capitale lui fait face, sur l’autre rive du fleuve.",
          location:
            "Immense pays au cœur de l’Afrique, traversé par l’équateur et par un grand fleuve ; il n’a qu’une étroite fenêtre sur l’Atlantique.",
        },
      }),
      country("CG", "Congo", "Brazzaville", {
        alternativeNames: ["République du Congo", "Congo-Brazzaville"],
        descriptions: {
          flag: "Une bande jaune en diagonale sépare le vert et le rouge, couleurs panafricaines. Remplacé sous le régime marxiste, il est revenu en 1991.",
          capital:
            "Capitale de la France libre en 1940, elle fait face à Kinshasa, sur l’autre rive du fleuve ; elle porte le nom d’un explorateur.",
          location:
            "Traversé par l’équateur, entre le Gabon, le Cameroun, la Centrafrique et un grand fleuve à l’est ; sa courte côte atlantique est autour de Pointe-Noire.",
        },
      }),
      country("GA", "Gabon", "Libreville", {
        descriptions: {
          flag: "Vert pour la forêt équatoriale, jaune pour le soleil et l’équateur qui traverse le pays, bleu pour la mer.",
          capital:
            "Fondée en 1849 par des captifs libérés d’un navire négrier, sur l’estuaire du Komo, face à l’Atlantique.",
          location:
            "Sur l’Atlantique, traversé par l’équateur, entre le Cameroun, la Guinée équatoriale et le Congo ; la forêt couvre près de 90 % du pays.",
        },
      }),
      country("TD", "Tchad", [capital("N’Djaména", "N'Djaména", "Ndjamena")], {
        descriptions: {
          flag: "Bleu, jaune et rouge en bandes verticales : il est presque identique au drapeau roumain, dont seul un bleu un peu plus foncé le distingue.",
          capital:
            "Appelée Fort-Lamy jusqu’en 1973, elle est au confluent du Chari et du Logone, juste en face du Cameroun.",
          location:
            "Grand pays enclavé, du Sahara au nord à la savane au sud, entre la Libye, le Soudan, la Centrafrique, le Cameroun, le Nigeria et le Niger.",
        },
      }),
      country("CF", "République centrafricaine", "Bangui", {
        alternativeNames: ["Centrafrique"],
        descriptions: {
          flag: "Le bleu, le blanc et le rouge de la France croisent le vert, le jaune et le rouge panafricains, pour l’amitié entre les peuples ; l’étoile jaune guide.",
          capital:
            "Bâtie au bord d’un fleuve, face à la RD Congo, c’est la seule grande ville du pays ; Bokassa s’y est fait couronner empereur en 1977.",
          location:
            "Pays enclavé au cœur du continent, entre le Tchad au nord, le Soudan et le Soudan du Sud à l’est, et les deux Congo au sud.",
        },
      }),
      // The government is moving from Malabo to Ciudad de la Paz, made capital in 2026.
      country("GQ", "Guinée équatoriale", [capital("Malabo"), capital("Ciudad de la Paz")], {
        descriptions: {
          flag: "Le triangle bleu figure la mer ; au centre, un fromager sous six étoiles, pour la partie continentale et les cinq îles du pays.",
          capital:
            "Sur l’île de Bioko, au pied d’un volcan, elle s’appelait Santa Isabel ; le gouvernement part vers une ville nouvelle sur le continent.",
          location:
            "Une partie continentale entre le Cameroun et le Gabon, et l’île de Bioko au large ; seul pays d’Afrique où l’espagnol est langue officielle.",
        },
      }),
      country("ST", "Sao Tomé-et-Principe", [capital("Sao Tomé", "São Tomé")], {
        alternativeNames: ["São Tomé-et-Príncipe"],
        descriptions: {
          flag: "Deux étoiles noires pour les deux îles, sur les couleurs panafricaines ; le triangle rouge rappelle la lutte pour l’indépendance, gagnée en 1975.",
          capital:
            "Ancien port du commerce du sucre puis du cacao, elle garde sa cathédrale et un fort portugais du XVIe siècle.",
          location:
            "Deux îles volcaniques au fond du golfe de Guinée, tout près de l’équateur, au large du Gabon.",
        },
      }),
    ],
  },
  {
    id: "indian-ocean",
    title: "Océan Indien",
    prerequisites: ["southern-africa"],
    countries: [
      country("MG", "Madagascar", [capital("Antananarivo", "Tananarive")], {
        descriptions: {
          flag: "Le blanc de la pureté, le rouge de l’ancien royaume merina et le vert des peuples de la côte ; adopté en 1958.",
          capital:
            "Son nom veut dire « la ville des mille », pour les mille guerriers qui la gardaient ; sur sa plus haute colline domine le Rova, palais des reines.",
          location:
            "Quatrième plus grande île du monde, dans l’océan Indien au large du Mozambique ; ses lémuriens ne vivent nulle part ailleurs.",
        },
      }),
      country("MU", "Maurice", [capital("Port-Louis")], {
        alternativeNames: ["Île Maurice"],
        descriptions: {
          flag: "Quatre bandes : rouge pour la lutte pour l’indépendance, bleu pour l’océan Indien, jaune pour la lumière, vert pour la végétation.",
          capital:
            "Fondée par les Français vers 1735, c’est le grand port de l’île ; l’Aapravasi Ghat, classé à l’Unesco, accueillait les travailleurs engagés venus d’Inde.",
          location:
            "Île volcanique de l’océan Indien, à l’est de Madagascar et à moins de 200 km de La Réunion ; c’était la seule patrie du dodo.",
        },
      }),
      country("SC", "Seychelles", "Victoria", {
        descriptions: {
          flag: "Cinq bandes en éventail, bleue, jaune, rouge, blanche et verte, qui partent du coin inférieur côté mât : un jeune pays qui avance vers l’avenir.",
          capital:
            "L’une des plus petites capitales du monde, sur l’île de Mahé ; sa petite tour de l’horloge est copiée sur celle de Vauxhall, à Londres.",
          location:
            "Archipel de 115 îles de granit et de corail dans l’océan Indien, au nord-est de Madagascar.",
        },
      }),
      country("KM", "Comores", "Moroni", {
        descriptions: {
          flag: "Les quatre bandes et les quatre étoiles du croissant figurent les quatre îles de l’archipel, Mayotte comprise, restée française ; le vert dit l’islam.",
          capital:
            "Au pied du Karthala, l’un des volcans les plus actifs du monde ; sa médina et sa vieille mosquée du Vendredi bordent le port.",
          location:
            "Archipel volcanique à l’entrée nord du canal du Mozambique, entre l’Afrique et Madagascar.",
        },
      }),
    ],
  },
];
