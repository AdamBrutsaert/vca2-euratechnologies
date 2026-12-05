import { europeTag, geographyTag, mapsTag } from "../../look.ts";
import { type AtlasCourse, type Seat } from "../../atlas.ts";
import { nouns, place, seat } from "./place.ts";

const region = (
  code: string,
  name: string,
  chefLieu: string | Seat,
  descriptions: { readonly location: string; readonly capital: string },
  alternativeNames: ReadonlyArray<string> = [],
) => place(`IT-${code}`, name, nouns.region, { capital: chefLieu, descriptions, alternativeNames });

/** The Italie Course: the 20 regions, north then centre and south. Drafted for human review. */
export const italy: AtlasCourse = {
  id: "italy",
  title: "Italie",
  look: { icon: "map", tags: [geographyTag, mapsTag, europeTag] },
  map: "it",
  factKinds: ["location", "capital"],
  capitalNoun: nouns.chefLieu,
  placesNoun: nouns.region,
  lessons: [
    {
      id: "italy-north",
      title: "Italie du Nord",
      places: [
        region(
          "25",
          "Lombardie",
          seat("Milan", "Milano"),
          {
            location:
              "Au nord, entre les Alpes suisses et la plaine du Pô. Les lacs de Côme et Majeur y sont célèbres.",
            capital:
              "Milan, capitale de la mode et de l’économie, abrite la Cène de Léonard de Vinci et l’opéra de la Scala.",
          },
          ["Lombardia"],
        ),
        region(
          "34",
          "Vénétie",
          seat("Venise", "Venezia"),
          {
            location:
              "Au nord-est, de l’Adriatique aux Dolomites. Vérone, la ville de Roméo et Juliette, s’y trouve.",
            capital:
              "Venise est bâtie sur plus de cent îles reliées par des ponts. On s’y déplace en bateau sur ses canaux.",
          },
          ["Veneto"],
        ),
        region(
          "21",
          "Piémont",
          seat("Turin", "Torino"),
          {
            location:
              "Au nord-ouest, « au pied des monts », le long de la France et de la Suisse. Il est réputé pour ses truffes blanches et ses vins.",
            capital:
              "Turin a été la première capitale de l’Italie unie, en 1861. C’est la ville de Fiat et de la Juventus.",
          },
          ["Piemonte"],
        ),
        region(
          "42",
          "Ligurie",
          seat("Gênes", "Genova"),
          {
            location:
              "Une étroite bande de côte au nord-ouest, entre les montagnes et la mer, de la France à la Toscane. Les Cinque Terre y sont célèbres.",
            capital:
              "Gênes, grand port, a été une puissante république marchande. Christophe Colomb y est né.",
          },
          ["Liguria"],
        ),
        region(
          "45",
          "Émilie-Romagne",
          seat("Bologne", "Bologna"),
          {
            location:
              "Au nord, entre le Pô et les Apennins, jusqu’à l’Adriatique. C’est le pays du parmesan et du jambon de Parme.",
            capital:
              "Bologne, ville aux arcades et aux tours, a la plus ancienne université du monde occidental, fondée en 1088.",
          },
          ["Emilia-Romagna"],
        ),
        region(
          "32",
          "Trentin-Haut-Adige",
          seat("Trente", "Trento"),
          {
            location:
              "Au nord, dans les Dolomites, à la frontière de l’Autriche. Une bonne partie des habitants y parlent allemand.",
            capital:
              "Trente a accueilli au XVIe siècle le concile de Trente, qui a répondu à la Réforme protestante.",
          },
          ["Trentino-Alto Adige"],
        ),
        region(
          "36",
          "Frioul-Vénétie julienne",
          "Trieste",
          {
            location:
              "Tout au nord-est, le long de l’Autriche et de la Slovénie, au fond de l’Adriatique.",
            capital:
              "Trieste, port longtemps autrichien, n’est italienne que depuis 1918. Ses cafés étaient fréquentés par l’écrivain James Joyce.",
          },
          ["Friuli-Venezia Giulia"],
        ),
        region(
          "23",
          "Vallée d’Aoste",
          seat("Aoste", "Aosta"),
          {
            location:
              "La plus petite région, au nord-ouest, entre le mont Blanc et le Cervin, le long de la France et de la Suisse. On y parle aussi français.",
            capital:
              "Aoste, ancienne ville romaine, garde un arc et une porte antiques. Le tunnel du Mont-Blanc la relie à Chamonix.",
          },
          ["Valle d’Aosta"],
        ),
      ],
    },
    {
      id: "italy-centre-and-south",
      title: "Italie du Centre et du Sud",
      places: [
        region(
          "62",
          "Latium",
          seat("Rome", "Roma"),
          {
            location:
              "Au centre, sur la mer Tyrrhénienne, autour de Rome. Il entoure le Vatican, le plus petit État du monde.",
            capital:
              "Rome, la « Ville éternelle », a été la capitale de l’Empire romain. On y voit le Colisée et la fontaine de Trevi.",
          },
          ["Lazio"],
        ),
        region(
          "52",
          "Toscane",
          seat("Florence", "Firenze"),
          {
            location:
              "Au centre, sur la côte ouest, couverte de collines, de cyprès et de vignes. La tour penchée de Pise y est.",
            capital:
              "Florence, berceau de la Renaissance, a été gouvernée par les Médicis. Le David de Michel-Ange y est exposé.",
          },
          ["Toscana"],
        ),
        region(
          "72",
          "Campanie",
          seat("Naples", "Napoli"),
          {
            location:
              "Au sud, sur la mer Tyrrhénienne, avec la côte amalfitaine et Pompéi, ensevelie par le Vésuve en 79.",
            capital: "Naples, au pied du Vésuve, est la ville où serait née la pizza margherita.",
          },
          ["Campania"],
        ),
        region(
          "82",
          "Sicile",
          seat("Palerme", "Palermo"),
          {
            location:
              "La plus grande île de la Méditerranée, à la pointe de la botte. L’Etna, son volcan, est le plus haut et le plus actif d’Europe.",
            capital:
              "Palerme mêle des monuments arabes, normands et baroques, souvenirs de tous les peuples qui ont gouverné l’île.",
          },
          ["Sicilia"],
        ),
        region(
          "88",
          "Sardaigne",
          "Cagliari",
          {
            location:
              "Une grande île à l’ouest de la péninsule, au sud de la Corse. Ses tours de pierre, les nuraghes, ont plus de 3 000 ans.",
            capital:
              "Cagliari, au sud de l’île, a un vieux quartier perché, le Castello, qui domine le port et des étangs à flamants roses.",
          },
          ["Sardegna"],
        ),
        region(
          "75",
          "Pouilles",
          "Bari",
          {
            location:
              "Le talon de la botte, au sud-est, entre l’Adriatique et la mer Ionienne. Ses maisons rondes, les trulli, ont un toit conique.",
            capital:
              "Bari garde les reliques de saint Nicolas, venues de Turquie en 1087, que vénèrent catholiques et orthodoxes.",
          },
          ["Puglia"],
        ),
        region(
          "78",
          "Calabre",
          "Catanzaro",
          {
            location:
              "La pointe de la botte, face à la Sicile, entre la mer Tyrrhénienne et la mer Ionienne.",
            capital:
              "Catanzaro, perchée sur une colline, domine l’isthme le plus étroit d’Italie, qui sépare la mer Ionienne de la mer Tyrrhénienne.",
          },
          ["Calabria"],
        ),
        region(
          "57",
          "Marches",
          seat("Ancône", "Ancona"),
          {
            location:
              "Au centre, sur la côte de l’Adriatique, entre les Apennins et la mer. Le peintre Raphaël est né à Urbino.",
            capital:
              "Ancône, port de l’Adriatique, est bâtie sur un promontoire en forme de coude, d’où son nom grec, ankon.",
          },
          ["Marche"],
        ),
        region(
          "55",
          "Ombrie",
          seat("Pérouse", "Perugia"),
          {
            location:
              "Au centre de la péninsule, la seule région sans mer ni frontière. Saint François est né à Assise.",
            capital:
              "Pérouse, perchée sur une colline, est célèbre pour son festival de jazz et ses chocolats.",
          },
          ["Umbria"],
        ),
        region(
          "65",
          "Abruzzes",
          "L’Aquila",
          {
            location:
              "Au centre-est, sur l’Adriatique, avec les plus hauts sommets des Apennins et un grand parc national peuplé d’ours.",
            capital:
              "L’Aquila, « l’aigle », a été gravement touchée par un tremblement de terre en 2009.",
          },
          ["Abruzzo"],
        ),
        region(
          "77",
          "Basilicate",
          "Potenza",
          {
            location:
              "Au sud, entre le talon et la pointe de la botte. Matera y a des maisons troglodytes creusées dans la roche, les Sassi.",
            capital:
              "Potenza est l’un des chefs-lieux de région les plus hauts d’Italie, à plus de 800 mètres d’altitude.",
          },
          ["Basilicata"],
        ),
        region("67", "Molise", "Campobasso", {
          location:
            "Une petite région au centre-sud, sur l’Adriatique, détachée des Abruzzes en 1963.",
          capital:
            "Campobasso, « champ bas », est dominée par le château de Monforte, au sommet de la vieille ville.",
        }),
      ],
    },
  ],
};
