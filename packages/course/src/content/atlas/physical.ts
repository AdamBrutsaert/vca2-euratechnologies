import { geographyTag, mapsTag } from "../../look.ts";
import { type AtlasCourse, type Noun } from "../../atlas.ts";
import { nouns, place } from "./place.ts";

const feature = (
  code: string,
  name: string,
  noun: Noun,
  location: string,
  alternativeNames: ReadonlyArray<string> = [],
) => place(code, name, noun, { descriptions: { location }, alternativeNames });

/**
 * The Fleuves, montagnes et mers Course: where the world's oceans, main seas,
 * great rivers and mountain ranges are, on a world map. Each has one Fact, its
 * location. Drafted for human review.
 */
export const physical: AtlasCourse = {
  id: "physical",
  title: "Fleuves, montagnes et mers",
  look: { icon: "waves", tags: [geographyTag, mapsTag] },
  map: "physical",
  factKinds: ["location"],
  placesNoun: nouns.place,
  lessons: [
    {
      id: "oceans",
      title: "Océans",
      places: [
        feature(
          "ocean-atlantic",
          "océan Atlantique",
          nouns.ocean,
          "Entre les Amériques d’un côté, l’Europe et l’Afrique de l’autre. Christophe Colomb l’a traversé en 1492 ; il s’élargit encore de quelques centimètres par an.",
          ["Atlantique"],
        ),
        feature(
          "ocean-pacific",
          "océan Pacifique",
          nouns.ocean,
          "Le plus grand océan, entre l’Asie, l’Océanie et les Amériques : il couvre un tiers de la Terre. Magellan l’a dit « pacifique » parce qu’il l’a trouvé calme.",
          ["Pacifique"],
        ),
        feature(
          "ocean-indian",
          "océan Indien",
          nouns.ocean,
          "Entre l’Afrique, l’Asie et l’Australie, au sud de l’Inde qui lui donne son nom. Ses eaux sont les plus chaudes des grands océans.",
          ["Indien"],
        ),
        feature(
          "ocean-arctic",
          "océan Arctique",
          nouns.ocean,
          "Autour du pôle Nord, entre l’Amérique du Nord, l’Europe et l’Asie. Le plus petit des océans est en partie couvert de banquise toute l’année.",
          ["Arctique"],
        ),
      ],
    },
    {
      id: "european-seas",
      title: "Mers d’Europe",
      places: [
        feature(
          "sea-mediterranean",
          "mer Méditerranée",
          nouns.sea,
          "Entre l’Europe, l’Afrique et l’Asie. Son nom veut dire « au milieu des terres » : elle ne s’ouvre sur l’Atlantique que par le détroit de Gibraltar.",
          ["Méditerranée"],
        ),
        feature(
          "sea-english-channel",
          "Manche",
          nouns.sea,
          "Le bras de mer entre la France et l’Angleterre, en forme de manche de vêtement. Le tunnel sous la Manche le traverse depuis 1994.",
          ["English Channel"],
        ),
        feature(
          "sea-north",
          "mer du Nord",
          nouns.sea,
          "Entre la Grande-Bretagne, la Norvège, le Danemark, l’Allemagne, les Pays-Bas et la Belgique. On y pompe du pétrole sur des plateformes en pleine mer.",
        ),
        feature(
          "sea-baltic",
          "mer Baltique",
          nouns.sea,
          "Une mer presque fermée du nord de l’Europe, entre la Scandinavie, la Finlande, les pays baltes, la Pologne et l’Allemagne. Son eau est peu salée.",
          ["Baltique"],
        ),
        feature(
          "sea-black",
          "mer Noire",
          nouns.sea,
          "Entre l’Europe et l’Asie, bordée par la Turquie, l’Ukraine et la Roumanie. Le Bosphore, à Istanbul, la relie à la Méditerranée.",
        ),
        feature(
          "sea-caspian",
          "mer Caspienne",
          nouns.sea,
          "Une mer fermée, sans aucun accès à l’océan, entre la Russie, le Kazakhstan, l’Iran et l’Azerbaïdjan. C’est la plus grande étendue d’eau enclavée du monde.",
          ["Caspienne"],
        ),
      ],
    },
    {
      id: "world-seas",
      title: "Mers et golfes du monde",
      places: [
        feature(
          "sea-red",
          "mer Rouge",
          nouns.sea,
          "Une longue mer étroite entre l’Afrique et la péninsule Arabique. Le canal de Suez la relie à la Méditerranée depuis 1869.",
        ),
        feature(
          "sea-caribbean",
          "mer des Caraïbes",
          nouns.sea,
          "Au sud des Grandes Antilles, entre l’Amérique centrale et l’Amérique du Sud. La Martinique et la Guadeloupe la bordent à l’est.",
          ["mer des Antilles", "Caraïbes"],
        ),
        feature(
          "sea-gulf-of-mexico",
          "golfe du Mexique",
          nouns.gulf,
          "Bordé par le Mexique, les États-Unis et Cuba. Le Mississippi s’y jette, et le Gulf Stream, ce courant chaud qui adoucit l’Europe, en sort.",
        ),
        feature(
          "sea-hudson-bay",
          "baie d’Hudson",
          nouns.bay,
          "Une mer intérieure immense au nord du Canada, gelée une bonne partie de l’année. Elle porte le nom de l’explorateur anglais Henry Hudson.",
        ),
        feature(
          "sea-persian-gulf",
          "golfe Persique",
          nouns.gulf,
          "Entre l’Iran et la péninsule Arabique, où il baigne le Koweït, le Qatar et Dubaï. Ses rives regorgent de pétrole.",
          ["golfe arabo-persique"],
        ),
        feature(
          "sea-arabian",
          "mer d’Arabie",
          nouns.sea,
          "Au nord de l’océan Indien, entre la péninsule Arabique et l’Inde. Le golfe Persique et la mer Rouge s’ouvrent sur elle.",
          ["mer d’Oman"],
        ),
        feature(
          "sea-bengal",
          "golfe du Bengale",
          nouns.gulf,
          "À l’est de l’Inde, au nord de l’océan Indien. Le Gange s’y jette par le plus grand delta du monde.",
        ),
        feature(
          "sea-south-china",
          "mer de Chine méridionale",
          nouns.sea,
          "Entre la Chine, le Viêt Nam, les Philippines et Bornéo. Plusieurs pays se disputent ses petites îles.",
          ["mer de Chine du Sud"],
        ),
        feature(
          "sea-japan",
          "mer du Japon",
          nouns.sea,
          "Entre le Japon, la Corée et la Russie. Les Coréens l’appellent la « mer de l’Est ».",
          ["mer de l’Est"],
        ),
      ],
    },
    {
      id: "world-rivers",
      title: "Grands fleuves du monde",
      places: [
        feature(
          "river-nile",
          "Nil",
          nouns.river,
          "Il coule du sud au nord sur plus de 6 500 km, à travers le désert jusqu’en Égypte. Ses crues ont fait vivre la civilisation des pharaons.",
        ),
        feature(
          "river-amazon",
          "Amazone",
          nouns.river,
          "Il traverse l’Amérique du Sud d’ouest en est, des Andes à l’Atlantique. C’est le fleuve qui déverse le plus d’eau au monde.",
        ),
        feature(
          "river-yangtze",
          "Yangzi Jiang",
          nouns.river,
          "Le plus long fleuve d’Asie, du Tibet jusqu’à Shanghai. Le barrage des Trois-Gorges, le plus puissant du monde, le coupe.",
          ["Yangzi", "Yangtsé", "Yang-Tsé-Kiang", "fleuve Bleu", "Chang Jiang"],
        ),
        feature(
          "river-mississippi",
          "Mississippi",
          nouns.river,
          "Il traverse les États-Unis du nord au sud jusqu’au golfe du Mexique. Ses bateaux à aubes ont inspiré Mark Twain.",
        ),
        feature(
          "river-congo",
          "Congo",
          nouns.river,
          "Il dessine un grand arc en Afrique centrale et traverse deux fois l’équateur. Kinshasa et Brazzaville se font face sur ses rives.",
        ),
        feature(
          "river-niger",
          "Niger",
          nouns.river,
          "En Afrique de l’Ouest, il part vers le désert, passe à Tombouctou, puis redescend vers le golfe de Guinée en un grand boomerang.",
        ),
        feature(
          "river-ganges",
          "Gange",
          nouns.river,
          "Il descend de l’Himalaya et traverse le nord de l’Inde jusqu’au Bangladesh. Les hindous le tiennent pour sacré et s’y baignent à Varanasi.",
        ),
        feature(
          "river-mekong",
          "Mékong",
          nouns.river,
          "Il naît au Tibet et traverse l’Asie du Sud-Est, du Laos au Cambodge, avant de former un immense delta au Viêt Nam.",
        ),
        feature(
          "river-st-lawrence",
          "Saint-Laurent",
          nouns.river,
          "Il relie les Grands Lacs à l’Atlantique, au Canada. Québec et Montréal sont bâties sur ses rives.",
        ),
      ],
    },
    {
      id: "european-rivers",
      title: "Fleuves d’Europe",
      places: [
        feature(
          "river-seine",
          "Seine",
          nouns.river,
          "Elle naît en Bourgogne, traverse Paris et Rouen, puis se jette dans la Manche au Havre.",
        ),
        feature(
          "river-loire",
          "Loire",
          nouns.river,
          "Le plus long fleuve de France, du Massif central à l’Atlantique, à Saint-Nazaire. Sa vallée est bordée de châteaux.",
        ),
        feature(
          "river-rhone",
          "Rhône",
          nouns.river,
          "Il naît d’un glacier suisse, traverse le lac Léman, passe à Lyon et se jette dans la Méditerranée en Camargue.",
        ),
        feature(
          "river-garonne",
          "Garonne",
          nouns.river,
          "Elle descend des Pyrénées espagnoles, traverse Toulouse et Bordeaux, puis forme avec la Dordogne l’estuaire de la Gironde.",
        ),
        feature(
          "river-rhine",
          "Rhin",
          nouns.river,
          "Des Alpes suisses à la mer du Nord, il sert de frontière entre la France et l’Allemagne, et passe à Strasbourg, Cologne et Rotterdam.",
        ),
        feature(
          "river-danube",
          "Danube",
          nouns.river,
          "Il traverse l’Europe d’ouest en est, de l’Allemagne à la mer Noire, et quatre capitales : Vienne, Bratislava, Budapest et Belgrade.",
        ),
        feature(
          "river-elbe",
          "Elbe",
          nouns.river,
          "Elle naît en Tchéquie, traverse l’Allemagne par Dresde et Hambourg, et se jette dans la mer du Nord.",
        ),
        feature(
          "river-tagus",
          "Tage",
          nouns.river,
          "Le plus long fleuve de la péninsule Ibérique, de l’Espagne jusqu’à Lisbonne, où il se jette dans l’Atlantique.",
          ["Tajo", "Tejo"],
        ),
        feature(
          "river-po",
          "Pô",
          nouns.river,
          "Le plus long fleuve d’Italie, des Alpes à l’Adriatique, à travers la grande plaine du Nord où l’on cultive le riz.",
          ["Po"],
        ),
        feature(
          "river-volga",
          "Volga",
          nouns.river,
          "Le plus long fleuve d’Europe, en Russie. Elle passe par Kazan et Volgograd avant de se jeter dans la mer Caspienne.",
        ),
      ],
    },
    {
      id: "mountain-ranges",
      title: "Chaînes de montagnes",
      places: [
        feature(
          "range-alps",
          "Alpes",
          nouns.range,
          "Un grand arc de la France à l’Autriche, par la Suisse et l’Italie. Le mont Blanc, à 4 806 m, en est le plus haut sommet.",
        ),
        feature(
          "range-pyrenees",
          "Pyrénées",
          nouns.range,
          "Une barrière entre la France et l’Espagne, de l’Atlantique à la Méditerranée. La petite principauté d’Andorre est nichée en leur cœur.",
        ),
        feature(
          "range-himalayas",
          "Himalaya",
          nouns.range,
          "La plus haute chaîne du monde, entre l’Inde et le Tibet. L’Everest y culmine à 8 849 m, à la frontière du Népal et de la Chine.",
        ),
        feature(
          "range-andes",
          "Andes",
          nouns.range,
          "La plus longue chaîne du monde, sur 7 000 km le long de la côte ouest de l’Amérique du Sud, du Venezuela à la Patagonie.",
          ["cordillère des Andes"],
        ),
        feature(
          "range-rockies",
          "Rocheuses",
          nouns.range,
          "Dans l’ouest de l’Amérique du Nord, du Canada au Nouveau-Mexique. Le parc de Yellowstone, aux geysers, s’y trouve.",
          ["montagnes Rocheuses"],
        ),
        feature(
          "range-appalachians",
          "Appalaches",
          nouns.range,
          "Une vieille chaîne usée de l’est de l’Amérique du Nord, de l’Alabama jusqu’à Terre-Neuve, au Canada.",
        ),
        feature(
          "range-urals",
          "Oural",
          nouns.range,
          "En Russie, du nord au sud, il marque la limite entre l’Europe et l’Asie. Ses sommets dépassent à peine 1 900 m.",
          ["monts Oural"],
        ),
        feature(
          "range-caucasus",
          "Caucase",
          nouns.range,
          "Entre la mer Noire et la mer Caspienne, aux confins de la Russie, de la Géorgie et de l’Azerbaïdjan. L’Elbrouz, à 5 642 m, y culmine.",
        ),
        feature(
          "range-carpathians",
          "Carpates",
          nouns.range,
          "Un grand arc en Europe centrale, de la Slovaquie à la Roumanie. La Transylvanie, pays de la légende de Dracula, est à l’intérieur.",
        ),
        feature(
          "range-apennines",
          "Apennins",
          nouns.range,
          "L’épine dorsale de l’Italie, du nord au sud de la péninsule. Le Vésuve et l’Etna, volcans célèbres, sont tout près.",
        ),
        feature(
          "range-atlas",
          "Atlas",
          nouns.range,
          "En Afrique du Nord, du Maroc à la Tunisie, entre la Méditerranée et le Sahara. Le Toubkal, près de Marrakech, y culmine.",
        ),
        feature(
          "range-great-dividing",
          "Cordillère australienne",
          nouns.range,
          "Elle longe toute la côte est de l’Australie. Ses pentes séparent les rivières qui vont vers l’océan de celles qui vont vers l’intérieur.",
          ["Great Dividing Range"],
        ),
      ],
    },
  ],
};
