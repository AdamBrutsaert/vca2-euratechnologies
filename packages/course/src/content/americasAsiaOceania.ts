import type { Capital, CountryDraft, LessonDraft, OfficialLanguages } from "../index.ts";
import { languages } from "./languages.ts";

/** A capital with the other names a Learner may type for it. */
const capital = (name: string, ...alternativeNames: ReadonlyArray<string>): Capital => ({
  name,
  alternativeNames,
});

/**
 * A country with its capitals, the canonical one first. A capital given as a
 * plain string has no alternative names.
 */
const country = (
  code: string,
  name: string,
  capitals: string | Capital | readonly [Capital, ...Array<Capital>],
  alternativeNames: ReadonlyArray<string> = [],
): CountryDraft => ({
  code,
  name,
  alternativeNames,
  capitals:
    typeof capitals === "string" ? [capital(capitals)] : "name" in capitals ? [capitals] : capitals,
});

/** The Americas' Lessons, in Course order. */
export const americas: ReadonlyArray<LessonDraft> = [
  {
    id: "north-america",
    title: "Amérique du Nord",
    countries: [
      country("US", "États-Unis", capital("Washington", "Washington DC"), [
        "USA",
        "US",
        "États-Unis d’Amérique",
      ]),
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
      country("SR", "Suriname", "Paramaribo", ["Surinam"]),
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
      country("SV", "Salvador", "San Salvador", ["El Salvador"]),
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
      country("KN", "Saint-Christophe-et-Niévès", "Basseterre", [
        "Saint-Kitts-et-Nevis",
        "Saint-Kitts-et-Niévès",
      ]),
      country("LC", "Sainte-Lucie", "Castries"),
      country("VC", "Saint-Vincent-et-les-Grenadines", "Kingstown"),
    ],
  },
];

const {
  anglais,
  aymara,
  créoleHaïtien,
  espagnol,
  français,
  guarani,
  néerlandais,
  portugais,
  quechua,
  russe,
} = languages;

/**
 * The official languages of the Americas' countries: those official at
 * national level, or the de facto national language where none is official
 * de jure (États-Unis, Mexique, Argentine, Chili, Uruguay). Indigenous
 * languages official only where they are spoken, as in Peru, Colombia or
 * Nicaragua, are left out.
 */
export const americasLanguages: OfficialLanguages = {
  US: [anglais],
  CA: [anglais, français],
  MX: [espagnol],
  BR: [portugais],
  AR: [espagnol],
  CL: [espagnol],
  PE: [espagnol],
  CO: [espagnol],
  VE: [espagnol],
  // The Constitution makes Spanish and all 36 indigenous languages official;
  // only the most spoken ones are listed.
  BO: [espagnol, quechua, aymara, guarani],
  // Kichwa and Shuar are "official for intercultural relations" only.
  EC: [espagnol],
  UY: [espagnol],
  PY: [espagnol, guarani],
  GY: [anglais],
  SR: [néerlandais],
  GT: [espagnol],
  BZ: [anglais],
  HN: [espagnol],
  SV: [espagnol],
  NI: [espagnol],
  CR: [espagnol],
  PA: [espagnol],
  CU: [espagnol],
  JM: [anglais],
  HT: [créoleHaïtien, français],
  DO: [espagnol],
  BS: [anglais],
  BB: [anglais],
  TT: [anglais],
  AG: [anglais],
  DM: [anglais],
  GD: [anglais],
  KN: [anglais],
  LC: [anglais],
  VC: [anglais],
};

/**
 * Asia's Lessons, in Course order. Western Asia (Turkey, Iran, the Arabian
 * Peninsula, the Levant and the Caucasus) is in the Middle East's Lessons.
 */
export const asia: ReadonlyArray<LessonDraft> = [
  {
    id: "east-asia",
    title: "Asie de l’Est",
    countries: [
      country("CN", "Chine", capital("Pékin", "Beijing")),
      country("JP", "Japon", "Tokyo"),
      country("KR", "Corée du Sud", "Séoul", ["République de Corée"]),
      country("KP", "Corée du Nord", "Pyongyang", ["République populaire démocratique de Corée"]),
      country("MN", "Mongolie", capital("Oulan-Bator", "Ulaanbaatar")),
    ],
  },
  {
    id: "southeast-asia",
    title: "Asie du Sud-Est",
    prerequisites: ["east-asia"],
    countries: [
      country("TH", "Thaïlande", "Bangkok"),
      country("VN", "Vietnam", capital("Hanoï"), ["Viêt Nam"]),
      country("ID", "Indonésie", "Jakarta"),
      country("PH", "Philippines", capital("Manille", "Manila")),
      country("MY", "Malaisie", "Kuala Lumpur"),
      country("SG", "Singapour", "Singapour"),
      country("KH", "Cambodge", "Phnom Penh"),
      country("LA", "Laos", "Vientiane"),
      country("MM", "Birmanie", capital("Naypyidaw", "Nay Pyi Taw"), ["Myanmar"]),
      country("BN", "Brunei", "Bandar Seri Begawan"),
      country("TL", "Timor oriental", "Dili", ["Timor-Leste"]),
    ],
  },
  {
    id: "south-asia",
    title: "Asie du Sud",
    prerequisites: ["southeast-asia"],
    countries: [
      country("IN", "Inde", "New Delhi"),
      country("PK", "Pakistan", "Islamabad"),
      country("BD", "Bangladesh", capital("Dacca", "Dhaka")),
      // Kotte is the legislative capital; Colombo is the executive and judicial one.
      country("LK", "Sri Lanka", [
        capital("Sri Jayawardenapura Kotte", "Kotte", "Sri Jayawardenepura Kotte"),
        capital("Colombo"),
      ]),
      country("NP", "Népal", capital("Katmandou", "Kathmandu")),
      country("BT", "Bhoutan", capital("Thimphou", "Thimphu")),
      country("MV", "Maldives", "Malé"),
      country("AF", "Afghanistan", capital("Kaboul", "Kabul")),
    ],
  },
  {
    id: "central-asia",
    title: "Asie centrale",
    prerequisites: ["south-asia"],
    countries: [
      country("KZ", "Kazakhstan", "Astana"),
      country("UZ", "Ouzbékistan", capital("Tachkent", "Tashkent")),
      country("TM", "Turkménistan", capital("Achgabat", "Ashgabat", "Achkhabad")),
      country("KG", "Kirghizistan", capital("Bichkek", "Bishkek"), ["Kirghizstan", "Kyrgyzstan"]),
      country("TJ", "Tadjikistan", capital("Douchanbé", "Dushanbe")),
    ],
  },
];

const {
  bengali,
  birman,
  chinois,
  cingalais,
  coréen,
  dari,
  divehi,
  dzongkha,
  filipino,
  hindi,
  indonésien,
  japonais,
  kazakh,
  khmer,
  kirghiz,
  lao,
  malais,
  mongol,
  népalais,
  ourdou,
  ouzbek,
  pachto,
  tadjik,
  tamoul,
  tétoum,
  thaï,
  turkmène,
  vietnamien,
} = languages;

/**
 * The official languages of Asia's countries: those official at national
 * level, or the de facto national language where none is official de jure
 * (Japon). Languages official only in a state or province, such as India's
 * scheduled languages, are left out.
 */
export const asiaLanguages: OfficialLanguages = {
  CN: [chinois],
  JP: [japonais],
  KR: [coréen],
  KP: [coréen],
  MN: [mongol],
  TH: [thaï],
  VN: [vietnamien],
  ID: [indonésien],
  PH: [filipino, anglais],
  MY: [malais],
  SG: [anglais, malais, chinois, tamoul],
  KH: [khmer],
  LA: [lao],
  MM: [birman],
  BN: [malais],
  TL: [tétoum, portugais],
  IN: [hindi, anglais],
  PK: [ourdou, anglais],
  BD: [bengali],
  LK: [cingalais, tamoul],
  NP: [népalais],
  BT: [dzongkha],
  MV: [divehi],
  AF: [pachto, dari],
  // Russian is "officially used on a par with" Kazakh.
  KZ: [kazakh, russe],
  UZ: [ouzbek],
  TM: [turkmène],
  KG: [kirghiz, russe],
  TJ: [tadjik],
};

/** Oceania's Lessons, in Course order. */
export const oceania: ReadonlyArray<LessonDraft> = [
  {
    id: "oceania",
    title: "Océanie",
    prerequisites: ["southeast-asia"],
    countries: [
      country("AU", "Australie", "Canberra"),
      country("NZ", "Nouvelle-Zélande", "Wellington"),
      country("PG", "Papouasie-Nouvelle-Guinée", "Port Moresby"),
      country("FJ", "Fidji", "Suva"),
      country("SB", "Îles Salomon", "Honiara", ["Salomon"]),
      country("VU", "Vanuatu", "Port-Vila"),
      country("WS", "Samoa", "Apia"),
      country("TO", "Tonga", capital("Nuku’alofa", "Nukualofa")),
      country("KI", "Kiribati", capital("Tarawa-Sud", "Tarawa", "South Tarawa")),
      country("TV", "Tuvalu", "Funafuti"),
      // Nauru has no official capital; Yaren is the seat of government.
      country("NR", "Nauru", "Yaren"),
      country("PW", "Palaos", "Ngerulmud", ["Palau"]),
      country("FM", "Micronésie", "Palikir", ["États fédérés de Micronésie"]),
      country("MH", "Îles Marshall", "Majuro", ["Marshall"]),
    ],
  },
];

const {
  bichelamar,
  fidjien,
  gilbertin,
  hindiFidjien,
  hiriMotu,
  maori,
  marshallais,
  nauruan,
  paluan,
  samoan,
  tokPisin,
  tongien,
  tuvaluan,
} = languages;

/**
 * The official languages of Oceania's countries: those official at national
 * level, or the de facto national language where none is official de jure
 * (Australie, anglais in Nouvelle-Zélande). Sign languages and languages
 * official only in a state, as in Micronesia, are left out.
 */
export const oceaniaLanguages: OfficialLanguages = {
  AU: [anglais],
  NZ: [anglais, maori],
  PG: [anglais, tokPisin, hiriMotu],
  FJ: [anglais, fidjien, hindiFidjien],
  SB: [anglais],
  VU: [bichelamar, anglais, français],
  WS: [samoan, anglais],
  TO: [tongien, anglais],
  KI: [anglais, gilbertin],
  TV: [tuvaluan, anglais],
  NR: [nauruan, anglais],
  PW: [paluan, anglais],
  FM: [anglais],
  MH: [marshallais, anglais],
};
