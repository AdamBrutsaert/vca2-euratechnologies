import { europeTag, geographyTag, mapsTag } from "../../look.ts";
import { type AtlasCourse, type Seat } from "../../atlas.ts";
import { nouns, place, seat } from "./place.ts";

const land = (
  code: string,
  name: string,
  capital: string | Seat,
  descriptions: { readonly location: string; readonly capital: string },
  alternativeNames: ReadonlyArray<string> = [],
) => place(`DE-${code}`, name, nouns.land, { capital, descriptions, alternativeNames });

/** The Allemagne Course: the 16 Länder in a single Lesson. Drafted for human review. */
export const germany: AtlasCourse = {
  id: "germany",
  title: "Allemagne",
  look: { icon: "map", tags: [geographyTag, mapsTag, europeTag] },
  map: "de",
  factKinds: ["location", "capital"],
  capitalNoun: nouns.capital,
  placesNoun: nouns.land,
  lessons: [
    {
      id: "germany-lander",
      title: "Länder",
      places: [
        land(
          "BY",
          "Bavière",
          seat("Munich", "München"),
          {
            location:
              "Le plus grand Land, au sud-est, au pied des Alpes, entre l’Autriche et la Tchéquie. Le château de Neuschwanstein y a inspiré Disney.",
            capital:
              "Munich est célèbre pour sa fête de la bière, l’Oktoberfest, qui commence en septembre, et pour son club de football, le Bayern.",
          },
          ["Bayern"],
        ),
        land("BE", "Berlin", "Berlin", {
          location:
            "Une ville-État, enclavée dans le Brandebourg, à l’est du pays. C’est la capitale de toute l’Allemagne.",
          capital:
            "Ville et Land à la fois, Berlin est sa propre capitale. La porte de Brandebourg en est le symbole.",
        }),
        land(
          "HH",
          "Hambourg",
          seat("Hambourg", "Hamburg"),
          {
            location:
              "Une ville-État au nord, sur l’Elbe, à une centaine de kilomètres de la mer du Nord.",
            capital:
              "Hambourg, deuxième ville d’Allemagne, a l’un des plus grands ports d’Europe et plus de ponts que Venise.",
          },
          ["Hamburg"],
        ),
        land(
          "NW",
          "Rhénanie-du-Nord-Westphalie",
          "Düsseldorf",
          {
            location:
              "À l’ouest, le long des Pays-Bas et de la Belgique, traversé par le Rhin. C’est le Land le plus peuplé, avec la Ruhr et Cologne.",
            capital:
              "Düsseldorf, sur le Rhin, est une ville de la mode. Elle a été préférée à Cologne, sa grande rivale, plus peuplée.",
          },
          ["Nordrhein-Westfalen"],
        ),
        land(
          "BW",
          "Bade-Wurtemberg",
          "Stuttgart",
          {
            location:
              "Au sud-ouest, le long du Rhin, face à l’Alsace et à la Suisse. La Forêt-Noire et ses coucous y sont célèbres.",
            capital:
              "Stuttgart est la ville de l’automobile : Mercedes-Benz et Porsche y ont leur siège et leur musée.",
          },
          ["Baden-Württemberg"],
        ),
        land(
          "NI",
          "Basse-Saxe",
          seat("Hanovre", "Hannover"),
          {
            location:
              "Au nord-ouest, entre les Pays-Bas et l’Elbe, sur la mer du Nord. Le deuxième Land par la taille entoure la ville de Brême.",
            capital:
              "Hanovre accueille de grandes foires internationales. Ses princes sont devenus rois d’Angleterre en 1714.",
          },
          ["Niedersachsen"],
        ),
        land(
          "HE",
          "Hesse",
          "Wiesbaden",
          {
            location:
              "Au centre-ouest du pays. Francfort, ses gratte-ciel et la Banque centrale européenne y sont.",
            capital:
              "Wiesbaden est une ville d’eaux thermales, voisine de Francfort, beaucoup plus grande, qui n’est pas la capitale.",
          },
          ["Hessen"],
        ),
        land(
          "SN",
          "Saxe",
          seat("Dresde", "Dresden"),
          {
            location:
              "À l’est, le long de la Pologne et de la Tchéquie. Leipzig y a lancé les manifestations qui ont fait tomber le Mur en 1989.",
            capital:
              "Dresde, la « Florence de l’Elbe », a été détruite par les bombes en 1945. Son église Notre-Dame a été rebâtie pierre par pierre.",
          },
          ["Sachsen"],
        ),
        land(
          "RP",
          "Rhénanie-Palatinat",
          seat("Mayence", "Mainz"),
          {
            location:
              "À l’ouest, le long de la France, de la Belgique et du Luxembourg. Les vallées du Rhin et de la Moselle y sont couvertes de vignes.",
            capital:
              "Mayence, au confluent du Rhin et du Main, est la ville de Gutenberg, qui y a inventé l’imprimerie vers 1450.",
          },
          ["Rheinland-Pfalz"],
        ),
        land("SH", "Schleswig-Holstein", "Kiel", {
          location:
            "Le Land le plus au nord, entre la mer du Nord et la Baltique, à la frontière du Danemark.",
          capital:
            "Kiel, port de la Baltique, a donné son nom à un canal qui relie les deux mers en traversant le Land.",
        }),
        land(
          "BB",
          "Brandebourg",
          "Potsdam",
          {
            location:
              "À l’est, autour de Berlin, le long de la Pologne. Ses forêts et ses lacs entourent la capitale.",
            capital:
              "Potsdam, tout près de Berlin, abrite Sans-Souci, le château du roi de Prusse Frédéric le Grand.",
          },
          ["Brandenburg"],
        ),
        land(
          "MV",
          "Mecklembourg-Poméranie-Occidentale",
          "Schwerin",
          {
            location:
              "Au nord-est, sur la mer Baltique, le long de la Pologne. L’île de Rügen y est célèbre pour ses falaises de craie.",
            capital: "Schwerin a un château de conte de fées, posé sur une île au milieu d’un lac.",
          },
          ["Mecklenburg-Vorpommern"],
        ),
        land(
          "ST",
          "Saxe-Anhalt",
          seat("Magdebourg", "Magdeburg"),
          {
            location:
              "Au centre-est, traversé par l’Elbe. Luther y a lancé la Réforme en 1517, à Wittemberg.",
            capital:
              "Magdebourg, sur l’Elbe, a un pont-canal qui fait passer des bateaux au-dessus du fleuve.",
          },
          ["Sachsen-Anhalt"],
        ),
        land(
          "TH",
          "Thuringe",
          "Erfurt",
          {
            location:
              "Au centre du pays, couvert par la forêt de Thuringe. Goethe et Schiller ont vécu à Weimar.",
            capital:
              "Erfurt garde un pont couvert de maisons, le Krämerbrücke, l’un des plus longs d’Europe encore habités.",
          },
          ["Thüringen"],
        ),
        land(
          "SL",
          "Sarre",
          seat("Sarrebruck", "Saarbrücken"),
          {
            location:
              "Un petit Land à l’ouest, le long de la Lorraine. Il n’est redevenu allemand qu’en 1957.",
            capital:
              "Sarrebruck, sur la Sarre, n’est qu’à quelques kilomètres de la France. On y apprend beaucoup le français.",
          },
          ["Saarland"],
        ),
        land(
          "HB",
          "Brême",
          seat("Brême", "Bremen"),
          {
            location:
              "Le plus petit Land : deux villes, Brême et Bremerhaven, enclavées dans la Basse-Saxe.",
            capital:
              "Brême est la ville des Musiciens de Brême, le conte des frères Grimm : un âne, un chien, un chat et un coq.",
          },
          ["Bremen"],
        ),
      ],
    },
  ],
};
