import type { Lesson } from "../index.ts";
import { capital, country } from "./country.ts";

/** The Americas' Lessons, in Course order. */
export const americas: ReadonlyArray<Lesson> = [
  {
    id: "north-america",
    title: "Amérique du Nord",
    countries: [
      country("US", "États-Unis", capital("Washington", "Washington DC"), {
        alternativeNames: ["USA", "US", "États-Unis d’Amérique"],
      }),
      country("CA", "Canada", "Ottawa"),
      country("MX", "Mexique", capital("Mexico", "Mexico City", "Ciudad de México")),
    ],
  },
  {
    id: "south-america",
    title: "Amérique du Sud",
    prerequisites: ["north-america"],
    countries: [
      country("BR", "Brésil", capital("Brasilia", "Brasília")),
      country("AR", "Argentine", "Buenos Aires"),
      country("CL", "Chili", capital("Santiago", "Santiago du Chili", "Santiago de Chile")),
      country("PE", "Pérou", "Lima"),
      country("CO", "Colombie", "Bogota"),
      country("VE", "Venezuela", "Caracas"),
      // Sucre is the constitutional capital; La Paz is the seat of government.
      country("BO", "Bolivie", [capital("Sucre"), capital("La Paz")]),
      country("EC", "Équateur", "Quito"),
      country("UY", "Uruguay", "Montevideo"),
      country("PY", "Paraguay", "Asuncion"),
      country("GY", "Guyana", "Georgetown"),
      country("SR", "Suriname", "Paramaribo", { alternativeNames: ["Surinam"] }),
    ],
  },
  {
    id: "central-america",
    title: "Amérique centrale",
    prerequisites: ["north-america"],
    countries: [
      country("GT", "Guatemala", capital("Guatemala", "Ciudad de Guatemala", "Guatemala City")),
      country("BZ", "Belize", "Belmopan"),
      country("HN", "Honduras", "Tegucigalpa"),
      country("SV", "Salvador", "San Salvador", { alternativeNames: ["El Salvador"] }),
      country("NI", "Nicaragua", "Managua"),
      country("CR", "Costa Rica", "San José"),
      country("PA", "Panama", capital("Panama", "Panama City", "Ciudad de Panamá")),
    ],
  },
  {
    id: "caribbean",
    title: "Caraïbes",
    prerequisites: ["central-america"],
    countries: [
      country("CU", "Cuba", capital("La Havane", "La Habana")),
      country("JM", "Jamaïque", "Kingston"),
      country("HT", "Haïti", "Port-au-Prince"),
      country("DO", "République dominicaine", capital("Saint-Domingue", "Santo Domingo")),
      country("BS", "Bahamas", "Nassau"),
      country("BB", "Barbade", "Bridgetown"),
      country("TT", "Trinité-et-Tobago", capital("Port-d’Espagne", "Port of Spain")),
      country("AG", "Antigua-et-Barbuda", "Saint John’s"),
      country("DM", "Dominique", "Roseau"),
      country("GD", "Grenade", capital("Saint-Georges", "Saint George’s")),
      country("KN", "Saint-Christophe-et-Niévès", "Basseterre", {
        alternativeNames: ["Saint-Kitts-et-Nevis", "Saint-Kitts-et-Niévès"],
      }),
      country("LC", "Sainte-Lucie", "Castries"),
      country("VC", "Saint-Vincent-et-les-Grenadines", "Kingstown"),
    ],
  },
];
