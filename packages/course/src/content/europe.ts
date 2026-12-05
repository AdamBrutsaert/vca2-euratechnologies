import type { Capital, CountryDraft, LessonDraft, OfficialLanguages } from "../index.ts";
import { languages } from "./languages.ts";

const capital = (name: string, ...alternativeNames: ReadonlyArray<string>): Capital => ({
  name,
  alternativeNames,
});

const country = (
  code: string,
  name: string,
  capitals: readonly [Capital, ...Array<Capital>],
  alternativeNames: ReadonlyArray<string> = [],
): CountryDraft => ({ code, name, alternativeNames, capitals });

/**
 * Europe's Lessons, in Course order: the countries of the UN geoscheme's
 * Europe (M49), so Cyprus, Turkey and the Caucasus are left to Asia.
 * Names and capitals follow the French official short forms.
 */
export const europe: ReadonlyArray<LessonDraft> = [
  {
    id: "western-europe",
    title: "Europe de l’Ouest",
    countries: [
      country("FR", "France", [capital("Paris")]),
      country("DE", "Allemagne", [capital("Berlin")]),
      country("BE", "Belgique", [capital("Bruxelles", "Brussel")]),
      country("CH", "Suisse", [capital("Berne", "Bern")]),
      country("NL", "Pays-Bas", [capital("Amsterdam")], ["Hollande"]),
      country("AT", "Autriche", [capital("Vienne", "Wien")]),
      country("LU", "Luxembourg", [capital("Luxembourg")]),
      country("MC", "Monaco", [capital("Monaco")]),
      country("LI", "Liechtenstein", [capital("Vaduz")]),
    ],
  },
  {
    id: "southern-europe",
    title: "Europe du Sud",
    prerequisites: ["western-europe"],
    countries: [
      country("IT", "Italie", [capital("Rome", "Roma")]),
      country("ES", "Espagne", [capital("Madrid")]),
      country("PT", "Portugal", [capital("Lisbonne", "Lisboa")]),
      country("GR", "Grèce", [capital("Athènes")]),
      country("MT", "Malte", [capital("La Valette", "Valletta")]),
      country("AD", "Andorre", [capital("Andorre-la-Vieille", "Andorra la Vella")]),
      country("SM", "Saint-Marin", [capital("Saint-Marin", "San Marino")], ["San Marino"]),
      country(
        "VA",
        "Vatican",
        [capital("Cité du Vatican", "Vatican")],
        ["Saint-Siège", "Cité du Vatican"],
      ),
    ],
  },
  {
    id: "northern-europe",
    title: "Europe du Nord",
    prerequisites: ["western-europe"],
    countries: [
      country("GB", "Royaume-Uni", [capital("Londres", "London")], ["Grande-Bretagne", "UK"]),
      country("IE", "Irlande", [capital("Dublin")]),
      country("DK", "Danemark", [capital("Copenhague", "København")]),
      country("SE", "Suède", [capital("Stockholm")]),
      country("NO", "Norvège", [capital("Oslo")]),
      country("FI", "Finlande", [capital("Helsinki")]),
      country("IS", "Islande", [capital("Reykjavik")]),
      country("EE", "Estonie", [capital("Tallinn")]),
      country("LV", "Lettonie", [capital("Riga")]),
      country("LT", "Lituanie", [capital("Vilnius")]),
    ],
  },
  {
    id: "eastern-europe",
    title: "Europe de l’Est",
    prerequisites: ["northern-europe"],
    countries: [
      country("PL", "Pologne", [capital("Varsovie", "Warszawa")]),
      country("CZ", "Tchéquie", [capital("Prague", "Praha")], ["République tchèque"]),
      country("HU", "Hongrie", [capital("Budapest")]),
      country("SK", "Slovaquie", [capital("Bratislava")]),
      country("RU", "Russie", [capital("Moscou", "Moskva")], ["Fédération de Russie"]),
      country("UA", "Ukraine", [capital("Kyiv", "Kiev")]),
      country("RO", "Roumanie", [capital("Bucarest", "București")]),
      country("BG", "Bulgarie", [capital("Sofia")]),
      country("BY", "Biélorussie", [capital("Minsk")], ["Bélarus"]),
      country("MD", "Moldavie", [capital("Chisinau", "Chișinău")], ["Moldova"]),
    ],
  },
  {
    id: "balkans",
    title: "Balkans",
    prerequisites: ["southern-europe"],
    countries: [
      country("HR", "Croatie", [capital("Zagreb")]),
      country("SI", "Slovénie", [capital("Ljubljana")]),
      country("RS", "Serbie", [capital("Belgrade", "Beograd")]),
      country("BA", "Bosnie-Herzégovine", [capital("Sarajevo")], ["Bosnie"]),
      country("ME", "Monténégro", [capital("Podgorica")]),
      country("MK", "Macédoine du Nord", [capital("Skopje")], ["Macédoine"]),
      country("AL", "Albanie", [capital("Tirana", "Tirane")]),
    ],
  },
];

const {
  albanais,
  allemand,
  anglais,
  biélorusse,
  bosnien,
  bulgare,
  catalan,
  croate,
  danois,
  espagnol,
  estonien,
  finnois,
  français,
  grec,
  hongrois,
  irlandais,
  islandais,
  italien,
  letton,
  lituanien,
  luxembourgeois,
  macédonien,
  maltais,
  monténégrin,
  néerlandais,
  norvégien,
  polonais,
  portugais,
  romanche,
  roumain,
  russe,
  serbe,
  slovaque,
  slovène,
  suédois,
  tchèque,
  ukrainien,
} = languages;

/**
 * The official languages of Europe's countries: those official at national
 * level, or the de facto national language where none is official de jure
 * (Royaume-Uni, Danemark, Tchéquie). Languages official only in a region,
 * such as Catalan in Spain or Frisian in the Netherlands, are left out.
 */
export const europeLanguages: OfficialLanguages = {
  FR: [français],
  DE: [allemand],
  BE: [néerlandais, français, allemand],
  CH: [allemand, français, italien, romanche],
  NL: [néerlandais],
  AT: [allemand],
  LU: [luxembourgeois, français, allemand],
  MC: [français],
  LI: [allemand],
  IT: [italien],
  ES: [espagnol],
  PT: [portugais],
  GR: [grec],
  MT: [maltais, anglais],
  AD: [catalan],
  SM: [italien],
  // The language of Vatican City State; Latin is the Holy See's.
  VA: [italien],
  GB: [anglais],
  IE: [irlandais, anglais],
  DK: [danois],
  SE: [suédois],
  NO: [norvégien],
  FI: [finnois, suédois],
  IS: [islandais],
  EE: [estonien],
  LV: [letton],
  LT: [lituanien],
  PL: [polonais],
  CZ: [tchèque],
  HU: [hongrois],
  SK: [slovaque],
  RU: [russe],
  UA: [ukrainien],
  RO: [roumain],
  BG: [bulgare],
  BY: [biélorusse, russe],
  MD: [roumain],
  HR: [croate],
  SI: [slovène],
  RS: [serbe],
  BA: [bosnien, croate, serbe],
  ME: [monténégrin],
  MK: [macédonien, albanais],
  AL: [albanais],
};
