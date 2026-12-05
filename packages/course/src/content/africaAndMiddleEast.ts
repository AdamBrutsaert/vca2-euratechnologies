import type { Capital, CountryDraft, LessonDraft, OfficialLanguages } from "../index.ts";
import { languages } from "./languages.ts";

/** A capital, with the other names a Learner may type for it. */
const capital = (name: string, ...alternativeNames: ReadonlyArray<string>): Capital => ({
  name,
  alternativeNames,
});

/** A country; its first capital is the one shown to the Learner. */
const country = (
  code: string,
  name: string,
  capitals: string | readonly [Capital, ...Array<Capital>],
  alternativeNames: ReadonlyArray<string> = [],
): CountryDraft => ({
  code,
  name,
  alternativeNames,
  capitals: typeof capitals === "string" ? [capital(capitals)] : capitals,
});

/**
 * The Middle East's Lessons, in Course order: UN M49 Western Asia, so Turkey,
 * Cyprus and the Caucasus too.
 * Jerusalem's status is disputed: Israel's capital is given as Jérusalem and
 * Palestine's as Jérusalem-Est, with Ramallah, its seat of government.
 */
export const middleEast: ReadonlyArray<LessonDraft> = [
  {
    id: "arabian-peninsula",
    title: "Péninsule arabique",
    countries: [
      country("SA", "Arabie saoudite", [capital("Riyad", "Riyadh")]),
      country(
        "AE",
        "Émirats arabes unis",
        [capital("Abou Dabi", "Abou Dhabi", "Abu Dhabi")],
        ["EAU", "Émirats"],
      ),
      country("QA", "Qatar", "Doha"),
      country("KW", "Koweït", [capital("Koweït", "Koweït City", "Kuwait City")], ["Kuwait"]),
      country("OM", "Oman", [capital("Mascate", "Muscat")]),
      country("BH", "Bahreïn", "Manama", ["Bahrain"]),
      country("YE", "Yémen", [capital("Sanaa", "Sana’a", "Sana'a")]),
    ],
  },
  {
    id: "near-east",
    title: "Proche-Orient",
    prerequisites: ["arabian-peninsula"],
    countries: [
      country("TR", "Turquie", "Ankara", ["Türkiye"]),
      country("IL", "Israël", [capital("Jérusalem")]),
      country(
        "PS",
        "Palestine",
        [capital("Jérusalem-Est"), capital("Ramallah")],
        ["État de Palestine", "Territoires palestiniens"],
      ),
      country("LB", "Liban", [capital("Beyrouth", "Beirut")]),
      country("JO", "Jordanie", "Amman"),
      country("SY", "Syrie", [capital("Damas", "Damascus")]),
      country("IQ", "Irak", [capital("Bagdad", "Baghdad")], ["Iraq"]),
      country("IR", "Iran", [capital("Téhéran", "Tehran")]),
      country("CY", "Chypre", [capital("Nicosie", "Nicosia")]),
    ],
  },
  {
    id: "caucasus",
    title: "Caucase",
    prerequisites: ["near-east"],
    countries: [
      country("GE", "Géorgie", [capital("Tbilissi", "Tbilisi")]),
      country("AM", "Arménie", [capital("Erevan", "Yerevan")]),
      country("AZ", "Azerbaïdjan", [capital("Bakou", "Baku")]),
    ],
  },
];

const { arabe, arménien, azéri, géorgien, grec, hébreu, kurde, persan, turc } = languages;

/**
 * The official languages of the Middle East's countries: those official at
 * national level. Languages official only in a region, such as Abkhaz in
 * Georgia, are left out.
 */
export const middleEastLanguages: OfficialLanguages = {
  SA: [arabe],
  AE: [arabe],
  QA: [arabe],
  KW: [arabe],
  OM: [arabe],
  BH: [arabe],
  YE: [arabe],
  TR: [turc],
  // Arabic has had a "special status", no longer official, since 2018.
  IL: [hébreu],
  PS: [arabe],
  LB: [arabe],
  JO: [arabe],
  SY: [arabe],
  IQ: [arabe, kurde],
  IR: [persan],
  CY: [grec, turc],
  GE: [géorgien],
  AM: [arménien],
  AZ: [azéri],
};

/** Africa's Lessons, in Course order. */
export const africa: ReadonlyArray<LessonDraft> = [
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
      country(
        "CI",
        "Côte d’Ivoire",
        [capital("Yamoussoukro"), capital("Abidjan")],
        ["Côte d'Ivoire", "Ivory Coast"],
      ),
      country("ML", "Mali", "Bamako"),
      country("NG", "Nigeria", "Abuja", ["Nigéria"]),
      country("GH", "Ghana", "Accra"),
      country("BF", "Burkina Faso", [capital("Ouagadougou", "Ouaga")], ["Burkina"]),
      country("NE", "Niger", "Niamey"),
      // Porto-Novo is the official capital; Cotonou is the seat of government.
      country("BJ", "Bénin", [capital("Porto-Novo"), capital("Cotonou")]),
      country("TG", "Togo", "Lomé"),
      country("GN", "Guinée", "Conakry", ["Guinée-Conakry"]),
      country("MR", "Mauritanie", "Nouakchott"),
      country("CV", "Cap-Vert", "Praia", ["Cabo Verde"]),
      country("GM", "Gambie", "Banjul"),
      country("GW", "Guinée-Bissau", "Bissau"),
      country("SL", "Sierra Leone", "Freetown"),
      country("LR", "Liberia", "Monrovia", ["Libéria"]),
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
      country("SZ", "Eswatini", [capital("Mbabane"), capital("Lobamba")], ["Swaziland"]),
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
      country("UG", "Ouganda", "Kampala", ["Uganda"]),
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
      country("CD", "République démocratique du Congo", "Kinshasa", [
        "RDC",
        "RD Congo",
        "Congo-Kinshasa",
      ]),
      country("CG", "Congo", "Brazzaville", ["République du Congo", "Congo-Brazzaville"]),
      country("GA", "Gabon", "Libreville"),
      country("TD", "Tchad", [capital("N’Djaména", "N'Djaména", "Ndjamena")]),
      country("CF", "République centrafricaine", "Bangui", ["Centrafrique"]),
      // The government is moving from Malabo to Ciudad de la Paz, made capital in 2026.
      country("GQ", "Guinée équatoriale", [capital("Malabo"), capital("Ciudad de la Paz")]),
      country(
        "ST",
        "Sao Tomé-et-Principe",
        [capital("Sao Tomé", "São Tomé")],
        ["São Tomé-et-Príncipe"],
      ),
    ],
  },
  {
    id: "indian-ocean",
    title: "Océan Indien",
    prerequisites: ["southern-africa"],
    countries: [
      country("MG", "Madagascar", [capital("Antananarivo", "Tananarive")]),
      country("MU", "Maurice", [capital("Port-Louis")], ["Île Maurice"]),
      country("SC", "Seychelles", "Victoria"),
      country("KM", "Comores", "Moroni"),
    ],
  },
];

const {
  afrikaans,
  amazighe,
  amharique,
  anglais,
  bambara,
  comorien,
  créoleSeychellois,
  dioula,
  espagnol,
  français,
  haoussa,
  kinyarwanda,
  kirundi,
  malgache,
  mooré,
  ndébéléDuNord,
  ndébéléDuSud,
  peul,
  portugais,
  sango,
  shona,
  somali,
  sotho,
  sothoDuNord,
  swahili,
  swati,
  tigrinya,
  tsonga,
  tswana,
  venda,
  xhosa,
  zoulou,
} = languages;

/**
 * The official languages of Africa's countries: those official at national
 * level, or the de facto national language where none is official de jure
 * (Érythrée, Maurice). National languages that are not official, such as
 * Wolof in Senegal or Chichewa in Malawi, and sign languages are left out.
 */
export const africaLanguages: OfficialLanguages = {
  MA: [arabe, amazighe],
  EG: [arabe],
  DZ: [arabe, amazighe],
  TN: [arabe],
  LY: [arabe],
  SD: [arabe, anglais],
  SN: [français],
  CI: [français],
  // Since 2023 the national languages are official and French a working
  // language; only the most spoken of the 13 is listed.
  ML: [bambara],
  NG: [anglais],
  GH: [anglais],
  // Since 2023 the national languages are official and French a working
  // language; only the most spoken ones are listed.
  BF: [mooré, dioula, peul],
  // Since 2025 Hausa is the national language, French and English working languages.
  NE: [haoussa],
  BJ: [français],
  TG: [français],
  GN: [français],
  MR: [arabe],
  CV: [portugais],
  GM: [anglais],
  GW: [portugais],
  SL: [anglais],
  LR: [anglais],
  ZA: [
    zoulou,
    xhosa,
    afrikaans,
    anglais,
    sothoDuNord,
    tswana,
    sotho,
    tsonga,
    swati,
    venda,
    ndébéléDuSud,
  ],
  MZ: [portugais],
  AO: [portugais],
  NA: [anglais],
  BW: [anglais],
  // The Constitution names 16 official languages; only the most spoken are listed.
  ZW: [anglais, shona, ndébéléDuNord],
  ZM: [anglais],
  MW: [anglais],
  SZ: [swati, anglais],
  LS: [sotho, anglais],
  KE: [swahili, anglais],
  // Ethiopia's other federal working languages since 2020 are left out.
  ET: [amharique],
  TZ: [swahili, anglais],
  UG: [anglais, swahili],
  RW: [kinyarwanda, français, anglais, swahili],
  BI: [kirundi, français, anglais],
  SO: [somali, arabe],
  DJ: [français, arabe],
  // No official language: Tigrinya, Arabic and English are the working languages.
  ER: [tigrinya, arabe, anglais],
  SS: [anglais],
  CM: [français, anglais],
  CD: [français],
  CG: [français],
  GA: [français],
  TD: [français, arabe],
  CF: [sango, français],
  GQ: [espagnol, français, portugais],
  ST: [portugais],
  MG: [malgache, français],
  // No official language: English and French are used in Parliament.
  MU: [anglais, français],
  SC: [créoleSeychellois, anglais, français],
  KM: [comorien, arabe, français],
};
