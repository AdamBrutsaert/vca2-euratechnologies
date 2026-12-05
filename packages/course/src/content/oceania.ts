import type { Lesson } from "../index.ts";
import { capital, country } from "./country.ts";

/** Oceania's Lessons, in Course order. Descriptions drafted for human review. */
export const oceania: ReadonlyArray<Lesson> = [
  {
    id: "oceania",
    title: "Océanie",
    prerequisites: ["southeast-asia"],
    countries: [
      country("AU", "Australie", "Canberra", {
        descriptions: {
          flag: "L’Union Jack rappelle les liens britanniques ; la grande étoile à sept branches figure la fédération, les cinq autres la Croix du Sud.",
          capital:
            "Ville créée de toutes pièces à partir de 1913 pour départager Sydney et Melbourne, sur les plans des architectes américains Walter et Marion Griffin.",
          location:
            "Île-continent entre l’océan Indien et le Pacifique, au sud de l’Indonésie et de la Papouasie-Nouvelle-Guinée.",
        },
      }),
      country("NZ", "Nouvelle-Zélande", "Wellington", {
        descriptions: {
          flag: "L’Union Jack et la Croix du Sud en quatre étoiles rouges bordées de blanc ; le drapeau de l’Australie, proche, a des étoiles blanches.",
          capital:
            "La capitale la plus australe du monde, au bord d’un détroit balayé par des vents si forts qu’on la surnomme « la venteuse ».",
          location:
            "Deux grandes îles du Pacifique Sud, à environ 2 000 km au sud-est de l’Australie, de l’autre côté de la mer de Tasman.",
        },
      }),
      country("PG", "Papouasie-Nouvelle-Guinée", "Port Moresby", {
        descriptions: {
          flag: "Coupé en diagonale : un oiseau de paradis doré sur rouge, et la Croix du Sud blanche sur noir. Dessiné en 1971 par une lycéenne de 15 ans.",
          capital:
            "Grand port de la côte sud, face à l’Australie ; son parlement s’inspire des maisons cérémonielles traditionnelles de la région du Sepik.",
          location:
            "Occupe la moitié est d’une grande île partagée avec l’Indonésie, juste au nord de l’Australie.",
        },
      }),
      country("FJ", "Fidji", "Suva", {
        descriptions: {
          flag: "Bleu ciel avec l’Union Jack et un blason : un lion, des cannes à sucre, un cocotier, des bananes et une colombe de la paix.",
          capital:
            "Grand port de la côte sud-est de la principale île, réputé pour ses pluies abondantes ; elle accueille le campus principal de l’université du Pacifique Sud.",
          location:
            "Archipel de plus de 300 îles du Pacifique Sud, au nord de la Nouvelle-Zélande, entre le Vanuatu à l’ouest et les Tonga à l’est.",
        },
      }),
      country("SB", "Îles Salomon", "Honiara", {
        alternativeNames: ["Salomon"],
        descriptions: {
          flag: "Une diagonale jaune sépare un triangle bleu à cinq étoiles blanches, pour les provinces d’origine, et un triangle vert pour la terre.",
          capital:
            "Sur l’île de Guadalcanal, théâtre d’une grande bataille de la Seconde Guerre mondiale ; la ville s’est développée autour d’une base américaine.",
          location:
            "Archipel de Mélanésie à l’est de la Papouasie-Nouvelle-Guinée et au nord-ouest du Vanuatu.",
        },
      }),
      country("VU", "Vanuatu", "Port-Vila", {
        descriptions: {
          flag: "Un Y jaune bordé de noir sépare le rouge et le vert ; dans le triangle noir, une défense de cochon enroulée, symbole de prospérité.",
          capital:
            "Sur l’île d’Efate, autour d’une baie abritée ; on y parle bichelamar, anglais et français, héritage d’un condominium franco-britannique.",
          location:
            "Archipel en forme de Y du Pacifique Sud, à l’est de l’Australie, entre les îles Salomon et la Nouvelle-Calédonie.",
        },
      }),
      country("WS", "Samoa", "Apia", {
        descriptions: {
          flag: "Rouge avec un canton bleu portant la Croix du Sud en cinq étoiles blanches ; il ressemble au drapeau de Taïwan, sans le soleil.",
          capital:
            "Port de l’île d’Upolu, près duquel l’écrivain Robert Louis Stevenson vécut ses dernières années ; sa tombe domine la ville du haut du mont Vaea.",
          location:
            "Archipel de Polynésie au nord-est des Fidji et au nord des Tonga, juste à l’ouest de la ligne de changement de date.",
        },
      }),
      country("TO", "Tonga", capital("Nuku’alofa", "Nukualofa"), {
        descriptions: {
          flag: "Rouge avec un canton blanc portant une croix rouge, symbole de la foi chrétienne ; la constitution interdit de le modifier.",
          capital:
            "Capitale du dernier royaume de Polynésie, sur l’île principale ; le palais royal en bois blanc y fait face à la mer.",
          location: "Archipel de Polynésie au sud des Samoa et à l’est des Fidji.",
        },
      }),
      country("KI", "Kiribati", capital("Tarawa-Sud", "Tarawa", "South Tarawa"), {
        descriptions: {
          flag: "Une frégate dorée survole un soleil levant au-dessus de vagues bleues et blanches, qui figurent l’océan et les trois groupes d’îles.",
          capital:
            "Chapelet d’îlots reliés par des chaussées, à peine au-dessus de la mer, et théâtre d’une sanglante bataille en 1943.",
          location:
            "Atolls épars au centre du Pacifique, de part et d’autre de l’équateur ; ses îles les plus à l’est sont les premières au monde à voir le nouveau jour.",
        },
      }),
      country("TV", "Tuvalu", "Funafuti", {
        descriptions: {
          flag: "Bleu ciel avec l’Union Jack et neuf étoiles jaunes, une par île ou atoll, placées comme sur la carte.",
          capital:
            "Atoll si étroit qu’on voit par endroits l’océan des deux côtés ; la piste de l’aéroport sert aussi de terrain de jeu.",
          location:
            "Neuf petits atolls du Pacifique, au nord des Fidji et au sud de Kiribati ; l’un des pays les plus menacés par la montée des eaux.",
        },
      }),
      // Nauru has no official capital; Yaren is the seat of government.
      country("NR", "Nauru", "Yaren", {
        descriptions: {
          flag: "Une fine ligne jaune, l’équateur, traverse un fond bleu ; l’étoile à douze branches dessous figure les douze tribus et l’île, juste au sud.",
          capital:
            "Le pays n’a pas de capitale officielle : ce district abrite le parlement, les services du gouvernement et l’aéroport.",
          location:
            "Île isolée du Pacifique, juste au sud de l’équateur et à l’ouest des îles Gilbert de Kiribati ; c’est la plus petite république du monde.",
        },
      }),
      country("PW", "Palaos", "Ngerulmud", {
        alternativeNames: ["Palau"],
        descriptions: {
          flag: "Un disque jaune légèrement décentré, la pleine lune, sur fond bleu ; il rappelle le drapeau du Bangladesh, aux couleurs différentes.",
          capital:
            "Petite localité de l’île de Babeldaob, qui a remplacé Koror en 2006 ; son capitole rappelle celui de Washington.",
          location:
            "Archipel de l’ouest du Pacifique, à l’est des Philippines et au nord de l’Indonésie.",
        },
      }),
      country("FM", "Micronésie", "Palikir", {
        alternativeNames: ["États fédérés de Micronésie"],
        descriptions: {
          flag: "Bleu, pour l’océan et les Nations unies, avec quatre étoiles blanches pour les quatre États fédérés : Yap, Chuuk, Pohnpei et Kosrae.",
          capital:
            "Petite localité de l’île de Pohnpei, qui a remplacé Kolonia en 1989 ; l’île abrite aussi Nan Madol, ancienne cité de pierre bâtie sur la lagune.",
          location:
            "Plus de 600 îles éparpillées sur 2 700 km dans l’ouest du Pacifique, au nord de la Papouasie-Nouvelle-Guinée et à l’est des Palaos.",
        },
      }),
      country("MH", "Îles Marshall", "Majuro", {
        alternativeNames: ["Marshall"],
        descriptions: {
          flag: "Deux bandes orange et blanche, pour les deux chaînes d’îles, s’élèvent en diagonale sur le bleu ; l’étoile à 24 branches compte les municipalités.",
          capital:
            "Atoll en anneau dont les îlots sont reliés par une seule longue route ; près de la moitié des habitants du pays y vivent.",
          location:
            "Deux chaînes d’atolls du Pacifique, au nord de Kiribati et à l’est de la Micronésie ; l’atoll de Bikini, site d’essais nucléaires, en fait partie.",
        },
      }),
    ],
  },
];
