import { americasTag, geographyTag, mapsTag } from "../../look.ts";
import { type AtlasCourse, type Seat } from "../../atlas.ts";
import { nouns, place, seat } from "./place.ts";

const state = (
  code: string,
  name: string,
  capital: string | Seat,
  descriptions: { readonly location: string; readonly capital: string },
  alternativeNames: ReadonlyArray<string> = [],
) => place(`MX-${code}`, name, nouns.state, { capital, descriptions, alternativeNames });

/**
 * The Mexique Course: its 31 states and Mexico City, north, centre then
 * south. Drafted for human review.
 */
export const mexico: AtlasCourse = {
  id: "mexico",
  title: "Mexique",
  look: { icon: "map", tags: [geographyTag, mapsTag, americasTag] },
  map: "mx",
  factKinds: ["location", "capital"],
  capitalNoun: nouns.capital,
  placesNoun: nouns.state,
  lessons: [
    {
      id: "mexico-centre",
      title: "Centre du Mexique",
      places: [
        place("MX-CMX", "Mexico", nouns.city, {
          capital: seat("Mexico", "Ciudad de México", "CDMX"),
          descriptions: {
            location:
              "La capitale du pays, sur un haut plateau à 2 240 mètres, presque entourée par l’État de Mexico.",
            capital:
              "Ville et entité fédérale à la fois, Mexico est sa propre capitale. Elle est bâtie sur Tenochtitlan, la capitale des Aztèques.",
          },
          alternativeNames: ["Ciudad de México", "CDMX", "Mexico City"],
        }),
        state("JAL", "Jalisco", "Guadalajara", {
          location:
            "À l’ouest, sur le Pacifique. C’est la terre de la tequila, des mariachis et du chapeau sombrero.",
          capital:
            "Guadalajara, deuxième ville du pays, a une cathédrale aux deux flèches jaunes et des fresques du peintre Orozco.",
        }),
        state(
          "MEX",
          "État de Mexico",
          "Toluca",
          {
            location:
              "Au centre, il entoure presque la ville de Mexico. Les pyramides de Teotihuacan y sont.",
            capital:
              "Toluca, à plus de 2 600 mètres d’altitude, est l’une des capitales d’État les plus hautes du pays.",
          },
          ["Estado de México"],
        ),
        state("PUE", "Puebla", "Puebla", {
          location:
            "Au centre-est, au pied de grands volcans comme le Popocatépetl, toujours actif.",
          capital:
            "Puebla est célèbre pour ses azulejos, des carreaux de céramique, et pour le mole poblano, une sauce au chocolat et aux piments.",
        }),
        state("GUA", "Guanajuato", "Guanajuato", {
          location:
            "Au centre, sur le haut plateau. Le soulèvement pour l’indépendance du Mexique y a commencé en 1810, à Dolores.",
          capital:
            "Guanajuato, ville de mines d’argent aux maisons colorées, cache des rues souterraines. Le peintre Diego Rivera y est né.",
        }),
        state(
          "MIC",
          "Michoacán",
          "Morelia",
          {
            location:
              "À l’ouest, sur le Pacifique. Des millions de papillons monarques viennent y passer l’hiver dans ses forêts.",
            capital:
              "Morelia, ville de pierre rose, porte le nom de José María Morelos, héros de l’indépendance, qui y est né.",
          },
          ["Michoacan"],
        ),
        state(
          "QUE",
          "Querétaro",
          "Querétaro",
          {
            location:
              "Au centre, au nord de Mexico. Ses missions franciscaines de la Sierra Gorda sont classées à l’UNESCO.",
            capital:
              "Querétaro a un grand aqueduc aux 74 arches. La Constitution du Mexique y a été signée en 1917.",
          },
          ["Queretaro"],
        ),
        state("HID", "Hidalgo", "Pachuca", {
          location:
            "Au centre, au nord de Mexico. Il porte le nom de Miguel Hidalgo, le prêtre qui a lancé la guerre d’indépendance.",
          capital:
            "Pachuca, ville minière, est le berceau du football mexicain, apporté par des mineurs venus de Cornouailles.",
        }),
        state("MOR", "Morelos", "Cuernavaca", {
          location:
            "Un petit État au sud de Mexico. Emiliano Zapata, héros de la révolution, en était originaire.",
          capital:
            "Cuernavaca est surnommée la « ville de l’éternel printemps » pour son climat doux toute l’année.",
        }),
        state("TLA", "Tlaxcala", "Tlaxcala", {
          location:
            "Le plus petit État, au centre-est, enclavé entre Puebla, Hidalgo et l’État de Mexico.",
          capital:
            "Les Tlaxcaltèques se sont alliés à Cortés contre les Aztèques, leurs ennemis, en 1519.",
        }),
        state(
          "SLP",
          "San Luis Potosí",
          "San Luis Potosí",
          {
            location:
              "Au centre-nord, entre les déserts du nord et la forêt tropicale de la Huasteca, aux cascades turquoise.",
            capital:
              "San Luis Potosí doit son nom à saint Louis, roi de France, et aux riches mines de Potosí, en Bolivie.",
          },
          ["San Luis Potosi"],
        ),
        state("ZAC", "Zacatecas", "Zacatecas", {
          location:
            "Au centre-nord, sur le haut plateau. Ses mines d’argent ont enrichi l’Espagne pendant des siècles.",
          capital:
            "Zacatecas, ville de pierre rose au fond d’un ravin, est reliée à une colline par un téléphérique.",
        }),
        state("AGU", "Aguascalientes", "Aguascalientes", {
          location: "Un petit État au cœur du pays, entre Zacatecas et Jalisco.",
          capital:
            "Aguascalientes, « eaux chaudes », doit son nom à ses sources thermales. Sa foire de San Marcos est la plus grande du pays.",
        }),
        state("NAY", "Nayarit", "Tepic", {
          location:
            "À l’ouest, sur le Pacifique, entre Sinaloa et Jalisco. Le peuple huichol y vit et y fait de l’art en perles colorées.",
          capital:
            "Tepic, au pied d’un volcan endormi, est la porte d’entrée vers les plages de la Riviera Nayarit.",
        }),
        state("COL", "Colima", "Colima", {
          location:
            "Un petit État sur le Pacifique, à l’ouest. Son volcan de Colima est l’un des plus actifs du continent.",
          capital:
            "Colima est connue pour ses statuettes de chiens en terre cuite, faites il y a 2 000 ans.",
        }),
      ],
    },
    {
      id: "mexico-north",
      title: "Nord du Mexique",
      places: [
        state(
          "BCN",
          "Basse-Californie",
          "Mexicali",
          {
            location:
              "La moitié nord de la longue péninsule de Californie, au nord-ouest, le long des États-Unis. Tijuana y touche San Diego.",
            capital:
              "Mexicali, collée à la frontière, mêle les mots « Mexique » et « Californie ». Sa voisine américaine s’appelle Calexico.",
          },
          ["Baja California"],
        ),
        state(
          "BCS",
          "Basse-Californie-du-Sud",
          "La Paz",
          {
            location:
              "La moitié sud de la péninsule de Californie, entre le Pacifique et la mer de Cortés, où viennent les baleines.",
            capital:
              "La Paz, au bord de la mer de Cortés, ne doit pas être confondue avec La Paz, en Bolivie.",
          },
          ["Baja California Sur"],
        ),
        state(
          "NLE",
          "Nuevo León",
          "Monterrey",
          {
            location: "Au nord-est, avec une toute petite frontière avec le Texas.",
            capital:
              "Monterrey, grande ville industrielle, est dominée par le Cerro de la Silla, une montagne en forme de selle.",
          },
          ["Nuevo Leon"],
        ),
        state("CHH", "Chihuahua", "Chihuahua", {
          location:
            "Le plus grand État, au nord, le long du Texas et du Nouveau-Mexique. Ses canyons du Cuivre sont plus grands que le Grand Canyon.",
          capital:
            "Chihuahua a donné son nom à une race de tout petits chiens. Pancho Villa y a vécu.",
        }),
        state("SON", "Sonora", "Hermosillo", {
          location:
            "Au nord-ouest, le long de l’Arizona et sur la mer de Cortés. Son désert est couvert de grands cactus saguaros.",
          capital:
            "Hermosillo est l’une des villes les plus chaudes du Mexique : l’été, il y fait souvent plus de 45 °C.",
        }),
        state("COA", "Coahuila", "Saltillo", {
          location: "Au nord, le long du Texas, en plein désert de Chihuahua.",
          capital:
            "Saltillo est connue pour ses sarapes, des couvertures aux rayures colorées, et pour ses dinosaures fossiles.",
        }),
        state("TAM", "Tamaulipas", "Ciudad Victoria", {
          location: "Au nord-est, sur le golfe du Mexique, le long du Texas et du Rio Grande.",
          capital:
            "Ciudad Victoria porte le nom de Guadalupe Victoria, le premier président du Mexique.",
        }),
        state("SIN", "Sinaloa", seat("Culiacán", "Culiacan"), {
          location:
            "À l’ouest, une longue bande sur le Pacifique, face à la Basse-Californie. Mazatlán est son grand port.",
          capital:
            "Culiacán est au cœur d’une grande région agricole, qui fournit les États-Unis en tomates.",
        }),
        state("DUR", "Durango", "Durango", {
          location:
            "Au nord-ouest de l’intérieur, dans la Sierra Madre occidentale. Beaucoup de westerns y ont été tournés.",
          capital:
            "Durango, capitale minière, a été fondée en 1563. Son nom vient d’une ville du Pays basque espagnol.",
        }),
      ],
    },
    {
      id: "mexico-south",
      title: "Sud du Mexique",
      places: [
        state(
          "YUC",
          "Yucatán",
          seat("Mérida", "Merida"),
          {
            location:
              "Au nord de la péninsule du Yucatán, au sud-est. Les pyramides mayas de Chichén Itzá et ses puits naturels, les cénotes, y sont.",
            capital:
              "Mérida, la « ville blanche », a été bâtie avec les pierres d’une ancienne cité maya.",
          },
          ["Yucatan"],
        ),
        state("ROO", "Quintana Roo", "Chetumal", {
          location:
            "À l’est de la péninsule du Yucatán, sur la mer des Caraïbes. Cancún et ses plages y sont.",
          capital:
            "Chetumal, au bord de la frontière du Belize, est bien plus calme que Cancún, la ville touristique de l’État.",
        }),
        state("OAX", "Oaxaca", "Oaxaca", {
          location:
            "Au sud, sur le Pacifique. On y parle de nombreuses langues indigènes, comme le zapotèque et le mixtèque.",
          capital:
            "Oaxaca est réputée pour sa cuisine, ses moles et sa fête des morts. Les ruines de Monte Albán la dominent.",
        }),
        state("CHP", "Chiapas", seat("Tuxtla Gutiérrez", "Tuxtla Gutierrez", "Tuxtla"), {
          location:
            "Tout au sud, le long du Guatemala. La cité maya de Palenque y est cachée dans la jungle.",
          capital:
            "Tuxtla Gutiérrez est voisine du canyon du Sumidero, aux parois de plus de 1 000 mètres.",
        }),
        state(
          "VER",
          "Veracruz",
          "Xalapa",
          {
            location:
              "Une longue bande sur le golfe du Mexique, à l’est. Cortés y a débarqué en 1519.",
            capital:
              "Ce n’est pas le port de Veracruz mais Xalapa, dans les montagnes, qui est la capitale. Le piment jalapeño en tire son nom.",
          },
          ["Veracruz de Ignacio de la Llave"],
        ),
        state("GRO", "Guerrero", "Chilpancingo", {
          location:
            "Au sud, sur le Pacifique, entre le Michoacán et l’Oaxaca. Acapulco, la station balnéaire, y est.",
          capital:
            "Chilpancingo a accueilli en 1813 le premier congrès du Mexique, qui a proclamé l’indépendance.",
        }),
        state("TAB", "Tabasco", "Villahermosa", {
          location:
            "Au sud-est, sur le golfe du Mexique, un pays de rivières et de marais. Le peuple olmèque y vivait il y a 3 000 ans.",
          capital:
            "Villahermosa expose dans un parc les têtes géantes sculptées par les Olmèques. La sauce Tabasco vient d’ailleurs : elle porte juste son nom.",
        }),
        state("CAM", "Campeche", "Campeche", {
          location:
            "À l’ouest de la péninsule du Yucatán, sur le golfe du Mexique. La forêt de Calakmul cache une grande cité maya.",
          capital:
            "Campeche est entourée de remparts, bâtis aux XVIIe et XVIIIe siècles pour se protéger des pirates.",
        }),
      ],
    },
  ],
};
