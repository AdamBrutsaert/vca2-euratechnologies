import { americasTag, geographyTag, mapsTag } from "../../look.ts";
import { type AtlasCourse, type Noun, type Seat } from "../../atlas.ts";
import { nouns, place } from "./place.ts";

const division =
  (noun: Noun) =>
  (
    code: string,
    name: string,
    capital: string | Seat,
    descriptions: { readonly location: string; readonly capital: string },
    alternativeNames: ReadonlyArray<string> = [],
  ) =>
    place(`CA-${code}`, name, noun, { capital, descriptions, alternativeNames });

const province = division(nouns.province);
const territory = division(nouns.territory);

/**
 * The Canada Course: its 10 provinces and 3 territories in a single Lesson.
 * Drafted for human review.
 */
export const canada: AtlasCourse = {
  id: "canada",
  title: "Canada",
  look: { icon: "map", tags: [geographyTag, mapsTag, americasTag] },
  map: "ca",
  factKinds: ["location", "capital"],
  capitalNoun: nouns.capital,
  placesNoun: { word: "province ou territoire", feminine: true, elided: false },
  lessons: [
    {
      id: "canada-provinces-and-territories",
      title: "Provinces et territoires",
      places: [
        province("QC", "Québec", "Québec", {
          location:
            "La plus grande province, à l’est, le long du Saint-Laurent. On y parle français, héritage de la Nouvelle-France.",
          capital:
            "La ville de Québec, fondée par Samuel de Champlain en 1608, garde des remparts, uniques en Amérique du Nord au nord du Mexique.",
        }),
        province("ON", "Ontario", "Toronto", {
          location:
            "Au centre-est, le long des Grands Lacs. C’est la province la plus peuplée ; les chutes du Niagara y sont à la frontière américaine.",
          capital:
            "Toronto, la plus grande ville du Canada, est dominée par la tour CN. Ottawa, la capitale du pays, est aussi en Ontario.",
        }),
        province(
          "BC",
          "Colombie-Britannique",
          "Victoria",
          {
            location:
              "Tout à l’ouest, entre le Pacifique et les Rocheuses. Vancouver y est la grande ville, entourée de montagnes et de forêts.",
            capital:
              "Victoria n’est pas sur le continent mais sur l’île de Vancouver. Elle porte le nom de la reine Victoria.",
          },
          ["British Columbia"],
        ),
        province("AB", "Alberta", "Edmonton", {
          location:
            "Entre la Colombie-Britannique et la Saskatchewan, au pied des Rocheuses. Les parcs de Banff et de Jasper y sont célèbres.",
          capital:
            "Edmonton, au bord de la rivière Saskatchewan Nord, a l’un des plus grands centres commerciaux d’Amérique du Nord.",
        }),
        province("SK", "Saskatchewan", "Regina", {
          location:
            "Au cœur des Prairies, entre l’Alberta et le Manitoba. Ses frontières sont presque toutes des lignes droites.",
          capital:
            "Regina, « reine » en latin, porte ce nom en l’honneur de la reine Victoria. La Gendarmerie royale y forme ses agents.",
        }),
        province("MB", "Manitoba", "Winnipeg", {
          location:
            "Au centre du pays, des Prairies jusqu’à la baie d’Hudson. Churchill, sur sa côte, est la capitale mondiale de l’ours polaire.",
          capital:
            "Winnipeg est née au confluent de la rivière Rouge et de l’Assiniboine. Le quartier de Saint-Boniface y parle français.",
        }),
        province(
          "NB",
          "Nouveau-Brunswick",
          "Fredericton",
          {
            location:
              "À l’est, au bord du Québec et du Maine. C’est la seule province officiellement bilingue, avec de nombreux Acadiens.",
            capital:
              "Fredericton, sur le fleuve Saint-Jean, a été choisie plutôt que Saint-Jean, la plus grande ville, plus exposée en cas d’attaque.",
          },
          ["New Brunswick"],
        ),
        province(
          "NS",
          "Nouvelle-Écosse",
          "Halifax",
          {
            location:
              "Une péninsule sur l’Atlantique, à l’est. Son nom, Nova Scotia en latin, veut dire « Nouvelle-Écosse ».",
            capital:
              "Halifax, grand port, a été dévastée en 1917 par l’explosion d’un navire chargé de munitions, l’une des plus fortes avant l’arme atomique.",
          },
          ["Nova Scotia"],
        ),
        province(
          "PE",
          "Île-du-Prince-Édouard",
          "Charlottetown",
          {
            location:
              "La plus petite province, une île du golfe du Saint-Laurent. Un pont de 13 km la relie au continent.",
            capital:
              "Charlottetown a accueilli en 1864 la conférence qui a mené à la création du Canada, d’où son surnom de « berceau de la Confédération ».",
          },
          ["Prince Edward Island"],
        ),
        province(
          "NL",
          "Terre-Neuve-et-Labrador",
          "St. John’s",
          {
            location:
              "La province la plus à l’est : l’île de Terre-Neuve et le Labrador, sur le continent. Elle n’a rejoint le Canada qu’en 1949.",
            capital:
              "St. John’s, aux maisons colorées, est l’une des plus anciennes villes d’Amérique du Nord. Elle est plus proche de l’Irlande que de Vancouver.",
          },
          ["Newfoundland and Labrador", "Terre-Neuve"],
        ),
        territory("YT", "Yukon", "Whitehorse", {
          location:
            "Le territoire du nord-ouest, à la frontière de l’Alaska. La ruée vers l’or du Klondike y a attiré des milliers de chercheurs en 1896.",
          capital:
            "Whitehorse doit son nom aux rapides du fleuve Yukon, dont l’écume rappelait la crinière de chevaux blancs.",
        }),
        territory(
          "NT",
          "Territoires du Nord-Ouest",
          "Yellowknife",
          {
            location:
              "Au centre du Grand Nord, entre le Yukon et le Nunavut, autour du Grand lac des Esclaves et du fleuve Mackenzie.",
            capital:
              "Yellowknife, au bord du Grand lac des Esclaves, est réputée pour ses aurores boréales et ses mines de diamants.",
          },
          ["Northwest Territories"],
        ),
        territory("NU", "Nunavut", "Iqaluit", {
          location:
            "Le plus grand et le moins peuplé des territoires, au nord-est, avec les îles de l’Arctique. Créé en 1999, il est surtout peuplé d’Inuits.",
          capital:
            "Iqaluit, sur l’île de Baffin, veut dire « l’endroit aux poissons » en inuktitut. On n’y arrive qu’en avion ou en bateau.",
        }),
      ],
    },
  ],
};
