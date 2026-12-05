import { europeTag, franceTag, geographyTag, mapsTag } from "../../look.ts";
import { type AtlasCourse } from "../../atlas.ts";
import { nouns, place } from "./place.ts";

const region = (
  code: string,
  name: string,
  chefLieu: string,
  descriptions: { readonly location: string; readonly capital: string },
  alternativeNames: ReadonlyArray<string> = [],
) => place(code, name, nouns.region, { capital: chefLieu, descriptions, alternativeNames });

/**
 * The Régions de France Course: the 13 regions of metropolitan France since
 * 2016, then the 5 overseas ones. Drafted for human review.
 */
export const frenchRegions: AtlasCourse = {
  id: "fr-regions",
  title: "Régions de France",
  look: { icon: "map", tags: [geographyTag, mapsTag, franceTag, europeTag] },
  map: "fr-regions",
  factKinds: ["location", "capital"],
  capitalNoun: nouns.chefLieu,
  placesNoun: nouns.region,
  lessons: [
    {
      id: "metropolitan-regions",
      title: "Régions de métropole",
      places: [
        region("FR-IDF", "Île-de-France", "Paris", {
          location:
            "Au centre du Bassin parisien, autour de Paris. Petite par sa taille, c’est de loin la région la plus peuplée : près d’un Français sur cinq y vit.",
          capital:
            "Capitale de la France, Paris est aussi le chef-lieu de sa région, qui porte le nom d’une ancienne province, l’« Isle de France ».",
        }),
        region("FR-BRE", "Bretagne", "Rennes", {
          location:
            "La péninsule tout à l’ouest, entre la Manche et l’Atlantique. Elle a gardé ses frontières de l’ancien duché de Bretagne, sans la Loire-Atlantique.",
          capital:
            "Rennes accueille le Parlement de Bretagne, dont le palais a brûlé en 1994 lors d’une manifestation de pêcheurs, avant d’être restauré.",
        }),
        region("FR-NOR", "Normandie", "Rouen", {
          location:
            "Au nord-ouest, le long de la Manche. Ses deux moitiés, Haute et Basse-Normandie, ont été réunies en 2016.",
          capital:
            "Rouen, sur la Seine, est surnommée la « ville aux cent clochers ». Le conseil régional, lui, se réunit à Caen.",
        }),
        region("FR-HDF", "Hauts-de-France", "Lille", {
          location:
            "Tout au nord, entre la Manche, la mer du Nord et la Belgique. Elle réunit depuis 2016 le Nord-Pas-de-Calais et la Picardie.",
          capital:
            "Lille, la grande ville du Nord, est au cœur d’une métropole qui touche la Belgique, avec Roubaix et Tourcoing.",
        }),
        region("FR-GES", "Grand Est", "Strasbourg", {
          location:
            "À l’est, le long de la Belgique, du Luxembourg, de l’Allemagne et de la Suisse. Elle réunit depuis 2016 l’Alsace, la Lorraine et la Champagne-Ardenne.",
          capital:
            "Strasbourg, ville européenne, se trouve sur le Rhin, face à l’Allemagne. Sa cathédrale a été le plus haut bâtiment du monde pendant plus de deux siècles.",
        }),
        region("FR-PDL", "Pays de la Loire", "Nantes", {
          location:
            "À l’ouest, de part et d’autre de la Loire jusqu’à l’Atlantique. Créée dans les années 1950, elle n’a jamais été une province.",
          capital:
            "Nantes, au bord de la Loire, est la ville de Jules Verne. Elle a longtemps été la capitale de la Bretagne.",
        }),
        region("FR-CVL", "Centre-Val de Loire", "Orléans", {
          location:
            "Au centre de la France, au sud de l’Île-de-France. La vallée de la Loire et ses châteaux y sont classés à l’UNESCO.",
          capital:
            "Orléans, dans une grande boucle de la Loire, a été délivrée par Jeanne d’Arc en 1429.",
        }),
        region("FR-BFC", "Bourgogne-Franche-Comté", "Dijon", {
          location:
            "À l’est, entre le Bassin parisien et la Suisse. Elle réunit depuis 2016 la Bourgogne et ses vignes et la Franche-Comté et ses forêts.",
          capital:
            "Dijon est le chef-lieu, mais le conseil régional siège à Besançon, l’ancienne capitale de la Franche-Comté.",
        }),
        region("FR-NAQ", "Nouvelle-Aquitaine", "Bordeaux", {
          location:
            "Au sud-ouest, de la Loire aux Pyrénées : la plus grande région de France métropolitaine, aussi vaste que l’Autriche.",
          capital:
            "Bordeaux, port de la Garonne, a reçu le nom de « port de la Lune » à cause du croissant que dessine le fleuve.",
        }),
        region("FR-OCC", "Occitanie", "Toulouse", {
          location:
            "Au sud, des Pyrénées à la Méditerranée. Elle porte le nom de la langue d’oc, parlée autrefois dans tout le sud de la France.",
          capital:
            "Toulouse est le chef-lieu, mais l’assemblée régionale se réunit à Montpellier, l’ancienne capitale du Languedoc-Roussillon.",
        }),
        region("FR-ARA", "Auvergne-Rhône-Alpes", "Lyon", {
          location:
            "Au centre-est, des volcans d’Auvergne au mont Blanc. Elle touche la Suisse et l’Italie.",
          capital:
            "Lyon, au confluent du Rhône et de la Saône, est la deuxième ville de France par la taille de son agglomération.",
        }),
        region(
          "FR-PAC",
          "Provence-Alpes-Côte d’Azur",
          "Marseille",
          {
            location:
              "Au sud-est, entre le Rhône, les Alpes, l’Italie et la Méditerranée. On l’appelle souvent par ses initiales, PACA.",
            capital:
              "Marseille, le plus grand port de France, est la deuxième ville du pays par sa population.",
          },
          ["PACA", "Région Sud"],
        ),
        region("FR-COR", "Corse", "Ajaccio", {
          location:
            "Une île de la Méditerranée, au sud-est de Nice et au nord de la Sardaigne. Ses montagnes plongent directement dans la mer.",
          capital:
            "Ajaccio, ville natale de Napoléon, accueille l’Assemblée de Corse, qui gère l’île à la place d’un conseil régional.",
        }),
      ],
    },
    {
      id: "overseas-regions",
      title: "Régions d’outre-mer",
      places: [
        region("FR-GP", "Guadeloupe", "Basse-Terre", {
          location:
            "Dans les Antilles, entre l’Atlantique et la mer des Caraïbes. Région et département à la fois, comme les autres régions d’outre-mer.",
          capital:
            "Basse-Terre, sur l’île du même nom, a été fondée en 1643. Elle est dominée par le volcan de la Soufrière.",
        }),
        region("FR-MQ", "Martinique", "Fort-de-France", {
          location:
            "Une île des Antilles, entre la Dominique et Sainte-Lucie. Les Amérindiens l’appelaient Madinina, « l’île aux fleurs ».",
          capital:
            "Fort-de-France, au fond d’une grande baie, a remplacé Saint-Pierre, détruite par l’éruption de la montagne Pelée en 1902.",
        }),
        region("FR-GF", "Guyane", "Cayenne", {
          location:
            "Sur la côte nord de l’Amérique du Sud. C’est la seule région française sur un continent autre que l’Europe.",
          capital:
            "Cayenne est bâtie sur une presqu’île entre deux fleuves. Son marché est réputé pour ses épices et ses fruits tropicaux.",
        }),
        region(
          "FR-RE",
          "La Réunion",
          "Saint-Denis",
          {
            location:
              "Une île volcanique de l’océan Indien, à 700 km à l’est de Madagascar. Ses cirques et ses pitons sont classés à l’UNESCO.",
            capital:
              "Saint-Denis, au nord de l’île, a de belles maisons créoles en bois et un jardin botanique planté au XVIIIe siècle, le Jardin de l’État.",
          },
          ["Réunion"],
        ),
        region("FR-YT", "Mayotte", "Mamoudzou", {
          location:
            "Dans l’océan Indien, entre Madagascar et l’Afrique. C’est la plus récente des régions françaises, depuis 2011.",
          capital:
            "Mamoudzou est la plus grande ville de Mayotte. Des barges la relient à Petite-Terre, où se trouve l’aéroport.",
        }),
      ],
    },
  ],
};
