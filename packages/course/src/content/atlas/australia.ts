import { geographyTag, mapsTag, oceaniaTag } from "../../look.ts";
import { type AtlasCourse, type Noun, type Seat } from "../../atlas.ts";
import { nouns, place, seat } from "./place.ts";

const division =
  (noun: Noun) =>
  (
    code: string,
    name: string,
    capital: string | Seat,
    descriptions: { readonly location: string; readonly capital: string },
    alternativeNames: ReadonlyArray<string> = [],
  ) =>
    place(`AU-${code}`, name, noun, { capital, descriptions, alternativeNames });

const state = division(nouns.state);
const territory = division(nouns.territory);

/** The Australie Course: its 6 states and 2 territories in a single Lesson. Drafted for human review. */
export const australia: AtlasCourse = {
  id: "australia",
  title: "Australie",
  look: { icon: "map", tags: [geographyTag, mapsTag, oceaniaTag] },
  map: "au",
  factKinds: ["location", "capital"],
  capitalNoun: nouns.capital,
  placesNoun: { word: "État ou territoire", feminine: false, elided: true },
  lessons: [
    {
      id: "australia-states-and-territories",
      title: "États et territoires",
      places: [
        state(
          "NSW",
          "Nouvelle-Galles du Sud",
          "Sydney",
          {
            location:
              "Au sud-est, sur le Pacifique. C’est l’État le plus peuplé, où les premiers colons britanniques ont débarqué en 1788.",
            capital:
              "Sydney, la plus grande ville d’Australie, est célèbre pour son opéra aux toits en forme de voiles et son pont du port.",
          },
          ["New South Wales"],
        ),
        state("VIC", "Victoria", "Melbourne", {
          location:
            "Le plus petit État du continent, tout au sud-est. Sa route de l’océan longe des falaises et des rochers, les Douze Apôtres.",
          capital:
            "Melbourne accueille chaque janvier l’Open d’Australie de tennis. Elle a été la capitale du pays de 1901 à 1927.",
        }),
        state("QLD", "Queensland", "Brisbane", {
          location:
            "Au nord-est, chaud et tropical. La Grande Barrière de corail, le plus grand récif du monde, longe sa côte.",
          capital:
            "Brisbane, sur une rivière sinueuse, accueillera les Jeux olympiques d’été de 2032.",
        }),
        state(
          "WA",
          "Australie-Occidentale",
          "Perth",
          {
            location:
              "Le plus grand État, qui couvre tout le tiers ouest du pays, surtout du désert. Il est quatre fois plus grand que la France.",
            capital:
              "Perth est l’une des grandes villes les plus isolées du monde : Adélaïde, la plus proche, est à plus de 2 000 km.",
          },
          ["Western Australia"],
        ),
        state(
          "SA",
          "Australie-Méridionale",
          seat("Adélaïde", "Adelaide"),
          {
            location:
              "Au centre-sud, sur la côte sud, entre l’Australie-Occidentale et la Nouvelle-Galles du Sud. Ses vignobles sont réputés.",
            capital:
              "Adélaïde porte le nom de la reine Adélaïde, épouse du roi Guillaume IV. On l’appelle la « ville des églises ».",
          },
          ["South Australia"],
        ),
        state(
          "TAS",
          "Tasmanie",
          "Hobart",
          {
            location:
              "Une île au sud du continent, de l’autre côté du détroit de Bass. Le diable de Tasmanie, un petit marsupial, n’y vit qu’ici.",
            capital:
              "Hobart, au pied du mont Wellington, est le point de départ des expéditions vers l’Antarctique.",
          },
          ["Tasmania"],
        ),
        territory(
          "NT",
          "Territoire du Nord",
          "Darwin",
          {
            location:
              "Au centre-nord, entre déserts et forêts tropicales. Le rocher sacré d’Uluru, rouge au coucher du soleil, est dans son sud.",
            capital:
              "Darwin porte le nom du savant Charles Darwin. Elle a été rebâtie après le cyclone Tracy, qui l’a dévastée à Noël 1974.",
          },
          ["Northern Territory"],
        ),
        territory(
          "ACT",
          "Territoire de la capitale australienne",
          "Canberra",
          {
            location:
              "Un petit territoire enclavé dans la Nouvelle-Galles du Sud, créé pour accueillir la capitale fédérale.",
            capital:
              "Canberra a été bâtie de toutes pièces au XXe siècle, à mi-chemin entre Sydney et Melbourne, qui se disputaient le titre.",
          },
          ["Australian Capital Territory"],
        ),
      ],
    },
  ],
};
