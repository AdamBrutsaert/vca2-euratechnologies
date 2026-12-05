import type { Capital, Country, Lesson } from "../index.ts";

const capital = (name: string, ...alternativeNames: ReadonlyArray<string>): Capital => ({
  name,
  alternativeNames,
});

const country = (
  code: string,
  name: string,
  capitals: readonly [Capital, ...Array<Capital>],
  alternativeNames: ReadonlyArray<string> = [],
): Country => ({ code, name, alternativeNames, capitals });

/**
 * Europe's Lessons, in Course order: the countries of the UN geoscheme's
 * Europe (M49), so Cyprus, Turkey and the Caucasus are left to Asia.
 * Names and capitals follow the French official short forms.
 */
export const europe: ReadonlyArray<Lesson> = [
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
