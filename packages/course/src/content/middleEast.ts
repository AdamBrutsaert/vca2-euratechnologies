import type { Lesson } from "../index.ts";
import { capital, country } from "./country.ts";

/**
 * The Middle East's Lessons, in Course order: UN M49 Western Asia, so Turkey,
 * Cyprus and the Caucasus too.
 * Jerusalem's status is disputed: Israel's capital is given as Jérusalem and
 * Palestine's as Jérusalem-Est, with Ramallah, its seat of government.
 */
export const middleEast: ReadonlyArray<Lesson> = [
  {
    id: "arabian-peninsula",
    title: "Péninsule arabique",
    countries: [
      country("SA", "Arabie saoudite", [capital("Riyad", "Riyadh")]),
      country("AE", "Émirats arabes unis", [capital("Abou Dabi", "Abou Dhabi", "Abu Dhabi")], {
        alternativeNames: ["EAU", "Émirats"],
      }),
      country("QA", "Qatar", "Doha"),
      country("KW", "Koweït", [capital("Koweït", "Koweït City", "Kuwait City")], {
        alternativeNames: ["Kuwait"],
      }),
      country("OM", "Oman", [capital("Mascate", "Muscat")]),
      country("BH", "Bahreïn", "Manama", { alternativeNames: ["Bahrain"] }),
      country("YE", "Yémen", [capital("Sanaa", "Sana’a", "Sana'a")]),
    ],
  },
  {
    id: "near-east",
    title: "Proche-Orient",
    prerequisites: ["arabian-peninsula"],
    countries: [
      country("TR", "Turquie", "Ankara", { alternativeNames: ["Türkiye"] }),
      country("IL", "Israël", [capital("Jérusalem")]),
      country("PS", "Palestine", [capital("Jérusalem-Est"), capital("Ramallah")], {
        alternativeNames: ["État de Palestine", "Territoires palestiniens"],
      }),
      country("LB", "Liban", [capital("Beyrouth", "Beirut")]),
      country("JO", "Jordanie", "Amman"),
      country("SY", "Syrie", [capital("Damas", "Damascus")]),
      country("IQ", "Irak", [capital("Bagdad", "Baghdad")], { alternativeNames: ["Iraq"] }),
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
