import { europeTag, geographyTag, mapsTag } from "../../look.ts";
import { type AtlasCourse, type Seat } from "../../atlas.ts";
import { nouns, place, seat } from "./place.ts";

const community = (
  code: string,
  name: string,
  capital: string | Seat,
  descriptions: { readonly location: string; readonly capital: string },
  alternativeNames: ReadonlyArray<string> = [],
) => place(`ES-${code}`, name, nouns.community, { capital, descriptions, alternativeNames });

/**
 * The Espagne Course: the 17 autonomous communities in a single Lesson.
 * Ceuta and Melilla, autonomous cities, are left out. Drafted for human review.
 */
export const spain: AtlasCourse = {
  id: "spain",
  title: "Espagne",
  look: { icon: "map", tags: [geographyTag, mapsTag, europeTag] },
  map: "es",
  factKinds: ["location", "capital"],
  capitalNoun: nouns.capital,
  placesNoun: nouns.community,
  lessons: [
    {
      id: "spain-communities",
      title: "Communautés autonomes",
      places: [
        community(
          "MD",
          "Communauté de Madrid",
          "Madrid",
          {
            location:
              "Au centre exact de la péninsule, entourée par les deux Castilles. Elle n’est faite que de la capitale et de ses environs.",
            capital:
              "Madrid, capitale de l’Espagne, est célèbre pour le musée du Prado et le Real Madrid.",
          },
          ["Madrid"],
        ),
        community(
          "CT",
          "Catalogne",
          seat("Barcelone", "Barcelona"),
          {
            location:
              "Au nord-est, entre les Pyrénées et la Méditerranée, le long de la France. On y parle catalan.",
            capital:
              "Barcelone est la ville de Gaudí, dont la basilique de la Sagrada Família est en construction depuis 1882.",
          },
          ["Cataluña", "Catalunya"],
        ),
        community(
          "AN",
          "Andalousie",
          seat("Séville", "Sevilla"),
          {
            location:
              "Tout le sud de l’Espagne, face au Maroc, de l’Atlantique à la Méditerranée. C’est la communauté la plus peuplée.",
            capital:
              "Séville, sur le Guadalquivir, est la ville du flamenco. Sa cathédrale est l’une des plus grandes du monde.",
          },
          ["Andalucía"],
        ),
        community(
          "VC",
          "Communauté valencienne",
          seat("Valence", "Valencia"),
          {
            location:
              "Une longue bande sur la côte méditerranéenne, à l’est. Ses plages, comme Benidorm, attirent les touristes.",
            capital:
              "Valence est la patrie de la paella et des Fallas, une fête où l’on brûle d’immenses statues en mars.",
          },
          ["Valence", "Comunidad Valenciana"],
        ),
        community(
          "PV",
          "Pays basque",
          seat("Vitoria-Gasteiz", "Vitoria"),
          {
            location:
              "Au nord, sur le golfe de Gascogne, au bord de la France. On y parle basque, une langue plus ancienne que toutes ses voisines.",
            capital:
              "Ce n’est pas Bilbao et son musée Guggenheim, mais Vitoria-Gasteiz, plus au sud, qui accueille le gouvernement basque.",
          },
          ["Euskadi", "País Vasco"],
        ),
        community(
          "GA",
          "Galice",
          seat("Saint-Jacques-de-Compostelle", "Santiago de Compostela"),
          {
            location:
              "Au nord-ouest, au-dessus du Portugal, découpée par des estuaires appelés rías. On y parle galicien.",
            capital:
              "Saint-Jacques-de-Compostelle est le but d’un des plus grands pèlerinages chrétiens, qu’on rejoint à pied depuis toute l’Europe.",
          },
          ["Galicia"],
        ),
        community(
          "IB",
          "Îles Baléares",
          seat("Palma", "Palma de Majorque"),
          {
            location:
              "Un archipel en Méditerranée, à l’est de l’Espagne : Majorque, Minorque, Ibiza et Formentera.",
            capital:
              "Palma, sur l’île de Majorque, est dominée par une cathédrale gothique au bord de la mer.",
          },
          ["Baléares", "Illes Balears"],
        ),
        community(
          "CN",
          "Canaries",
          seat("Santa Cruz de Tenerife", "Las Palmas de Gran Canaria", "Las Palmas"),
          {
            location:
              "Un archipel volcanique de l’Atlantique, au large du Maroc. Le Teide, sur Tenerife, est le plus haut sommet d’Espagne.",
            capital:
              "Les Canaries ont deux capitales qui se partagent les institutions : Santa Cruz de Tenerife et Las Palmas de Gran Canaria.",
          },
          ["Îles Canaries", "Canarias"],
        ),
        community(
          "CL",
          "Castille-et-León",
          "Valladolid",
          {
            location:
              "La plus grande communauté, sur le haut plateau du nord-ouest. Elle est couverte de châteaux, d’où le nom de Castille.",
            capital:
              "Valladolid n’est capitale que dans les faits, sans texte officiel. Christophe Colomb y est mort en 1506.",
          },
          ["Castilla y León"],
        ),
        community(
          "CM",
          "Castille-La Manche",
          seat("Tolède", "Toledo"),
          {
            location:
              "Au sud de Madrid, sur le plateau de la Meseta. C’est le pays de Don Quichotte, qui combattait ses moulins à vent.",
            capital:
              "Tolède, perchée dans une boucle du Tage, a été la ville des trois cultures : chrétienne, juive et musulmane.",
          },
          ["Castilla-La Mancha"],
        ),
        community(
          "AR",
          "Aragon",
          seat("Saragosse", "Zaragoza"),
          {
            location:
              "Au nord-est, des Pyrénées jusqu’au centre, traversé par l’Èbre. Ancien royaume, il touche la France.",
            capital:
              "Saragosse, sur l’Èbre, est dominée par la basilique du Pilar et ses coupoles colorées.",
          },
          ["Aragón"],
        ),
        community(
          "EX",
          "Estrémadure",
          "Mérida",
          {
            location:
              "À l’ouest, le long du Portugal. Beaucoup de conquistadors, comme Pizarro et Cortés, en venaient.",
            capital:
              "Mérida, fondée par les Romains, garde un théâtre antique où l’on joue encore des pièces chaque été.",
          },
          ["Extremadura"],
        ),
        community(
          "AS",
          "Asturies",
          "Oviedo",
          {
            location:
              "Au nord, entre la mer Cantabrique et les monts Cantabriques. C’est d’ici qu’est partie la Reconquista, en 722.",
            capital:
              "Oviedo a de rares églises préromanes du IXe siècle. Woody Allen y a sa statue.",
          },
          ["Asturias", "Principauté des Asturies"],
        ),
        community(
          "CB",
          "Cantabrie",
          "Santander",
          {
            location:
              "Au nord, sur la côte, entre les Asturies et le Pays basque. La grotte d’Altamira y a des peintures préhistoriques.",
            capital:
              "Santander, port au bord d’une grande baie, a donné son nom à une banque devenue l’une des plus grandes d’Europe.",
          },
          ["Cantabria"],
        ),
        community(
          "NC",
          "Navarre",
          seat("Pampelune", "Pamplona"),
          {
            location:
              "Au nord, au pied des Pyrénées, le long de la France. Ancien royaume, son nom est resté dans le titre des « rois de France et de Navarre ».",
            capital:
              "Pampelune est célèbre pour les fêtes de San Fermín, en juillet, où l’on court devant des taureaux dans les rues.",
          },
          ["Navarra"],
        ),
        community(
          "MC",
          "Région de Murcie",
          seat("Murcie", "Murcia"),
          {
            location:
              "Au sud-est, sur la Méditerranée, entre l’Andalousie et la Communauté valencienne. Ses vergers en font le jardin de l’Europe.",
            capital: "Murcie, sur le Segura, a une cathédrale à la façade baroque très ornée.",
          },
          ["Murcie", "Murcia"],
        ),
        community(
          "RI",
          "La Rioja",
          "Logroño",
          {
            location:
              "La plus petite communauté de la péninsule, au nord, le long de l’Èbre. Ses vins rouges sont réputés.",
            capital:
              "Logroño, étape du chemin de Compostelle, est connue pour sa rue Laurel, pleine de bars à tapas.",
          },
          ["Rioja"],
        ),
      ],
    },
  ],
};
