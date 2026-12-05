import { europeTag, geographyTag, mapsTag } from "../../look.ts";
import { type AtlasCourse, type Seat } from "../../atlas.ts";
import { nouns, place, seat } from "./place.ts";

const canton = (
  code: string,
  name: string,
  chefLieu: string | Seat,
  descriptions: { readonly location: string; readonly capital: string },
  alternativeNames: ReadonlyArray<string> = [],
) => place(`CH-${code}`, name, nouns.canton, { capital: chefLieu, descriptions, alternativeNames });

/**
 * The Suisse Course: the 26 cantons, from the French- and Italian-speaking
 * west and south to the east. Drafted for human review.
 */
export const switzerland: AtlasCourse = {
  id: "switzerland",
  title: "Suisse",
  look: { icon: "map", tags: [geographyTag, mapsTag, europeTag] },
  map: "ch",
  factKinds: ["location", "capital"],
  capitalNoun: nouns.chefLieu,
  placesNoun: nouns.canton,
  lessons: [
    {
      id: "switzerland-romandie-and-ticino",
      title: "Suisse romande et Tessin",
      places: [
        canton("GE", "Genève", "Genève", {
          location:
            "Tout au sud-ouest, à la pointe du lac Léman, presque entièrement entouré par la France.",
          capital:
            "Genève accueille le siège européen de l’ONU et la Croix-Rouge. Son jet d’eau monte à 140 mètres au-dessus du lac.",
        }),
        canton("VD", "Vaud", "Lausanne", {
          location:
            "Sur la rive nord du lac Léman, entre le Jura et les Alpes. Ses vignes en terrasses de Lavaux plongent dans le lac.",
          capital:
            "Lausanne, bâtie en pente au-dessus du Léman, accueille le Comité international olympique.",
        }),
        canton(
          "VS",
          "Valais",
          "Sion",
          {
            location:
              "Au sud, la haute vallée du Rhône, entourée des plus hauts sommets des Alpes, comme le Cervin, au-dessus de Zermatt.",
            capital:
              "Sion est dominée par deux collines, chacune coiffée d’un château : Valère et Tourbillon.",
          },
          ["Wallis"],
        ),
        canton(
          "TI",
          "Tessin",
          seat("Bellinzone", "Bellinzona"),
          {
            location:
              "Au sud des Alpes, le canton où l’on parle italien, avec les lacs Majeur et de Lugano.",
            capital:
              "Bellinzone, qui garde la route des cols alpins, est défendue par trois châteaux classés à l’UNESCO.",
          },
          ["Ticino"],
        ),
        canton("NE", "Neuchâtel", "Neuchâtel", {
          location:
            "À l’ouest, entre le lac de Neuchâtel et le Jura, le long de la France. C’est le berceau de l’horlogerie suisse.",
          capital:
            "Neuchâtel, au bord de son lac, a longtemps appartenu au roi de Prusse, jusqu’en 1857.",
        }),
        canton(
          "FR",
          "Fribourg",
          "Fribourg",
          {
            location:
              "À l’ouest, entre Berne et Vaud, à cheval sur la frontière des langues : on y parle français et allemand.",
            capital:
              "Fribourg, sur un méandre de la Sarine, garde une vieille ville médiévale. Le gruyère vient d’un village du canton.",
          },
          ["Freiburg"],
        ),
        canton("JU", "Jura", "Delémont", {
          location:
            "Au nord-ouest, dans les montagnes du Jura, le long de la France. C’est le plus jeune canton, séparé de Berne en 1979.",
          capital:
            "Delémont, petite ville au cœur du Jura, est devenue chef-lieu quand le canton est né, en 1979.",
        }),
      ],
    },
    {
      id: "switzerland-plateau-and-north",
      title: "Plateau et Nord",
      places: [
        canton(
          "BE",
          "Berne",
          seat("Berne", "Bern"),
          {
            location:
              "Un grand canton au centre-ouest, des montagnes de l’Oberland jusqu’au Jura. On y parle surtout allemand, et un peu français.",
            capital:
              "Berne est la « ville fédérale », siège du gouvernement suisse. Son vieux quartier est entouré par une boucle de l’Aar.",
          },
          ["Bern"],
        ),
        canton(
          "ZH",
          "Zurich",
          seat("Zurich", "Zürich"),
          {
            location: "Au nord, autour du lac de Zurich. C’est le canton le plus peuplé de Suisse.",
            capital:
              "Zurich, la plus grande ville de Suisse, est un grand centre financier. Sa rue commerçante, la Bahnhofstrasse, est l’une des plus chères du monde.",
          },
          ["Zürich"],
        ),
        canton(
          "LU",
          "Lucerne",
          seat("Lucerne", "Luzern"),
          {
            location:
              "Au centre de la Suisse, autour du lac des Quatre-Cantons. Le mont Pilate le domine.",
            capital:
              "Lucerne est célèbre pour son pont de la Chapelle, un pont couvert en bois du XIVe siècle, décoré de peintures.",
          },
          ["Luzern"],
        ),
        canton(
          "BS",
          "Bâle-Ville",
          seat("Bâle", "Basel"),
          {
            location:
              "Le plus petit canton, tout au nord, là où la Suisse touche la France et l’Allemagne, sur le Rhin.",
            capital:
              "Bâle, ville de la chimie et de l’art, accueille la plus grande foire d’art contemporain du monde.",
          },
          ["Basel-Stadt"],
        ),
        canton(
          "BL",
          "Bâle-Campagne",
          "Liestal",
          {
            location:
              "Au nord, autour de Bâle-Ville, le long de la France. Il s’est séparé de Bâle en 1833, après une révolte.",
            capital:
              "Liestal, petite ville médiévale, fête chaque printemps le Chienbäse, un défilé de chariots en flammes.",
          },
          ["Basel-Landschaft"],
        ),
        canton(
          "AG",
          "Argovie",
          "Aarau",
          {
            location:
              "Au nord, le long du Rhin et de l’Allemagne, là où l’Aar, la Reuss et la Limmat se rejoignent.",
            capital:
              "Aarau a été la première capitale de la Suisse, pendant quelques mois de la République helvétique, en 1798.",
          },
          ["Aargau"],
        ),
        canton(
          "SO",
          "Soleure",
          "Soleure",
          {
            location:
              "Au nord-ouest, entre le Jura et le Plateau, en forme de puzzle aux morceaux séparés.",
            capital:
              "Soleure est obsédée par le nombre 11 : 11 églises, 11 fontaines, et une cathédrale aux 11 autels.",
          },
          ["Solothurn"],
        ),
        canton(
          "SH",
          "Schaffhouse",
          "Schaffhouse",
          {
            location:
              "Tout au nord, sur la rive droite du Rhin, presque entièrement entouré par l’Allemagne.",
            capital: "Schaffhouse est voisine des chutes du Rhin, les plus puissantes d’Europe.",
          },
          ["Schaffhausen"],
        ),
        canton(
          "ZG",
          "Zoug",
          "Zoug",
          {
            location:
              "Un tout petit canton au centre, autour du lac de Zoug, entre Zurich et Lucerne.",
            capital:
              "Zoug attire de nombreuses entreprises du monde entier grâce à ses impôts très bas.",
          },
          ["Zug"],
        ),
      ],
    },
    {
      id: "switzerland-east-and-centre",
      title: "Est et Suisse centrale",
      places: [
        canton(
          "GR",
          "Grisons",
          seat("Coire", "Chur"),
          {
            location:
              "Le plus grand canton, au sud-est, le long de l’Italie et de l’Autriche. On y parle allemand, italien et romanche.",
            capital:
              "Coire est l’une des plus anciennes villes de Suisse, habitée depuis plus de 5 000 ans.",
          },
          ["Graubünden"],
        ),
        canton(
          "SG",
          "Saint-Gall",
          "Saint-Gall",
          {
            location:
              "À l’est, entre le lac de Constance et les Alpes. Il entoure les deux cantons d’Appenzell.",
            capital:
              "Saint-Gall est célèbre pour son abbaye et sa bibliothèque, l’une des plus anciennes du monde, classées à l’UNESCO.",
          },
          ["Sankt Gallen", "St. Gallen"],
        ),
        canton(
          "TG",
          "Thurgovie",
          "Frauenfeld",
          {
            location:
              "Au nord-est, sur la rive sud du lac de Constance, face à l’Allemagne. Ses vergers de pommes lui valent le surnom de « Mostindien ».",
            capital:
              "Frauenfeld accueille chaque été l’un des plus grands festivals de hip-hop d’Europe.",
          },
          ["Thurgau"],
        ),
        canton(
          "AR",
          "Appenzell Rhodes-Extérieures",
          "Herisau",
          {
            location:
              "À l’est, enclavé dans Saint-Gall. Il entoure à son tour Appenzell Rhodes-Intérieures.",
            capital:
              "Herisau, la plus grande ville des deux Appenzell, accueille le gouvernement et le parlement du canton.",
          },
          ["Appenzell Ausserrhoden"],
        ),
        canton(
          "AI",
          "Appenzell Rhodes-Intérieures",
          "Appenzell",
          {
            location:
              "À l’est, enclavé dans Rhodes-Extérieures, au pied du Säntis. C’est le canton le moins peuplé.",
            capital:
              "À Appenzell, les citoyens votent encore à main levée sur la place, lors de la Landsgemeinde. Les femmes n’y votent que depuis 1990.",
          },
          ["Appenzell Innerrhoden"],
        ),
        canton(
          "GL",
          "Glaris",
          "Glaris",
          {
            location:
              "À l’est, une vallée de montagne entourée de hauts sommets, au sud du lac de Walenstadt.",
            capital:
              "Glaris est connue pour sa Landsgemeinde, où le peuple vote à main levée, et pour un fromage vert, le schabziger.",
          },
          ["Glarus"],
        ),
        canton("UR", "Uri", "Altdorf", {
          location:
            "Au centre, sur la route du col du Saint-Gothard. C’est l’un des trois cantons qui ont fondé la Suisse en 1291.",
          capital:
            "Altdorf est la ville de Guillaume Tell, qui selon la légende y a tiré une flèche dans une pomme posée sur la tête de son fils.",
        }),
        canton(
          "SZ",
          "Schwytz",
          "Schwytz",
          {
            location:
              "Au centre, au bord du lac des Quatre-Cantons. Il a donné son nom et son drapeau à toute la Suisse.",
            capital:
              "Schwytz conserve le pacte fédéral de 1291, qui a uni les trois premiers cantons. Le couteau suisse vient d’Ibach, tout près.",
          },
          ["Schwyz"],
        ),
        canton(
          "OW",
          "Obwald",
          "Sarnen",
          {
            location:
              "Au centre, au sud du lac des Quatre-Cantons. Avec Nidwald, il formait autrefois l’Unterwald, l’un des cantons fondateurs.",
            capital:
              "Sarnen, au bord du lac du même nom, garde le Livre blanc de Sarnen, qui raconte la légende de Guillaume Tell.",
          },
          ["Obwalden"],
        ),
        canton(
          "NW",
          "Nidwald",
          "Stans",
          {
            location: "Au centre, sur la rive sud du lac des Quatre-Cantons, à côté d’Obwald.",
            capital:
              "Stans est au pied du Stanserhorn, qu’on gravit en partie avec un téléphérique à deux étages, au toit ouvert.",
          },
          ["Nidwalden"],
        ),
      ],
    },
  ],
};
