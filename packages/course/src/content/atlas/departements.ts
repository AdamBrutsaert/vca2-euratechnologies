import { europeTag, franceTag, geographyTag, mapsTag } from "../../look.ts";
import { type AtlasCourse, type Seat } from "../../atlas.ts";
import { nouns, place } from "./place.ts";

/** A département: its number, name and préfecture, and the Description of each Fact. */
const departement = (
  number: string,
  name: string,
  prefecture: string | Seat,
  descriptions: { readonly location: string; readonly number: string; readonly capital: string },
  alternativeNames: ReadonlyArray<string> = [],
) =>
  place(`FR-${number}`, name, nouns.departement, {
    number,
    capital: prefecture,
    descriptions,
    alternativeNames,
  });

/**
 * The Départements français Course: the 101 départements, the five overseas
 * ones included, one Lesson per region, every Lesson open from the start.
 * Drafted for human review.
 */
export const departements: AtlasCourse = {
  id: "fr-departements",
  title: "Départements français",
  look: { icon: "map", tags: [geographyTag, mapsTag, franceTag, europeTag] },
  map: "fr-departements",
  factKinds: ["location", "number", "capital"],
  capitalNoun: nouns.prefecture,
  placesNoun: nouns.departement,
  lessons: [
    {
      id: "ile-de-france",
      title: "Île-de-France",
      places: [
        departement("75", "Paris", "Paris", {
          location:
            "Le plus petit département de France, mais le plus peuplé au kilomètre carré. Il est entouré par la « petite couronne » : Hauts-de-Seine, Seine-Saint-Denis et Val-de-Marne.",
          number:
            "Paris garde le 75 de l’ancien département de la Seine, rangé à la lettre S, découpé en 1968 en Paris et en trois départements autour.",
          capital:
            "Ville et département à la fois, Paris est sa propre préfecture. Le préfet de Paris est aussi celui de toute la région Île-de-France.",
        }),
        departement("92", "Hauts-de-Seine", "Nanterre", {
          location:
            "À l’ouest de Paris, dans une boucle de la Seine. On y trouve le quartier d’affaires de La Défense et sa Grande Arche.",
          number:
            "Les départements nés en 1968 autour de Paris ont reçu les numéros libres après le 90 : de l’Essonne (91) au Val-d’Oise (95), dans l’ordre alphabétique.",
          capital:
            "Ville universitaire au pied de La Défense, Nanterre est devenue préfecture en 1968, à la création du département.",
        }),
        departement("93", "Seine-Saint-Denis", "Bobigny", {
          location:
            "Au nord-est de Paris. Le Stade de France, à Saint-Denis, y a accueilli la Coupe du monde 1998 et les Jeux olympiques de 2024.",
          number:
            "Créé en 1968 comme ses voisins, il a reçu le 93, que beaucoup appellent le « neuf-trois ». Le chiffre est devenu un symbole de la banlieue.",
          capital:
            "Bobigny n’était qu’une commune de banlieue quand elle est devenue préfecture en 1968, plutôt que Saint-Denis, la ville la plus connue du département.",
        }),
        departement("94", "Val-de-Marne", "Créteil", {
          location:
            "Au sud-est de Paris, là où la Marne se jette dans la Seine. Il abrite le marché de Rungis, le plus grand marché de produits frais au monde.",
          number:
            "Le 94 suit le 93 dans l’ordre alphabétique des départements créés en 1968 autour de Paris : Seine-Saint-Denis, puis Val-de-Marne.",
          capital:
            "Créteil, ville nouvelle des années 1970, est connue pour son lac artificiel et ses immeubles « choux » aux balcons arrondis.",
        }),
        departement("77", "Seine-et-Marne", "Melun", {
          location:
            "Le plus grand département d’Île-de-France, à l’est de la région. On y trouve Disneyland Paris et le château de Fontainebleau.",
          number:
            "Seine-et-Marne arrive après Seine-Maritime (76) et avant Yvelines (78) : son 77 vient de l’ordre alphabétique.",
          capital:
            "Bâtie sur une île de la Seine comme Paris, Melun a donné son nom à un brie célèbre, cousin du brie de Meaux.",
        }),
        departement("78", "Yvelines", "Versailles", {
          location:
            "À l’ouest de l’Île-de-France, couvert de forêts comme celle de Rambouillet. Son nom vient de l’ancienne forêt d’Yveline.",
          number:
            "Les Yvelines ont repris en 1968 le 78 de l’ancienne Seine-et-Oise, partagée entre elles, l’Essonne et le Val-d’Oise.",
          capital:
            "Louis XIV y a fait bâtir son château, où la cour s’installe en 1682. Versailles a été la capitale du royaume jusqu’à la Révolution.",
        }),
        departement("91", "Essonne", "Évry-Courcouronnes", {
          location:
            "Au sud de Paris, traversé par la rivière qui lui donne son nom. Le plateau de Saclay y réunit grandes écoles et laboratoires.",
          number:
            "Le 91 est le premier des numéros donnés en 1968 aux nouveaux départements d’Île-de-France, Essonne venant en tête de l’alphabet.",
          capital:
            "Évry, ville nouvelle bâtie dans les années 1970, a fusionné en 2019 avec Courcouronnes. Elle a la seule cathédrale construite en France au XXe siècle.",
        }),
        departement("95", "Val-d’Oise", "Cergy", {
          location:
            "Au nord-ouest de Paris, le long de l’Oise. L’aéroport de Roissy-Charles-de-Gaulle est en partie sur son territoire.",
          number:
            "Dernier des départements créés en 1968 autour de Paris, le Val-d’Oise a reçu le dernier numéro de la série, le 95.",
          capital:
            "Cergy est le cœur de la ville nouvelle de Cergy-Pontoise, bâtie à partir des années 1970 dans une boucle de l’Oise.",
        }),
      ],
    },
    {
      id: "hauts-de-france",
      title: "Hauts-de-France",
      places: [
        departement("59", "Nord", "Lille", {
          location:
            "Tout au nord de la France, le long de la frontière belge et de la mer du Nord. C’est le département le plus peuplé du pays.",
          number:
            "Nord tombe entre Nièvre (58) et Oise (60) dans l’ordre alphabétique. Le « 59-62 » désigne souvent tout l’ancien bassin minier, avec le Pas-de-Calais.",
          capital:
            "Capitale des Flandres, Lille est célèbre pour sa grande braderie de septembre et ses moules-frites. L’Eurostar la relie à Londres.",
        }),
        departement("62", "Pas-de-Calais", "Arras", {
          location:
            "Il fait face à l’Angleterre, de l’autre côté du détroit qui lui donne son nom. Le tunnel sous la Manche part de Coquelles, près de Calais.",
          number:
            "Pas-de-Calais vient juste après Orne (61) dans l’ordre alphabétique, d’où son 62.",
          capital:
            "Arras est connue pour ses deux grandes places bordées de maisons flamandes à pignons, et pour son beffroi classé à l’UNESCO.",
        }),
        departement("80", "Somme", "Amiens", {
          location:
            "Traversé par le fleuve du même nom, qui se jette dans la Manche par la baie de Somme, où vivent des phoques.",
          number:
            "Somme suit Deux-Sèvres (79), rangé à « Sèvres », et précède Tarn (81) dans l’ordre alphabétique.",
          capital:
            "Amiens a la plus grande cathédrale gothique de France. Jules Verne y a vécu et en a été conseiller municipal.",
        }),
        departement("60", "Oise", "Beauvais", {
          location:
            "Au nord de l’Île-de-France, couvert de forêts comme celles de Compiègne et de Chantilly, célèbre pour son château et sa crème.",
          number:
            "Oise vient après Nord (59) dans l’alphabet, d’où son 60. Ses voisins du sud ont pris leurs numéros bien plus tard, en 1968.",
          capital:
            "Beauvais a voulu bâtir la plus haute cathédrale gothique du monde : son chœur culmine à 48 mètres, mais la nef n’a jamais été construite.",
        }),
        departement("02", "Aisne", "Laon", {
          location:
            "À l’est de la région, touchant la Belgique au nord. Le Chemin des Dames y a été le théâtre de terribles combats en 1917.",
          number:
            "Aisne arrive juste après Ain (01) dans l’ordre alphabétique : c’est le deuxième département de la liste.",
          capital:
            "Perchée sur une butte, Laon domine la plaine. Elle a été la capitale des derniers rois carolingiens, au Xe siècle.",
        }),
      ],
    },
    {
      id: "grand-est",
      title: "Grand Est",
      places: [
        departement("67", "Bas-Rhin", "Strasbourg", {
          location:
            "Au nord de l’Alsace, le long du Rhin et de la frontière allemande. Il forme depuis 2021 la Collectivité européenne d’Alsace avec le Haut-Rhin.",
          number:
            "Rangé à « Rhin (Bas-) », il s’est retrouvé à la lettre R, entre Pyrénées-Orientales (66) et Haut-Rhin (68).",
          capital:
            "Strasbourg accueille le Parlement européen et le Conseil de l’Europe. Son marché de Noël est l’un des plus anciens d’Europe.",
        }),
        departement("68", "Haut-Rhin", "Colmar", {
          location:
            "Au sud de l’Alsace, il touche l’Allemagne et la Suisse. Ses collines sont couvertes de vignes, au pied des Vosges.",
          number:
            "« Rhin (Haut-) » suit « Rhin (Bas-) » dans l’ordre alphabétique : le Haut-Rhin a donc le 68, juste après le 67.",
          capital:
            "Colmar et ses maisons à colombages au bord de l’eau, dans le quartier de la Petite Venise. Bartholdi, le sculpteur de la statue de la Liberté, y est né.",
        }),
        departement("57", "Moselle", "Metz", {
          location:
            "En Lorraine, il touche l’Allemagne et le Luxembourg. Annexé par l’Allemagne de 1871 à 1918, il en garde quelques lois particulières.",
          number: "Moselle suit Morbihan (56) et précède Nièvre (58) dans l’ordre alphabétique.",
          capital:
            "Metz, au confluent de la Moselle et de la Seille, a une cathédrale aux immenses vitraux et une antenne du Centre Pompidou.",
        }),
        departement("54", "Meurthe-et-Moselle", "Nancy", {
          location:
            "En Lorraine, en forme de longue bande du Luxembourg aux Vosges. Il est né en 1871 de ce qui restait de la Meurthe et de la Moselle.",
          number:
            "Il a pris la place de l’ancienne Meurthe dans l’alphabet, juste après Mayenne (53), d’où son 54.",
          capital:
            "Nancy est célèbre pour la place Stanislas, aux grilles dorées, et pour l’École de Nancy, berceau de l’Art nouveau.",
        }),
        departement("55", "Meuse", "Bar-le-Duc", {
          location:
            "En Lorraine, traversé par la Meuse. La bataille de Verdun, en 1916, y a fait plus de 300 000 morts.",
          number:
            "Meuse suit Meurthe-et-Moselle (54) et précède Morbihan (56) dans l’ordre alphabétique.",
          capital:
            "Bar-le-Duc est célèbre pour sa confiture de groseilles épépinées à la plume d’oie, un savoir-faire unique.",
        }),
        departement("88", "Vosges", "Épinal", {
          location:
            "Au sud de la Lorraine, sur le versant ouest du massif du même nom. Ses forêts et ses lacs comme Gérardmer attirent les promeneurs.",
          number:
            "Vosges suit Haute-Vienne (87) et précède Yonne (89) dans l’alphabet, d’où son 88.",
          capital:
            "Épinal a donné son nom à des images populaires aux couleurs vives, imprimées depuis 1796. Une « image d’Épinal » est une vision naïve des choses.",
        }),
        departement("51", "Marne", "Châlons-en-Champagne", {
          location:
            "En Champagne, traversé par la rivière Marne. Ses coteaux autour de Reims et d’Épernay produisent le champagne.",
          number: "Marne suit Manche (50) et précède Haute-Marne (52) dans l’ordre alphabétique.",
          capital:
            "Ce n’est pas Reims, la plus grande ville, mais Châlons qui est préfecture. Elle s’appelait Châlons-sur-Marne jusqu’en 1998.",
        }),
        departement("08", "Ardennes", "Charleville-Mézières", {
          location:
            "Tout au nord de la région, avançant en pointe dans la Belgique. Ses forêts sombres entourent les méandres de la Meuse.",
          number:
            "Ardennes arrive après Ardèche (07) dans l’alphabet : les deux départements se suivent alors qu’ils sont très loin l’un de l’autre.",
          capital:
            "Arthur Rimbaud y est né en 1854. La ville accueille aussi un grand festival mondial des théâtres de marionnettes.",
        }),
        departement("10", "Aube", "Troyes", {
          location:
            "Au sud de la Champagne, traversé par la Seine et l’Aube. Ses grands lacs servent à protéger Paris des crues de la Seine.",
          number:
            "Aube suit Ariège (09) et précède Aude (11) : trois départements du sud et du nord mêlés par l’alphabet.",
          capital:
            "Troyes, au centre-ville en forme de bouchon de champagne, garde de nombreuses maisons à pans de bois du XVIe siècle.",
        }),
        departement("52", "Haute-Marne", "Chaumont", {
          location:
            "Au sud de la Champagne, là où naissent la Marne et la Meuse. Le général de Gaulle vivait à Colombey-les-Deux-Églises.",
          number:
            "Rangée à « Marne (Haute-) », elle suit directement la Marne (51) dans l’ordre alphabétique.",
          capital:
            "Chaumont est connue pour son viaduc ferroviaire de 600 mètres et pour son festival international de l’affiche et du graphisme.",
        }),
      ],
    },
    {
      id: "normandie",
      title: "Normandie",
      places: [
        departement("76", "Seine-Maritime", "Rouen", {
          location:
            "Au nord de la Normandie, le long de la Manche. Ses falaises de craie blanche, comme celles d’Étretat, plongent dans la mer.",
          number:
            "Appelé Seine-Inférieure jusqu’en 1955, il a gardé le 76, entre Paris (75) et Seine-et-Marne (77).",
          capital:
            "Jeanne d’Arc y a été brûlée en 1431. Monet a peint sa cathédrale plus de trente fois, à toutes les heures du jour.",
        }),
        departement("14", "Calvados", "Caen", {
          location:
            "Au centre de la côte normande. Ses plages ont vu le Débarquement allié du 6 juin 1944, comme Omaha Beach ou Juno Beach.",
          number:
            "Calvados suit Bouches-du-Rhône (13) et précède Cantal (15) dans l’ordre alphabétique.",
          capital:
            "Guillaume le Conquérant y a fait bâtir un château et deux abbayes. La ville a été en grande partie détruite en 1944.",
        }),
        departement("50", "Manche", "Saint-Lô", {
          location:
            "À l’ouest de la Normandie, le long de la mer qui lui donne son nom. Le Mont-Saint-Michel est à sa pointe sud.",
          number:
            "Manche suit Maine-et-Loire (49) et précède Marne (51) : le 50, pile au milieu de la liste métropolitaine.",
          capital:
            "Détruite à 95 % en 1944, Saint-Lô a été surnommée la « capitale des ruines ». On y élève de célèbres chevaux au haras national.",
        }),
        departement("27", "Eure", "Évreux", {
          location:
            "À l’est de la Normandie, au bord de l’Île-de-France. Monet a créé son jardin aux nymphéas à Giverny.",
          number:
            "Eure précède Eure-et-Loir (28) dans l’ordre alphabétique : deux voisins aux noms presque identiques.",
          capital:
            "Évreux a une cathédrale construite du XIIe au XVIIe siècle, réputée pour ses vitraux.",
        }),
        departement("61", "Orne", "Alençon", {
          location:
            "Au sud de la Normandie, le pays des haras et des pommiers. Le camembert vient d’un petit village de l’Orne.",
          number: "Orne suit Oise (60) et précède Pas-de-Calais (62) dans l’ordre alphabétique.",
          capital:
            "Alençon est célèbre pour sa dentelle à l’aiguille, inscrite au patrimoine de l’UNESCO.",
        }),
      ],
    },
    {
      id: "bretagne",
      title: "Bretagne",
      places: [
        departement("29", "Finistère", "Quimper", {
          location:
            "La pointe ouest de la Bretagne, et de la France. Son nom vient du latin finis terrae, « la fin de la terre ».",
          number:
            "Finistère suit Eure-et-Loir (28) et précède Gard (30) dans l’ordre alphabétique.",
          capital:
            "Quimper, au confluent de l’Odet et du Steir, est réputée pour ses faïences peintes et son festival de Cornouaille.",
        }),
        departement("35", "Ille-et-Vilaine", "Rennes", {
          location:
            "À l’est de la Bretagne, du nom des deux rivières qui se rejoignent à Rennes. Saint-Malo, la cité corsaire, est sur sa côte.",
          number:
            "Ille-et-Vilaine suit Hérault (34) et précède Indre (36) dans l’ordre alphabétique.",
          capital:
            "Capitale de la Bretagne, Rennes a été ravagée par un grand incendie en 1720 et reconstruite en pierre. Son marché des Lices est l’un des plus grands de France.",
        }),
        departement("22", "Côtes-d’Armor", "Saint-Brieuc", {
          location:
            "Au nord de la Bretagne, sur la Manche. Sa côte de Granit rose, aux rochers aux formes étranges, est célèbre.",
          number:
            "Appelé Côtes-du-Nord jusqu’en 1990, il a gardé le 22 qu’il avait à la lettre C, entre Côte-d’Or (21) et Creuse (23).",
          capital:
            "Saint-Brieuc doit son nom à un moine gallois venu au Ve siècle. Elle donne sur une grande baie aux marées impressionnantes.",
        }),
        departement("56", "Morbihan", "Vannes", {
          location:
            "Au sud de la Bretagne. Son golfe compte une quarantaine d’îles, et Carnac ses milliers de menhirs alignés.",
          number: "Morbihan suit Meuse (55) et précède Moselle (57) dans l’ordre alphabétique.",
          capital:
            "Vannes garde ses remparts et ses jardins, au fond du golfe du Morbihan. Son nom en breton, Gwened, rappelle le peuple gaulois des Vénètes.",
        }),
      ],
    },
    {
      id: "pays-de-la-loire",
      title: "Pays de la Loire",
      places: [
        departement("44", "Loire-Atlantique", "Nantes", {
          location:
            "Là où la Loire se jette dans l’océan Atlantique. Saint-Nazaire y construit d’immenses paquebots.",
          number:
            "Appelée Loire-Inférieure jusqu’en 1957, elle a gardé le 44, entre Haute-Loire (43) et Loiret (45).",
          capital:
            "Ancienne capitale des ducs de Bretagne, Nantes est célèbre pour son château et son grand éléphant mécanique.",
        }),
        departement("49", "Maine-et-Loire", "Angers", {
          location:
            "Traversé par la Loire, il est réputé pour ses vins et ses châteaux. Saumur y abrite le Cadre noir, une école d’équitation.",
          number:
            "Maine-et-Loire suit Lozère (48) et précède Manche (50) dans l’ordre alphabétique.",
          capital:
            "Le château d’Angers, aux dix-sept tours, abrite la tapisserie de l’Apocalypse, longue de plus de 100 mètres.",
        }),
        departement("72", "Sarthe", "Le Mans", {
          location:
            "À l’est de la région, traversé par la rivière Sarthe. Il est célèbre pour ses rillettes.",
          number:
            "Sarthe suit Saône-et-Loire (71) et précède Savoie (73) dans l’ordre alphabétique.",
          capital:
            "Le Mans accueille chaque année les 24 Heures du Mans, une course automobile d’endurance qui dure un jour et une nuit.",
        }),
        departement("53", "Mayenne", "Laval", {
          location:
            "Au nord-ouest de la région, au bord de la Bretagne et de la Normandie, traversé du nord au sud par la rivière Mayenne.",
          number:
            "Mayenne suit Haute-Marne (52) et précède Meurthe-et-Moselle (54) dans l’ordre alphabétique.",
          capital:
            "Laval, au pied de son vieux château, a vu naître Alfred Jarry, l’auteur d’Ubu roi, et le peintre Henri Rousseau, dit le Douanier.",
        }),
        departement("85", "Vendée", "La Roche-sur-Yon", {
          location:
            "Au sud de la région, sur l’Atlantique. Il abrite le parc du Puy du Fou et le départ de la course à la voile du Vendée Globe.",
          number: "Vendée suit Vaucluse (84) et précède Vienne (86) dans l’ordre alphabétique.",
          capital:
            "La Roche-sur-Yon a été rebâtie par Napoléon en 1804 sur un plan en damier. Elle s’est appelée Napoléon-Vendée, puis Bourbon-Vendée.",
        }),
      ],
    },
    {
      id: "centre-val-de-loire",
      title: "Centre-Val de Loire",
      places: [
        departement("45", "Loiret", "Orléans", {
          location:
            "Au nord de la région, dans la grande boucle de la Loire. Le Loiret, petite rivière qui lui donne son nom, se jette dans le fleuve.",
          number:
            "Loiret suit Loire-Atlantique (44) et précède Lot (46) dans l’ordre alphabétique.",
          capital:
            "Jeanne d’Arc a libéré Orléans des Anglais en 1429, d’où son surnom de « Pucelle d’Orléans ». La ville la fête chaque mois de mai.",
        }),
        departement("37", "Indre-et-Loire", "Tours", {
          location:
            "Au cœur des châteaux de la Loire, comme Chenonceau, bâti au-dessus du Cher, et Amboise, où repose Léonard de Vinci.",
          number: "Indre-et-Loire suit Indre (36) et précède Isère (38) dans l’ordre alphabétique.",
          capital:
            "Tours, au bord de la Loire, est réputée pour parler le français le plus pur. Saint Martin y a été évêque au IVe siècle.",
        }),
        departement("18", "Cher", "Bourges", {
          location:
            "Au sud de la région, il abrite le centre géographique de la France métropolitaine, que plusieurs de ses villages se disputent.",
          number:
            "Cher suit Charente-Maritime (17) et précède Corrèze (19) dans l’ordre alphabétique.",
          capital:
            "Bourges a une immense cathédrale gothique et le palais de Jacques Cœur, riche marchand du XVe siècle. Son festival du Printemps est célèbre.",
        }),
        departement("28", "Eure-et-Loir", "Chartres", {
          location:
            "Au nord de la région, couvert par les champs de blé de la Beauce, le « grenier à blé » de la France.",
          number:
            "Eure-et-Loir suit Eure (27) et précède Finistère (29) dans l’ordre alphabétique.",
          capital:
            "La cathédrale de Chartres est célèbre pour ses vitraux au bleu profond et son labyrinthe tracé au sol, que suivaient les pèlerins.",
        }),
        departement("36", "Indre", "Châteauroux", {
          location:
            "Au sud de la région, le Berry de George Sand, qui vivait dans sa maison de Nohant.",
          number:
            "Indre suit Ille-et-Vilaine (35) et précède Indre-et-Loire (37) dans l’ordre alphabétique.",
          capital:
            "Châteauroux est née autour d’un château fondé au Xe siècle par un seigneur nommé Raoul, d’où le nom « Château-Raoul ».",
        }),
        departement("41", "Loir-et-Cher", "Blois", {
          location:
            "À l’ouest de la région, traversé par la Loire. Le château de Chambord, aux 282 cheminées, est en pleine forêt.",
          number: "Loir-et-Cher suit Landes (40) et précède Loire (42) dans l’ordre alphabétique.",
          capital:
            "Le château de Blois a été une résidence royale : on y voit des ailes de quatre époques et un célèbre escalier en spirale.",
        }),
      ],
    },
    {
      id: "bourgogne-franche-comte",
      title: "Bourgogne-Franche-Comté",
      places: [
        departement("21", "Côte-d’Or", "Dijon", {
          location:
            "Au cœur de la Bourgogne. Sa « côte », une ligne de collines couvertes de vignes, devient dorée à l’automne, d’où son nom, dit-on.",
          number:
            "Côte-d’Or suit Corse (20, avant la séparation de 1976) et précède Côtes-d’Armor (22) dans l’ordre alphabétique.",
          capital:
            "Dijon, ancienne capitale des ducs de Bourgogne, est célèbre pour sa moutarde et son pain d’épices.",
        }),
        departement("25", "Doubs", "Besançon", {
          location:
            "Le long de la frontière suisse et du massif du Jura. Il est connu pour son fromage, le comté, et pour l’horlogerie.",
          number: "Doubs suit Dordogne (24) et précède Drôme (26) dans l’ordre alphabétique.",
          capital:
            "Besançon est blottie dans une boucle du Doubs, gardée par une citadelle de Vauban. Victor Hugo y est né.",
        }),
        departement("39", "Jura", "Lons-le-Saunier", {
          location:
            "Il porte le nom du massif dont les reliefs, plissés comme des vagues, ont donné leur nom à une période de la Terre : le Jurassique.",
          number: "Jura suit Isère (38) et précède Landes (40) dans l’ordre alphabétique.",
          capital:
            "Lons-le-Saunier doit son nom à ses sources salées. Rouget de Lisle, l’auteur de La Marseillaise, y est né.",
        }),
        departement("58", "Nièvre", "Nevers", {
          location: "À l’ouest de la Bourgogne, entre la Loire et le massif boisé du Morvan.",
          number: "Nièvre suit Moselle (57) et précède Nord (59) dans l’ordre alphabétique.",
          capital:
            "Nevers est réputée pour sa faïence bleue et blanche. Le corps de sainte Bernadette de Lourdes y repose.",
        }),
        departement("70", "Haute-Saône", "Vesoul", {
          location: "Au nord de la Franche-Comté, au pied des Vosges, traversé par la Saône.",
          number:
            "Rangée à « Saône (Haute-) », elle précède Saône-et-Loire (71) dans l’ordre alphabétique.",
          capital:
            "Jacques Brel a rendu Vesoul célèbre avec sa chanson de 1968 : « T’as voulu voir Vesoul, et on a vu Vesoul ».",
        }),
        departement("71", "Saône-et-Loire", "Mâcon", {
          location:
            "Au sud de la Bourgogne, entre la Saône et la Loire. L’abbaye de Cluny y a été la plus grande église du monde chrétien.",
          number:
            "Saône-et-Loire suit Haute-Saône (70) et précède Sarthe (72) dans l’ordre alphabétique.",
          capital:
            "Mâcon, sur la Saône, a vu naître le poète Alphonse de Lamartine. On y fait des vins blancs réputés.",
        }),
        departement("89", "Yonne", "Auxerre", {
          location:
            "Au nord de la Bourgogne, traversé par la rivière Yonne. Son vignoble de Chablis donne un vin blanc célèbre.",
          number:
            "Yonne est le dernier dans l’ordre alphabétique : seuls des départements créés plus tard ont des numéros après lui.",
          capital:
            "Auxerre, sur l’Yonne, est connue pour sa cathédrale gothique et son club de football, champion de France en 1996.",
        }),
        departement("90", "Territoire de Belfort", "Belfort", {
          location:
            "Un tout petit département, coincé entre les Vosges et le Jura. C’est le seul morceau de l’Alsace resté français en 1871.",
          number:
            "Né après 1871 de ce qui restait du Haut-Rhin, il a reçu le premier numéro libre après Yonne (89) : le 90.",
          capital:
            "Le Lion de Belfort, sculpté par Bartholdi dans la falaise, rappelle la résistance de la ville pendant le siège de 1870-1871.",
        }),
      ],
    },
    {
      id: "nouvelle-aquitaine",
      title: "Nouvelle-Aquitaine",
      places: [
        departement("33", "Gironde", "Bordeaux", {
          location:
            "Le plus grand département de la France métropolitaine, le long de l’Atlantique. La dune du Pilat y est la plus haute d’Europe.",
          number:
            "Gironde suit Gers (32) et précède Hérault (34) dans l’ordre alphabétique. Il s’est appelé Bec-d’Ambès sous la Révolution.",
          capital:
            "Bordeaux, port sur la Garonne, est la capitale mondiale du vin. Sa place de la Bourse se reflète dans un immense miroir d’eau.",
        }),
        departement("64", "Pyrénées-Atlantiques", "Pau", {
          location:
            "Tout au sud-ouest, entre l’Atlantique, les Pyrénées et l’Espagne. Il réunit le Pays basque et le Béarn.",
          number:
            "Appelé Basses-Pyrénées jusqu’en 1969, il a gardé le 64, entre Puy-de-Dôme (63) et Hautes-Pyrénées (65).",
          capital:
            "Henri IV est né au château de Pau en 1553. Son boulevard des Pyrénées offre une vue sur toute la chaîne de montagnes.",
        }),
        departement("40", "Landes", "Mont-de-Marsan", {
          location:
            "Au sud-ouest, couvert par la plus grande forêt de pins d’Europe, plantée au XIXe siècle sur des marais.",
          number: "Landes suit Jura (39) et précède Loir-et-Cher (41) dans l’ordre alphabétique.",
          capital:
            "Mont-de-Marsan est au confluent de la Douze et du Midou, qui forment ensemble la Midouze.",
        }),
        departement("47", "Lot-et-Garonne", "Agen", {
          location:
            "Au sud-est de la région, traversé par la Garonne et le Lot. Ses vergers donnent les pruneaux d’Agen.",
          number: "Lot-et-Garonne suit Lot (46) et précède Lozère (48) dans l’ordre alphabétique.",
          capital:
            "Agen est la capitale du pruneau. Un pont-canal y fait passer le canal latéral à la Garonne au-dessus du fleuve.",
        }),
        departement("24", "Dordogne", "Périgueux", {
          location:
            "Le Périgord, terre de châteaux et de grottes ornées, comme celle de Lascaux, peinte il y a environ 20 000 ans.",
          number: "Dordogne suit Creuse (23) et précède Doubs (25) dans l’ordre alphabétique.",
          capital:
            "Périgueux, l’ancienne Vesunna romaine, a une cathédrale à coupoles qui a inspiré le Sacré-Cœur de Paris.",
        }),
        departement("17", "Charente-Maritime", "La Rochelle", {
          location:
            "Sur l’Atlantique, avec les îles de Ré et d’Oléron. Le fort Boyard se dresse en mer, tout près d’Oléron.",
          number:
            "Appelée Charente-Inférieure jusqu’en 1941, elle a gardé le 17, juste après la Charente (16).",
          capital:
            "Le vieux port de La Rochelle est gardé par deux tours médiévales. La ville a été un bastion protestant assiégé par Richelieu.",
        }),
        departement("16", "Charente", "Angoulême", {
          location:
            "Traversé par le fleuve Charente, il est le pays du cognac, une eau-de-vie de vin vieillie en fût de chêne.",
          number:
            "Charente suit Cantal (15) et précède Charente-Maritime (17) dans l’ordre alphabétique.",
          capital:
            "Angoulême accueille chaque hiver le plus grand festival de bande dessinée d’Europe. Des fresques de BD ornent ses murs.",
        }),
        departement("79", "Deux-Sèvres", "Niort", {
          location:
            "Au nord de la région. Le Marais poitevin, la « Venise verte », s’y parcourt en barque sur des canaux.",
          number:
            "Rangé à « Sèvres (Deux-) », il suit les Yvelines (78), qui ont pris la place de Seine-et-Oise, et précède Somme (80).",
          capital:
            "Niort est la capitale des mutuelles d’assurance, nées ici au XXe siècle. Son donjon domine la Sèvre niortaise.",
        }),
        departement("86", "Vienne", "Poitiers", {
          location:
            "Au nord-est de la région, traversé par la Vienne. Le parc du Futuroscope est près de Poitiers.",
          number: "Vienne suit Vendée (85) et précède Haute-Vienne (87) dans l’ordre alphabétique.",
          capital:
            "Charles Martel y a arrêté une armée venue d’Espagne en 732, lors de la bataille de Poitiers.",
        }),
        departement("87", "Haute-Vienne", "Limoges", {
          location:
            "Au cœur du Limousin, traversé par la Vienne. Oradour-sur-Glane, village martyr de 1944, a été gardé en ruines.",
          number:
            "Rangée à « Vienne (Haute-) », elle suit directement la Vienne (86) dans l’ordre alphabétique.",
          capital:
            "Limoges est la capitale de la porcelaine depuis la découverte de kaolin, une argile blanche, tout près, au XVIIIe siècle.",
        }),
        departement("19", "Corrèze", "Tulle", {
          location:
            "À l’est de la région, entre le Limousin et l’Auvergne. Ses villages en pierre rouge, comme Collonges-la-Rouge, sont célèbres.",
          number:
            "Corrèze suit Cher (18) dans l’alphabet ; le 20 qui la suivait était celui de la Corse.",
          capital:
            "Tulle a donné son nom au tulle, un tissu léger fait d’un fin réseau de mailles.",
        }),
        departement("23", "Creuse", "Guéret", {
          location:
            "Au nord-est du Limousin, un des départements les moins peuplés. Ses maçons partaient autrefois bâtir Paris.",
          number:
            "Creuse suit Côtes-d’Armor (22) et précède Dordogne (24) dans l’ordre alphabétique.",
          capital:
            "Guéret, au pied des monts de Guéret, a tout près un parc où vivent des loups en semi-liberté.",
        }),
      ],
    },
    {
      id: "occitanie",
      title: "Occitanie",
      places: [
        departement("31", "Haute-Garonne", "Toulouse", {
          location:
            "Il s’étire de Toulouse jusqu’aux Pyrénées et à l’Espagne, le long de la Garonne, qui y entre depuis l’Espagne.",
          number:
            "Rangée à « Garonne (Haute-) », elle suit Gard (30) et précède Gers (32) dans l’ordre alphabétique.",
          capital:
            "Toulouse, la « Ville rose » pour ses briques, est la capitale européenne de l’aéronautique : l’Airbus y est assemblé.",
        }),
        departement("34", "Hérault", "Montpellier", {
          location:
            "Sur la Méditerranée, entre étangs et vignes. Sète y est bâtie sur une île entre la mer et l’étang de Thau.",
          number:
            "Hérault suit Gironde (33) et précède Ille-et-Vilaine (35) dans l’ordre alphabétique.",
          capital:
            "Montpellier a la plus ancienne faculté de médecine du monde encore en activité, fondée au XIIIe siècle.",
        }),
        departement("30", "Gard", "Nîmes", {
          location:
            "À l’est de la région, au bord du Rhône. Le pont du Gard, aqueduc romain, y enjambe le Gardon.",
          number:
            "Gard suit Finistère (29) et précède Haute-Garonne (31) dans l’ordre alphabétique.",
          capital:
            "Nîmes a des arènes romaines encore utilisées et la Maison carrée, un temple antique intact. Le denim viendrait « de Nîmes ».",
        }),
        departement("66", "Pyrénées-Orientales", "Perpignan", {
          location:
            "Tout au sud, entre les Pyrénées, la Méditerranée et l’Espagne. C’est la Catalogne française.",
          number:
            "Pyrénées-Orientales suit Hautes-Pyrénées (65) et précède Bas-Rhin (67) dans l’ordre alphabétique.",
          capital:
            "Perpignan a été une capitale des rois de Majorque, dont le palais domine la ville. Salvador Dalí appelait sa gare « le centre du monde ».",
        }),
        departement("11", "Aude", "Carcassonne", {
          location:
            "Entre les Pyrénées et la Méditerranée. Ses châteaux cathares sont perchés sur des pitons rocheux.",
          number: "Aude suit Aube (10) et précède Aveyron (12) dans l’ordre alphabétique.",
          capital:
            "La cité de Carcassonne, avec ses deux enceintes et 52 tours, est l’une des plus grandes cités fortifiées d’Europe.",
        }),
        departement("81", "Tarn", "Albi", {
          location:
            "Au nord-est de Toulouse, traversé par la rivière Tarn. Le pastel, plante qui donne du bleu, a fait sa richesse.",
          number: "Tarn suit Somme (80) et précède Tarn-et-Garonne (82) dans l’ordre alphabétique.",
          capital:
            "Albi, ville de briques rouges, a une immense cathédrale fortifiée. Le peintre Toulouse-Lautrec y est né.",
        }),
        departement("82", "Tarn-et-Garonne", "Montauban", {
          location:
            "Au nord de Toulouse, là où le Tarn rejoint la Garonne. Napoléon l’a créé en 1808 avec des morceaux de cinq départements voisins.",
          number:
            "Plus récent que ses voisins, il a pourtant trouvé sa place dans l’alphabet, entre Tarn (81) et Var (83).",
          capital:
            "Montauban, ville de briques roses, a vu naître le peintre Ingres, qui jouait aussi du violon : un « violon d’Ingres » est un passe-temps.",
        }),
        departement("46", "Lot", "Cahors", {
          location:
            "Au nord de la région, traversé par la rivière Lot. Rocamadour y est accroché à une falaise.",
          number: "Lot suit Loiret (45) et précède Lot-et-Garonne (47) dans l’ordre alphabétique.",
          capital:
            "Cahors, dans une boucle du Lot, est célèbre pour le pont Valentré, à trois tours, et pour son vin noir.",
        }),
        departement("12", "Aveyron", "Rodez", {
          location:
            "Au nord-est de la région, un pays de plateaux, les Causses. Le viaduc de Millau y est le plus haut pont du monde.",
          number:
            "Aveyron suit Aude (11) et précède Bouches-du-Rhône (13) dans l’ordre alphabétique.",
          capital:
            "Rodez a une cathédrale de grès rose et un musée consacré au peintre Pierre Soulages, maître du noir, qui y est né.",
        }),
        departement("48", "Lozère", "Mende", {
          location:
            "Le département le moins peuplé de France, entre les Cévennes, l’Aubrac et les gorges du Tarn.",
          number:
            "Lozère suit Lot-et-Garonne (47) et précède Maine-et-Loire (49) dans l’ordre alphabétique.",
          capital:
            "Mende, sur le Lot, est dominée par une cathédrale aux deux clochers inégaux, bâtie à la demande du pape Urbain V, né tout près.",
        }),
        departement("32", "Gers", "Auch", {
          location:
            "En Gascogne, un pays de collines. C’est la terre de d’Artagnan, le mousquetaire, et du foie gras.",
          number: "Gers suit Haute-Garonne (31) et précède Gironde (33) dans l’ordre alphabétique.",
          capital:
            "Un grand escalier monumental, gardé par une statue de d’Artagnan, relie la ville basse d’Auch à sa cathédrale.",
        }),
        departement("65", "Hautes-Pyrénées", "Tarbes", {
          location:
            "Au cœur des Pyrénées, avec le cirque de Gavarnie et le pic du Midi. Lourdes y attire des millions de pèlerins.",
          number:
            "Rangées à « Pyrénées (Hautes-) », elles suivent Basses-Pyrénées (64) et précèdent Pyrénées-Orientales (66).",
          capital:
            "Tarbes a vu naître le maréchal Foch, qui a commandé les armées alliées en 1918. On y élève des chevaux depuis Napoléon.",
        }),
        departement("09", "Ariège", "Foix", {
          location:
            "Au pied des Pyrénées, le long de l’Andorre et de l’Espagne. Le château cathare de Montségur y est perché.",
          number: "Ariège suit Ardennes (08) et précède Aube (10) dans l’ordre alphabétique.",
          capital:
            "Foix est dominée par le château des comtes de Foix, aux trois tours, accroché à un rocher.",
        }),
      ],
    },
    {
      id: "auvergne-rhone-alpes",
      title: "Auvergne-Rhône-Alpes",
      places: [
        departement("69", "Rhône", "Lyon", {
          location:
            "Autour de Lyon, là où la Saône rejoint le Rhône. Ses collines du Beaujolais donnent un vin célèbre.",
          number:
            "Rhône suit Haut-Rhin (68) et précède Haute-Saône (70) dans l’ordre alphabétique.",
          capital:
            "Lyon, capitale des Gaules, est célèbre pour sa gastronomie, ses traboules et la fête des Lumières du 8 décembre.",
        }),
        departement("38", "Isère", "Grenoble", {
          location:
            "Dans les Alpes, traversé par l’Isère. Le massif de la Chartreuse y abrite le monastère qui a créé la liqueur.",
          number: "Isère suit Indre-et-Loire (37) et précède Jura (39) dans l’ordre alphabétique.",
          capital:
            "Grenoble, entourée de montagnes, a accueilli les Jeux olympiques d’hiver en 1968. Ses « bulles » montent à la Bastille.",
        }),
        departement("42", "Loire", "Saint-Étienne", {
          location:
            "Traversé par la Loire, à l’ouest de Lyon. C’est une terre de mines de charbon et d’industrie.",
          number:
            "Loire suit Loir-et-Cher (41) et précède Haute-Loire (43) dans l’ordre alphabétique.",
          capital:
            "Saint-Étienne a été la capitale française de l’arme, du cycle et du ruban. Son club de football est surnommé les Verts.",
        }),
        departement("63", "Puy-de-Dôme", "Clermont-Ferrand", {
          location:
            "En Auvergne, avec la chaîne des Puys, des dizaines de volcans endormis, dominés par le puy de Dôme.",
          number:
            "Puy-de-Dôme suit Pas-de-Calais (62) et précède Basses-Pyrénées (64) dans l’ordre alphabétique.",
          capital:
            "Clermont-Ferrand, ville de pierre noire volcanique, est la ville des pneus Michelin. Le pape Urbain II y a lancé la première croisade.",
        }),
        departement("73", "Savoie", "Chambéry", {
          location:
            "Dans les Alpes, au bord de l’Italie. Ses grandes stations, comme Val-d’Isère, ont accueilli les Jeux d’hiver d’Albertville en 1992.",
          number:
            "Devenue française en 1860, la Savoie a été rangée dans l’alphabet entre Sarthe (72) et Haute-Savoie (74).",
          capital:
            "Chambéry, ancienne capitale des ducs de Savoie, a une fontaine aux quatre éléphants que les habitants appellent « les quatre sans cul ».",
        }),
        departement("74", "Haute-Savoie", "Annecy", {
          location:
            "Au nord des Alpes françaises, au bord de la Suisse. Le mont Blanc, plus haut sommet d’Europe de l’Ouest, s’y dresse.",
          number:
            "Rangée à « Savoie (Haute-) », elle suit la Savoie (73) dans l’ordre alphabétique. Les deux sont françaises depuis 1860.",
          capital:
            "Annecy, au bord d’un lac à l’eau très pure, est surnommée la « Venise des Alpes » pour ses canaux.",
        }),
        departement(
          "01",
          "Ain",
          "Bourg-en-Bresse",
          {
            location:
              "Au nord-est de la région, entre la Saône, le Rhône et le Jura. Il est célèbre pour ses volailles de Bresse.",
            number:
              "Premier dans l’ordre alphabétique des départements, l’Ain a reçu le numéro 01.",
            capital:
              "Bourg-en-Bresse est connue pour le monastère royal de Brou, une église gothique flamboyante aux toits colorés.",
          },
          ["1"],
        ),
        departement("26", "Drôme", "Valence", {
          location:
            "Entre le Rhône et les Alpes. Le Vercors, ses grottes et ses plateaux, y est un haut lieu de la Résistance.",
          number: "Drôme suit Doubs (25) et précède Eure (27) dans l’ordre alphabétique.",
          capital:
            "Valence, sur le Rhône, est célèbre pour son « suisse », un biscuit en forme de soldat, et pour la porte du Midi.",
        }),
        departement(
          "07",
          "Ardèche",
          "Privas",
          {
            location:
              "Sur la rive droite du Rhône. On y descend les gorges de l’Ardèche en canoë, sous le Pont d’Arc, une arche naturelle.",
            number:
              "Ardèche suit Alpes-Maritimes (06) et précède Ardennes (08) dans l’ordre alphabétique.",
            capital:
              "Privas, la moins peuplée des préfectures de France, est la capitale du marron glacé.",
          },
          ["7"],
        ),
        departement(
          "03",
          "Allier",
          "Moulins",
          {
            location:
              "Au nord de l’Auvergne, traversé par l’Allier. Vichy y est une ville d’eaux thermales.",
            number:
              "Allier suit Aisne (02) et précède Alpes-de-Haute-Provence (04) dans l’ordre alphabétique.",
            capital:
              "Moulins a été la capitale des ducs de Bourbon. Sa cathédrale abrite un célèbre triptyque du Maître de Moulins.",
          },
          ["3"],
        ),
        departement("15", "Cantal", "Aurillac", {
          location:
            "Au cœur de l’Auvergne, autour du plus grand volcan d’Europe, aujourd’hui très érodé. Il donne son nom à un fromage.",
          number: "Cantal suit Calvados (14) et précède Charente (16) dans l’ordre alphabétique.",
          capital:
            "Aurillac accueille chaque été un grand festival de théâtre de rue. C’est aussi la capitale du parapluie.",
        }),
        departement("43", "Haute-Loire", "Le Puy-en-Velay", {
          location:
            "En Auvergne, là où la Loire est encore jeune. Ses pitons volcaniques portent des églises et des statues.",
          number:
            "Rangée à « Loire (Haute-) », elle suit Loire (42) et précède Loire-Atlantique (44) dans l’ordre alphabétique.",
          capital:
            "Le Puy-en-Velay est un point de départ du pèlerinage de Compostelle. On y fait de la dentelle et des lentilles vertes.",
        }),
      ],
    },
    {
      id: "provence-alpes-cote-d-azur",
      title: "Provence-Alpes-Côte d’Azur",
      places: [
        departement("13", "Bouches-du-Rhône", "Marseille", {
          location:
            "Là où le Rhône se jette dans la Méditerranée, par plusieurs bras : ses « bouches », qui entourent la Camargue.",
          number:
            "Bouches-du-Rhône suit Aveyron (12) et précède Calvados (14) dans l’ordre alphabétique.",
          capital:
            "Marseille, fondée par des Grecs il y a 2 600 ans, est la plus ancienne ville de France. Notre-Dame-de-la-Garde veille sur son port.",
        }),
        departement(
          "06",
          "Alpes-Maritimes",
          "Nice",
          {
            location:
              "À l’est de la Côte d’Azur, au bord de l’Italie, autour de Monaco. Le festival de Cannes y a lieu chaque mai.",
            number:
              "Créé en 1860, quand Nice devient française, il est rangé à « Alpes-Maritimes », entre Hautes-Alpes (05) et Ardèche (07).",
            capital:
              "Nice est célèbre pour sa promenade des Anglais le long de la baie des Anges, et pour son carnaval.",
          },
          ["6"],
        ),
        departement("83", "Var", "Toulon", {
          location:
            "Sur la Méditerranée, entre Marseille et la Côte d’Azur. Saint-Tropez et les îles d’Hyères sont sur sa côte.",
          number:
            "Var suit Tarn-et-Garonne (82) et précède Vaucluse (84) dans l’ordre alphabétique.",
          capital:
            "Toulon abrite le premier port militaire de France. Elle n’est préfecture que depuis 1974, à la place de Draguignan.",
        }),
        departement("84", "Vaucluse", "Avignon", {
          location:
            "En Provence, entre le Rhône et le mont Ventoux. Ses champs de lavande fleurissent en juillet.",
          number:
            "Ancienne terre des papes, il est devenu français en 1791 et a été rangé entre Var (83) et Vendée (85).",
          capital:
            "Les papes ont vécu à Avignon au XIVe siècle, dans un immense palais. Son pont inachevé est connu de tous par la chanson.",
        }),
        departement(
          "04",
          "Alpes-de-Haute-Provence",
          "Digne-les-Bains",
          {
            location:
              "Entre la Provence et les Alpes. Les gorges du Verdon, canyon aux eaux turquoise, y sont parmi les plus belles d’Europe.",
            number:
              "Appelé Basses-Alpes jusqu’en 1970, il a gardé le 04, avant les Hautes-Alpes (05).",
            capital:
              "Digne-les-Bains, ville d’eaux, est la capitale de la lavande. L’exploratrice Alexandra David-Néel y a vécu.",
          },
          ["4"],
        ),
        departement(
          "05",
          "Hautes-Alpes",
          "Gap",
          {
            location:
              "Au cœur des Alpes du Sud, avec le massif des Écrins. Briançon y est la plus haute ville de France.",
            number:
              "Rangées à « Alpes (Hautes-) », elles suivent les Basses-Alpes (04) et précèdent les Alpes-Maritimes (06).",
            capital:
              "Gap est la plus haute préfecture de France métropolitaine, à 735 mètres. Elle est entourée de sommets enneigés.",
          },
          ["5"],
        ),
      ],
    },
    {
      id: "corse",
      title: "Corse",
      places: [
        departement(
          "2A",
          "Corse-du-Sud",
          "Ajaccio",
          {
            location:
              "La moitié sud de l’île de Beauté. Bonifacio y est perchée sur des falaises blanches face à la Sardaigne.",
            number:
              "Quand la Corse a été coupée en deux en 1976, son 20 a donné le 2A au sud et le 2B au nord. Les codes postaux gardent le 20.",
            capital:
              "Napoléon Bonaparte est né à Ajaccio en 1769. La ville est aussi le siège de la Collectivité de Corse.",
          },
          ["2 A"],
        ),
        departement(
          "2B",
          "Haute-Corse",
          "Bastia",
          {
            location:
              "La moitié nord de l’île, avec le cap Corse, une longue presqu’île pointée vers le continent, et Calvi, sa citadelle.",
            number:
              "Le B de 2B suit le A de la Corse-du-Sud : les deux numéros viennent du 20 de la Corse avant 1976.",
            capital:
              "Bastia doit son nom à la bastille, une forteresse, bâtie par les Génois au XIVe siècle pour garder son port.",
          },
          ["2 B"],
        ),
      ],
    },
    {
      id: "outre-mer",
      title: "Outre-mer",
      places: [
        departement("971", "Guadeloupe", "Basse-Terre", {
          location:
            "Un archipel des Antilles, dans la mer des Caraïbes. Ses deux îles principales, vues du ciel, forment un papillon.",
          number:
            "Les départements d’outre-mer ont des numéros à trois chiffres commençant par 97 ; la Guadeloupe a le premier, le 971.",
          capital:
            "Basse-Terre, au pied du volcan de la Soufrière, est préfecture, mais la plus grande ville de l’archipel est Pointe-à-Pitre.",
        }),
        departement("972", "Martinique", "Fort-de-France", {
          location:
            "Une île des Antilles, au sud de la Guadeloupe. La montagne Pelée y a détruit Saint-Pierre en 1902.",
          number:
            "La Martinique suit la Guadeloupe (971) dans la série des numéros d’outre-mer : elle a le 972.",
          capital:
            "Fort-de-France a pour maire, pendant plus de cinquante ans, le poète Aimé Césaire. Sa bibliothèque Schœlcher vient de Paris.",
        }),
        departement("973", "Guyane", "Cayenne", {
          location:
            "En Amérique du Sud, entre le Brésil et le Suriname. La forêt amazonienne couvre presque tout ce plus grand département de France.",
          number:
            "La Guyane a le 973 dans la série d’outre-mer. Les fusées Ariane décollent de Kourou, sur sa côte.",
          capital: "Cayenne, au bord de l’Atlantique, a donné son nom au piment de Cayenne.",
        }),
        departement(
          "974",
          "La Réunion",
          "Saint-Denis",
          {
            location:
              "Une île de l’océan Indien, à l’est de Madagascar. Son piton de la Fournaise est l’un des volcans les plus actifs du monde.",
            number:
              "La Réunion a le 974, après la Guyane. Le 975 était celui de Saint-Pierre-et-Miquelon, département de 1976 à 1985.",
            capital:
              "Saint-Denis de La Réunion, au nord de l’île, est la plus grande ville des départements d’outre-mer.",
          },
          ["Réunion"],
        ),
        departement("976", "Mayotte", "Mamoudzou", {
          location:
            "Une île de l’océan Indien, dans l’archipel des Comores. Son lagon est l’un des plus grands du monde.",
          number:
            "Devenue le 101e département en 2011, Mayotte a reçu le 976, le 975 ayant été celui de Saint-Pierre-et-Miquelon.",
          capital:
            "Mamoudzou, sur Grande-Terre, est la plus grande ville de Mayotte. La préfecture était auparavant à Dzaoudzi, sur Petite-Terre.",
        }),
      ],
    },
  ],
};
