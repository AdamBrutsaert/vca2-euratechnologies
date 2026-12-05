import type { Lesson } from "../index.ts";
import { capital, country } from "./country.ts";

/** Africa's Lessons, in Course order. */
export const africa: ReadonlyArray<Lesson> = [
  {
    id: "north-africa",
    title: "Afrique du Nord",
    countries: [
      country("MA", "Maroc", "Rabat"),
      country("EG", "Égypte", [capital("Le Caire", "Cairo")]),
      country("DZ", "Algérie", [capital("Alger", "Algiers")]),
      country("TN", "Tunisie", "Tunis"),
      country("LY", "Libye", "Tripoli"),
      country("SD", "Soudan", "Khartoum"),
    ],
  },
  {
    id: "west-africa",
    title: "Afrique de l’Ouest",
    prerequisites: ["north-africa"],
    countries: [
      country("SN", "Sénégal", "Dakar"),
      // Yamoussoukro is the official capital; Abidjan holds most of the government.
      country("CI", "Côte d’Ivoire", [capital("Yamoussoukro"), capital("Abidjan")], {
        alternativeNames: ["Côte d'Ivoire", "Ivory Coast"],
      }),
      country("ML", "Mali", "Bamako"),
      country("NG", "Nigeria", "Abuja", { alternativeNames: ["Nigéria"] }),
      country("GH", "Ghana", "Accra"),
      country("BF", "Burkina Faso", [capital("Ouagadougou", "Ouaga")], {
        alternativeNames: ["Burkina"],
      }),
      country("NE", "Niger", "Niamey"),
      // Porto-Novo is the official capital; Cotonou is the seat of government.
      country("BJ", "Bénin", [capital("Porto-Novo"), capital("Cotonou")]),
      country("TG", "Togo", "Lomé"),
      country("GN", "Guinée", "Conakry", { alternativeNames: ["Guinée-Conakry"] }),
      country("MR", "Mauritanie", "Nouakchott"),
      country("CV", "Cap-Vert", "Praia", { alternativeNames: ["Cabo Verde"] }),
      country("GM", "Gambie", "Banjul"),
      country("GW", "Guinée-Bissau", "Bissau"),
      country("SL", "Sierra Leone", "Freetown"),
      country("LR", "Liberia", "Monrovia", { alternativeNames: ["Libéria"] }),
    ],
  },
  {
    id: "southern-africa",
    title: "Afrique australe",
    prerequisites: ["east-africa"],
    countries: [
      // Executive, legislative and judicial capitals.
      country("ZA", "Afrique du Sud", [
        capital("Pretoria", "Tshwane"),
        capital("Le Cap", "Cape Town"),
        capital("Bloemfontein"),
      ]),
      country("MZ", "Mozambique", "Maputo"),
      country("AO", "Angola", "Luanda"),
      country("NA", "Namibie", "Windhoek"),
      country("BW", "Botswana", "Gaborone"),
      country("ZW", "Zimbabwe", "Harare"),
      country("ZM", "Zambie", "Lusaka"),
      country("MW", "Malawi", "Lilongwe"),
      // Administrative and royal-legislative capitals.
      country("SZ", "Eswatini", [capital("Mbabane"), capital("Lobamba")], {
        alternativeNames: ["Swaziland"],
      }),
      country("LS", "Lesotho", "Maseru"),
    ],
  },
  {
    id: "east-africa",
    title: "Afrique de l’Est",
    prerequisites: ["north-africa"],
    countries: [
      country("KE", "Kenya", "Nairobi"),
      country("ET", "Éthiopie", [capital("Addis-Abeba", "Addis Ababa")]),
      country("TZ", "Tanzanie", "Dodoma"),
      country("UG", "Ouganda", "Kampala", { alternativeNames: ["Uganda"] }),
      country("RW", "Rwanda", "Kigali"),
      // Political and economic capitals.
      country("BI", "Burundi", [capital("Gitega"), capital("Bujumbura")]),
      country("SO", "Somalie", [capital("Mogadiscio", "Mogadishu")]),
      country("DJ", "Djibouti", "Djibouti"),
      country("ER", "Érythrée", "Asmara"),
      country("SS", "Soudan du Sud", [capital("Djouba", "Juba")]),
    ],
  },
  {
    id: "central-africa",
    title: "Afrique centrale",
    prerequisites: ["west-africa"],
    countries: [
      country("CM", "Cameroun", "Yaoundé"),
      country("CD", "République démocratique du Congo", "Kinshasa", {
        alternativeNames: ["RDC", "RD Congo", "Congo-Kinshasa"],
      }),
      country("CG", "Congo", "Brazzaville", {
        alternativeNames: ["République du Congo", "Congo-Brazzaville"],
      }),
      country("GA", "Gabon", "Libreville"),
      country("TD", "Tchad", [capital("N’Djaména", "N'Djaména", "Ndjamena")]),
      country("CF", "République centrafricaine", "Bangui", { alternativeNames: ["Centrafrique"] }),
      // The government is moving from Malabo to Ciudad de la Paz, made capital in 2026.
      country("GQ", "Guinée équatoriale", [capital("Malabo"), capital("Ciudad de la Paz")]),
      country("ST", "Sao Tomé-et-Principe", [capital("Sao Tomé", "São Tomé")], {
        alternativeNames: ["São Tomé-et-Príncipe"],
      }),
    ],
  },
  {
    id: "indian-ocean",
    title: "Océan Indien",
    prerequisites: ["southern-africa"],
    countries: [
      country("MG", "Madagascar", [capital("Antananarivo", "Tananarive")]),
      country("MU", "Maurice", [capital("Port-Louis")], { alternativeNames: ["Île Maurice"] }),
      country("SC", "Seychelles", "Victoria"),
      country("KM", "Comores", "Moroni"),
    ],
  },
];
