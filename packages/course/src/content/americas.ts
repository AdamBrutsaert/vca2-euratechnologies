import type { Lesson } from "../index.ts";
import { capital, country } from "./country.ts";

/** The Americas' Lessons, in Course order. Descriptions drafted for human review. */
export const americas: ReadonlyArray<Lesson> = [
  {
    id: "north-america",
    title: "Amérique du Nord",
    countries: [
      country("US", "États-Unis", capital("Washington", "Washington DC"), {
        alternativeNames: ["USA", "US", "États-Unis d’Amérique"],
        descriptions: {
          flag: "Treize bandes rouges et blanches pour les colonies fondatrices, et une étoile blanche par État sur le canton bleu : cinquante depuis 1960.",
          capital:
            "Ville fondée exprès pour être capitale, au bord du Potomac, dans un district fédéral qui n’appartient à aucun État.",
          location:
            "Au centre de l’Amérique du Nord, entre le Canada et le Mexique, de l’Atlantique au Pacifique ; l’Alaska et Hawaï en sont détachés.",
        },
      }),
      country("CA", "Canada", "Ottawa", {
        descriptions: {
          flag: "Une feuille d’érable rouge, emblème national, entre deux bandes rouges ; le rouge et le blanc sont les couleurs officielles. Adopté en 1965.",
          capital:
            "Choisie par la reine Victoria en 1857, entre villes anglophones et francophones ; l’hiver, son canal Rideau gelé devient une immense patinoire.",
          location:
            "Deuxième plus grand pays du monde, il couvre le nord de l’Amérique du Nord, au-dessus des États-Unis, entre Atlantique, Pacifique et Arctique.",
        },
      }),
      country("MX", "Mexique", capital("Mexico", "Mexico City", "Ciudad de México"), {
        descriptions: {
          flag: "Vert, blanc, rouge ; au centre, un aigle sur un cactus dévorant un serpent, le signe qui montra aux Aztèques où fonder leur ville.",
          capital:
            "Bâtie sur l’ancienne Tenochtitlan aztèque, au fond d’un lac asséché, elle s’enfonce lentement dans le sol. C’est l’une des plus grandes métropoles du monde.",
          location:
            "Au sud des États-Unis, il s’étire jusqu’au Guatemala et au Belize, entre Pacifique et Atlantique ; la péninsule du Yucatán pointe vers Cuba.",
        },
      }),
    ],
  },
  {
    id: "south-america",
    title: "Amérique du Sud",
    prerequisites: ["north-america"],
    countries: [
      country("BR", "Brésil", capital("Brasilia", "Brasília"), {
        descriptions: {
          flag: "Un globe bleu étoilé, le ciel de Rio le 15 novembre 1889, dans un losange jaune sur fond vert, barré de la devise « Ordem e Progresso ».",
          capital:
            "Construite en moins de quatre ans et inaugurée en 1960, son plan dessiné par Lúcio Costa évoque un avion ; Oscar Niemeyer en signa les bâtiments.",
          location:
            "Le plus grand pays d’Amérique du Sud, il en couvre près de la moitié et touche tous ses pays sauf le Chili et l’Équateur. L’Amazone le traverse.",
        },
      }),
      country("AR", "Argentine", "Buenos Aires", {
        descriptions: {
          flag: "Bandes bleu ciel et blanche, couleurs de la révolution de 1810, avec au centre le Soleil de Mai, visage solaire inca, que l’on retrouve sur le drapeau de l’Uruguay.",
          capital:
            "Surnommée le « Paris de l’Amérique du Sud », elle est le berceau du tango et borde le Río de la Plata, l’un des estuaires les plus larges du monde.",
          location:
            "Au sud-est de l’Amérique du Sud, de la Bolivie à la Terre de Feu, avec le Chili à l’ouest derrière les Andes ; l’Aconcagua en est le point culminant.",
        },
      }),
      country("CL", "Chili", capital("Santiago", "Santiago du Chili", "Santiago de Chile"), {
        descriptions: {
          flag: "Une étoile blanche sur un carré bleu, au-dessus du blanc et du rouge : le ciel, la neige des Andes et le sang versé pour l’indépendance.",
          capital:
            "Fondée par le conquistador Pedro de Valdivia en 1541, elle s’étend au pied des Andes enneigées, qui ferment l’horizon à l’est.",
          location:
            "Bande étroite de plus de 4 000 km entre les Andes et le Pacifique, du désert d’Atacama au cap Horn, voisine du Pérou, de la Bolivie et de l’Argentine.",
        },
      }),
      country("PE", "Pérou", "Lima", {
        descriptions: {
          flag: "Rouge, blanc, rouge en bandes verticales ; selon la légende, le général San Martín s’inspira de flamants aux ailes rouges et au poitrail blanc.",
          capital:
            "Fondée par Francisco Pizarro en 1535, surnommée la « Cité des rois », elle fut le cœur de la vice-royauté espagnole. Il n’y pleut presque jamais.",
          location:
            "Sur la côte pacifique de l’Amérique du Sud, entre l’Équateur et le Chili ; il partage le lac Titicaca avec la Bolivie et abrite le Machu Picchu.",
        },
      }),
      country("CO", "Colombie", "Bogota", {
        descriptions: {
          flag: "Jaune, bleu et rouge, le jaune occupant la moitié haute. L’Équateur et le Venezuela, issus du même État fondé par Bolívar, ont des couleurs proches.",
          capital:
            "Perchée à plus de 2 600 m dans les Andes, c’est l’une des capitales les plus hautes du monde ; son musée de l’Or garde des milliers de pièces précolombiennes.",
          location:
            "À l’angle nord-ouest de l’Amérique du Sud, seul pays du continent bordé à la fois par le Pacifique et la mer des Caraïbes ; il touche le Panama.",
        },
      }),
      country("VE", "Venezuela", "Caracas", {
        descriptions: {
          flag: "Jaune, bleu et rouge, avec un arc de huit étoiles : sept pour les provinces signataires de l’indépendance, la huitième voulue par Bolívar et ajoutée en 2006.",
          capital:
            "Ville natale de Simón Bolívar, elle s’étire dans une vallée étroite, séparée de la mer des Caraïbes par la montagne de l’Ávila.",
          location:
            "Sur la côte caraïbe de l’Amérique du Sud, entre la Colombie et le Guyana, au nord du Brésil ; il abrite le Salto Ángel, plus haute chute d’eau du monde.",
        },
      }),
      // Sucre is the constitutional capital; La Paz is the seat of government.
      country("BO", "Bolivie", [capital("Sucre"), capital("La Paz")], {
        descriptions: {
          flag: "Rouge, jaune et vert : le sang des héros, les richesses minérales et la fertilité des terres. Le blason montre le Cerro Rico, montagne d’argent de Potosí.",
          capital:
            "Deux villes se partagent ce rôle : l’une, coloniale et toute blanche, abrite la Cour suprême ; l’autre, siège du gouvernement, est perchée à plus de 3 600 m.",
          location:
            "Pays enclavé au cœur de l’Amérique du Sud, entre le Brésil, le Pérou, le Chili, l’Argentine et le Paraguay ; il abrite le salar d’Uyuni.",
        },
      }),
      country("EC", "Équateur", "Quito", {
        descriptions: {
          flag: "Jaune, bleu et rouge comme la Colombie, mais frappé d’un blason où un condor domine le volcan Chimborazo.",
          capital:
            "Perchée à 2 850 m sur les pentes du volcan Pichincha, elle possède l’un des centres historiques les mieux préservés d’Amérique latine.",
          location:
            "Sur la côte pacifique de l’Amérique du Sud, entre la Colombie et le Pérou, à cheval sur les deux hémisphères ; les îles Galápagos lui appartiennent.",
        },
      }),
      country("UY", "Uruguay", "Montevideo", {
        descriptions: {
          flag: "Neuf bandes blanches et bleues, une par département d’origine, et le Soleil de Mai dans le coin, comme sur le drapeau de l’Argentine.",
          capital:
            "Fondée par les Espagnols au XVIIIe siècle face à la colonie portugaise de Colonia, elle borde le Río de la Plata et rassemble plus d’un tiers des habitants.",
          location:
            "Petit pays entre le Brésil au nord et l’Argentine à l’ouest, dont un fleuve et le Río de la Plata le séparent ; il donne sur l’Atlantique.",
        },
      }),
      country("PY", "Paraguay", "Asuncion", {
        descriptions: {
          flag: "Rouge, blanc, bleu, avec un emblème différent sur chaque face : l’étoile de Mai au recto, un lion et un bonnet phrygien au verso, un cas presque unique.",
          capital:
            "Fondée en 1537, l’une des plus anciennes villes d’Amérique du Sud, elle servit de base pour fonder d’autres villes, dont Buenos Aires : la « mère des villes ».",
          location:
            "Pays enclavé d’Amérique du Sud, entre la Bolivie, le Brésil et l’Argentine ; il partage avec le Brésil le barrage d’Itaipu, l’un des plus puissants du monde.",
        },
      }),
      country("GY", "Guyana", "Georgetown", {
        descriptions: {
          flag: "La « flèche d’or » : un triangle jaune sur fond vert pour les richesses et les forêts, et un triangle rouge bordé de noir pour l’énergie du peuple.",
          capital:
            "Fondée par les Néerlandais puis renommée par les Britanniques, elle est sous le niveau de la mer, à l’abri d’une digue, avec de nombreuses maisons en bois.",
          location:
            "Sur la côte nord-est de l’Amérique du Sud, entre le Venezuela et le Suriname, au nord du Brésil ; c’est le seul pays anglophone du continent.",
        },
      }),
      country("SR", "Suriname", "Paramaribo", {
        alternativeNames: ["Surinam"],
        descriptions: {
          flag: "Bandes verte, blanche et rouge avec une étoile jaune au centre, symbole de l’unité de toutes ses communautés ; le vert dit la fertilité, le rouge le progrès.",
          capital:
            "Son centre colonial néerlandais en bois est classé au patrimoine mondial ; une grande mosquée et une synagogue s’y dressent côte à côte.",
          location:
            "Plus petit pays d’Amérique du Sud, entre le Guyana et la Guyane française, au nord du Brésil ; on y parle néerlandais.",
        },
      }),
    ],
  },
  {
    id: "central-america",
    title: "Amérique centrale",
    prerequisites: ["north-america"],
    countries: [
      country("GT", "Guatemala", capital("Guatemala", "Ciudad de Guatemala", "Guatemala City"), {
        descriptions: {
          flag: "Bleu ciel, blanc, bleu ciel comme ses voisins d’Amérique centrale, mais en bandes verticales, avec un quetzal, oiseau national, posé sur un parchemin.",
          capital:
            "Elle a remplacé en 1776 l’ancienne capitale, Antigua, ruinée par des séismes ; c’est aujourd’hui la plus grande ville d’Amérique centrale.",
          location:
            "Au sud du Mexique, ouvert sur le Pacifique et la mer des Caraïbes, il borde le Belize, le Honduras et le Salvador ; cœur de l’ancien monde maya.",
        },
      }),
      country("BZ", "Belize", "Belmopan", {
        descriptions: {
          flag: "Bleu bordé de rouge ; au centre, deux bûcherons encadrent un blason sous un acajou, base de l’économie forestière, dans une couronne de 50 feuilles.",
          capital:
            "Bâtie dans les terres après que l’ouragan Hattie eut ravagé l’ancienne capitale côtière en 1961 ; c’est l’une des plus petites capitales du continent.",
          location:
            "Sur la côte caraïbe de l’Amérique centrale, entre le Mexique et le Guatemala ; sa barrière de corail est la deuxième plus longue du monde.",
        },
      }),
      country("HN", "Honduras", "Tegucigalpa", {
        descriptions: {
          flag: "Bleu, blanc, bleu comme l’ancienne Fédération d’Amérique centrale, avec cinq étoiles bleues pour les cinq pays qui la composaient.",
          capital:
            "Ancienne ville minière d’argent nichée dans une vallée de montagnes ; son aéroport, Toncontín, a l’une des approches les plus délicates du monde.",
          location:
            "Au cœur de l’Amérique centrale, entre le Guatemala, le Salvador et le Nicaragua ; une longue côte caraïbe au nord, un étroit accès au Pacifique au sud.",
        },
      }),
      country("SV", "Salvador", "San Salvador", {
        alternativeNames: ["El Salvador"],
        descriptions: {
          flag: "Bleu, blanc, bleu des pays d’Amérique centrale, avec un blason où cinq volcans rappellent les cinq membres de l’ancienne fédération.",
          capital:
            "Bâtie au pied d’un volcan, elle a été plusieurs fois détruite par des séismes, au point que sa vallée est surnommée la « vallée des hamacs ».",
          location:
            "Plus petit pays d’Amérique centrale et seul sans côte caraïbe, il borde le Pacifique entre le Guatemala et le Honduras.",
        },
      }),
      country("NI", "Nicaragua", "Managua", {
        descriptions: {
          flag: "Bleu, blanc, bleu des pays d’Amérique centrale, avec un triangle où cinq volcans, un bonnet phrygien et un arc-en-ciel symbolisent l’union et la liberté.",
          capital:
            "Au bord d’un lac, elle fut presque rasée par le séisme de 1972 ; son centre n’a jamais été vraiment reconstruit et sa vieille cathédrale reste fermée.",
          location:
            "Le plus grand pays d’Amérique centrale, entre le Honduras et le Costa Rica, il borde les deux océans et abrite les deux plus grands lacs de la région.",
        },
      }),
      country("CR", "Costa Rica", "San José", {
        descriptions: {
          flag: "Bandes bleue, blanche, rouge, blanche et bleue : la bande rouge fut ajoutée en 1848, en hommage à la révolution française de cette année-là.",
          capital:
            "Ville perchée dans la Vallée centrale, elle doit son essor au café ; son Théâtre national fut financé au XIXe siècle par une taxe sur les exportations de café.",
          location:
            "Entre le Nicaragua et le Panama, il borde la mer des Caraïbes et le Pacifique ; le pays a supprimé son armée en 1948.",
        },
      }),
      country("PA", "Panama", capital("Panama", "Panama City", "Ciudad de Panamá"), {
        descriptions: {
          flag: "Quatre quartiers : deux blancs portant une étoile bleue et une rouge, un bleu et un rouge, pour les deux grands partis du pays réunis dans la paix.",
          capital:
            "Fondée en 1519, c’est la première ville européenne de la côte pacifique des Amériques ; les ruines de la ville d’origine font face à une forêt de gratte-ciel.",
          location:
            "Isthme étroit qui relie l’Amérique centrale à la Colombie, entre le Costa Rica et la Colombie ; un canal le traverse pour joindre l’Atlantique au Pacifique.",
        },
      }),
    ],
  },
  {
    id: "caribbean",
    title: "Caraïbes",
    prerequisites: ["central-america"],
    countries: [
      country("CU", "Cuba", capital("La Havane", "La Habana"), {
        descriptions: {
          flag: "Cinq bandes bleues et blanches et un triangle rouge à étoile blanche ; celui de Porto Rico a le même dessin, aux couleurs inversées.",
          capital:
            "Sa vieille ville coloniale est classée au patrimoine mondial ; de vieilles voitures américaines des années 1950 y roulent encore le long du Malecón.",
          location:
            "La plus grande île des Caraïbes, à environ 150 km au sud de la Floride, entre le golfe du Mexique et la mer des Caraïbes.",
        },
      }),
      country("JM", "Jamaïque", "Kingston", {
        descriptions: {
          flag: "Une croix de Saint-André jaune sépare des triangles verts et noirs : le soleil, la terre fertile et les épreuves surmontées. Il n’a ni rouge, ni blanc, ni bleu.",
          capital:
            "Elle possède l’un des plus grands ports naturels du monde, et c’est dans ses studios que le reggae est né à la fin des années 1960.",
          location:
            "Île des Grandes Antilles, au sud de Cuba et à l’ouest d’Haïti, dans la mer des Caraïbes.",
        },
      }),
      country("HT", "Haïti", "Port-au-Prince", {
        descriptions: {
          flag: "Bleu et rouge, nés selon la tradition du drapeau français dont on arracha le blanc en 1803 ; le blason porte un palmier coiffé d’un bonnet phrygien.",
          capital:
            "Fondée par les Français en 1749 au fond d’une grande baie, elle a été en grande partie détruite par le séisme de 2010.",
          location:
            "Occupe le tiers ouest de l’île d’Hispaniola, qu’il partage avec la République dominicaine, à l’est de Cuba.",
        },
      }),
      country("DO", "République dominicaine", capital("Saint-Domingue", "Santo Domingo"), {
        descriptions: {
          flag: "Une croix blanche sépare quatre rectangles bleus et rouges ; son blason porte une Bible ouverte, un cas unique parmi les drapeaux nationaux.",
          capital:
            "Fondée en 1496, c’est la plus ancienne ville européenne encore habitée des Amériques ; sa cathédrale est la première du continent.",
          location:
            "Occupe les deux tiers est de l’île d’Hispaniola, qu’il partage avec Haïti, entre Cuba et Porto Rico.",
        },
      }),
      country("BS", "Bahamas", "Nassau", {
        descriptions: {
          flag: "Un triangle noir, pour la force du peuple, pointe vers trois bandes : deux aigue-marine pour la mer et une jaune pour le sable des plages.",
          capital:
            "Ancien repaire de pirates comme Barbe Noire, elle accueille aujourd’hui les paquebots de croisière sur l’île de New Providence.",
          location:
            "Archipel de centaines d’îles dans l’Atlantique, au sud-est de la Floride et au nord de Cuba.",
        },
      }),
      country("BB", "Barbade", "Bridgetown", {
        descriptions: {
          flag: "Bleu, or, bleu pour la mer et le sable, avec au centre un trident brisé : celui de Britannia, symbole de la rupture avec le passé colonial.",
          capital:
            "Fondée par les Anglais en 1628, son centre historique et sa garnison sont classés au patrimoine mondial.",
          location:
            "L’île la plus orientale des Petites Antilles, isolée dans l’Atlantique à l’est de Saint-Vincent et de Sainte-Lucie.",
        },
      }),
      country("TT", "Trinité-et-Tobago", capital("Port-d’Espagne", "Port of Spain"), {
        descriptions: {
          flag: "Une diagonale noire bordée de blanc traverse un fond rouge : le soleil et le peuple, la mer, la terre et la détermination.",
          capital:
            "Port animé sur le golfe de Paria, elle accueille le plus grand carnaval des Caraïbes et a vu naître le steelpan, tambour taillé dans un baril d’acier.",
          location:
            "Deux îles au sud des Caraïbes, à quelques kilomètres des côtes du Venezuela ; la plus grande est la plus méridionale des Antilles.",
        },
      }),
      country("AG", "Antigua-et-Barbuda", "Saint John’s", {
        descriptions: {
          flag: "Un soleil levant jaune sur des bandes noire, bleue et blanche, dans un V rouge pour la victoire ; le noir rappelle les origines africaines du peuple.",
          capital:
            "Port principal de l’île, dominé par une cathédrale anglicane aux deux tours blanches, rebâtie après le séisme de 1843.",
          location:
            "Deux îles des Petites Antilles, à l’est de Saint-Christophe-et-Niévès et au nord de la Guadeloupe.",
        },
      }),
      country("DM", "Dominique", "Roseau", {
        descriptions: {
          flag: "Une croix jaune, noire et blanche porte un disque rouge où un perroquet sisserou, oiseau national, est entouré de dix étoiles vertes, une par paroisse.",
          capital:
            "Petite ville colorée de la côte sud-ouest, au pied de montagnes volcaniques couvertes de forêt tropicale.",
          location:
            "Île montagneuse des Petites Antilles, entre la Guadeloupe au nord et la Martinique au sud.",
        },
      }),
      country("GD", "Grenade", capital("Saint-Georges", "Saint George’s"), {
        descriptions: {
          flag: "Une bordure rouge à étoiles jaunes entoure des triangles jaunes et verts ; une noix de muscade rappelle l’épice qui a fait la réputation de l’île.",
          capital:
            "Son port en fer à cheval, au creux d’un ancien cratère, est bordé de maisons colorées aux toits de tuiles rouges ; une des plus belles baies des Caraïbes.",
          location:
            "Île la plus au sud des îles du Vent, au nord de Trinité-et-Tobago et au sud de Saint-Vincent-et-les-Grenadines.",
        },
      }),
      country("KN", "Saint-Christophe-et-Niévès", "Basseterre", {
        alternativeNames: ["Saint-Kitts-et-Nevis", "Saint-Kitts-et-Niévès"],
        descriptions: {
          flag: "Une diagonale noire bordée de jaune, portant deux étoiles blanches pour l’espoir et la liberté, sépare un triangle vert et un triangle rouge.",
          capital:
            "Fondée par les Français, elle a une place nommée « The Circus », inspirée de Piccadilly Circus à Londres, avec une horloge victorienne au centre.",
          location:
            "Deux îles des Petites Antilles, au nord-ouest d’Antigua ; c’est le plus petit pays des Amériques, en superficie comme en population.",
        },
      }),
      country("LC", "Sainte-Lucie", "Castries", {
        descriptions: {
          flag: "Sur fond bleu ciel, un triangle doré devant un triangle noir et blanc évoque deux pics volcaniques, les Pitons, qui se dressent au-dessus de la mer.",
          capital:
            "Port naturel en eau profonde de la côte nord-ouest ; ravagée par plusieurs incendies, dont celui de 1948, elle a été en grande partie reconstruite.",
          location:
            "Île volcanique des Petites Antilles, entre la Martinique au nord et Saint-Vincent au sud ; deux pics, les Pitons, dominent sa côte.",
        },
      }),
      country("VC", "Saint-Vincent-et-les-Grenadines", "Kingstown", {
        descriptions: {
          flag: "Bleu, or et vert en bandes verticales, avec trois losanges verts disposés en V : les « joyaux des Antilles ».",
          capital:
            "Port de la côte sud-ouest, dont le jardin botanique, fondé en 1765, est l’un des plus anciens de l’hémisphère occidental.",
          location:
            "Une île volcanique et un chapelet de petites îles des Petites Antilles, au sud de Sainte-Lucie et au nord de la Grenade.",
        },
      }),
    ],
  },
];
