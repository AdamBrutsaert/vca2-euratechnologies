import type { Lesson } from "../index.ts";
import { capital, country } from "./country.ts";

/**
 * Asia's Lessons, in Course order. Western Asia (Turkey, Iran, the Arabian
 * Peninsula, the Levant and the Caucasus) is in the Middle East's Lessons.
 */
export const asia: ReadonlyArray<Lesson> = [
  {
    id: "east-asia",
    title: "Asie de l’Est",
    countries: [
      country("CN", "Chine", capital("Pékin", "Beijing")),
      country("JP", "Japon", "Tokyo"),
      country("KR", "Corée du Sud", "Séoul", { alternativeNames: ["République de Corée"] }),
      country("KP", "Corée du Nord", "Pyongyang", {
        alternativeNames: ["République populaire démocratique de Corée"],
      }),
      country("MN", "Mongolie", capital("Oulan-Bator", "Ulaanbaatar")),
    ],
  },
  {
    id: "southeast-asia",
    title: "Asie du Sud-Est",
    prerequisites: ["east-asia"],
    countries: [
      country("TH", "Thaïlande", "Bangkok"),
      country("VN", "Vietnam", capital("Hanoï"), { alternativeNames: ["Viêt Nam"] }),
      country("ID", "Indonésie", "Jakarta"),
      country("PH", "Philippines", capital("Manille", "Manila")),
      country("MY", "Malaisie", "Kuala Lumpur"),
      country("SG", "Singapour", "Singapour"),
      country("KH", "Cambodge", "Phnom Penh"),
      country("LA", "Laos", "Vientiane"),
      country("MM", "Birmanie", capital("Naypyidaw", "Nay Pyi Taw"), {
        alternativeNames: ["Myanmar"],
      }),
      country("BN", "Brunei", "Bandar Seri Begawan"),
      country("TL", "Timor oriental", "Dili", { alternativeNames: ["Timor-Leste"] }),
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
      country("KG", "Kirghizistan", capital("Bichkek", "Bishkek"), {
        alternativeNames: ["Kirghizstan", "Kyrgyzstan"],
      }),
      country("TJ", "Tadjikistan", capital("Douchanbé", "Dushanbe")),
    ],
  },
];
