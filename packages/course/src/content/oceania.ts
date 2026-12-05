import type { Lesson } from "../index.ts";
import { capital, country } from "./country.ts";

/** Oceania's Lessons, in Course order. */
export const oceania: ReadonlyArray<Lesson> = [
  {
    id: "oceania",
    title: "Océanie",
    prerequisites: ["southeast-asia"],
    countries: [
      country("AU", "Australie", "Canberra"),
      country("NZ", "Nouvelle-Zélande", "Wellington"),
      country("PG", "Papouasie-Nouvelle-Guinée", "Port Moresby"),
      country("FJ", "Fidji", "Suva"),
      country("SB", "Îles Salomon", "Honiara", { alternativeNames: ["Salomon"] }),
      country("VU", "Vanuatu", "Port-Vila"),
      country("WS", "Samoa", "Apia"),
      country("TO", "Tonga", capital("Nuku’alofa", "Nukualofa")),
      country("KI", "Kiribati", capital("Tarawa-Sud", "Tarawa", "South Tarawa")),
      country("TV", "Tuvalu", "Funafuti"),
      // Nauru has no official capital; Yaren is the seat of government.
      country("NR", "Nauru", "Yaren"),
      country("PW", "Palaos", "Ngerulmud", { alternativeNames: ["Palau"] }),
      country("FM", "Micronésie", "Palikir", { alternativeNames: ["États fédérés de Micronésie"] }),
      country("MH", "Îles Marshall", "Majuro", { alternativeNames: ["Marshall"] }),
    ],
  },
];
