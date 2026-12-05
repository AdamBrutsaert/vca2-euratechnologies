import { americasTag, geographyTag, mapsTag } from "../../look.ts";
import { type AtlasCourse } from "../../atlas.ts";
import { nouns, place } from "./place.ts";

const state = (
  code: string,
  name: string,
  capital: string,
  descriptions: { readonly location: string; readonly capital: string },
  alternativeNames: ReadonlyArray<string> = [],
) => place(`US-${code}`, name, nouns.state, { capital, descriptions, alternativeNames });

/**
 * The États-Unis Course: the 50 states, one Lesson per region of the US
 * census, every Lesson open from the start. Washington, the federal
 * capital, is no state. Drafted for human review.
 */
export const unitedStates: AtlasCourse = {
  id: "us-states",
  title: "États-Unis",
  look: { icon: "map", tags: [geographyTag, mapsTag, americasTag] },
  map: "us",
  factKinds: ["location", "capital"],
  capitalNoun: nouns.capital,
  placesNoun: nouns.state,
  lessons: [
    {
      id: "us-northeast",
      title: "Nord-Est",
      places: [
        state(
          "NY",
          "New York",
          "Albany",
          {
            location:
              "Il s’étend de la ville de New York, sur l’Atlantique, jusqu’aux Grands Lacs et aux chutes du Niagara, à la frontière du Canada.",
            capital:
              "Ce n’est pas la ville de New York mais Albany, sur le fleuve Hudson, qui est la capitale de l’État depuis 1797.",
          },
          ["État de New York"],
        ),
        state("MA", "Massachusetts", "Boston", {
          location:
            "En Nouvelle-Angleterre, sur l’Atlantique. Les pèlerins du Mayflower y ont débarqué en 1620 pour fonder Plymouth.",
          capital:
            "Boston a lancé la révolution américaine avec la Boston Tea Party de 1773. Les universités Harvard et le MIT sont juste à côté, à Cambridge.",
        }),
        state(
          "PA",
          "Pennsylvanie",
          "Harrisburg",
          {
            location:
              "Entre New York et l’Ohio, au cœur des treize colonies. Il doit son nom à William Penn, un quaker, et aux forêts : « sylvania ».",
            capital:
              "La capitale n’est ni Philadelphie, où a été signée la déclaration d’Indépendance, ni Pittsburgh, mais Harrisburg, sur la Susquehanna.",
          },
          ["Pennsylvania"],
        ),
        state("NJ", "New Jersey", "Trenton", {
          location:
            "Sur l’Atlantique, entre New York et Philadelphie. C’est l’État le plus densément peuplé du pays.",
          capital:
            "George Washington y a remporté une victoire surprise après avoir traversé le fleuve Delaware gelé, la nuit de Noël 1776.",
        }),
        state("CT", "Connecticut", "Hartford", {
          location:
            "Au sud de la Nouvelle-Angleterre, sur la côte, entre New York et le Rhode Island. L’université Yale est à New Haven.",
          capital:
            "Hartford est la capitale mondiale de l’assurance. Mark Twain y a écrit Les Aventures de Tom Sawyer.",
        }),
        state("RI", "Rhode Island", "Providence", {
          location:
            "Le plus petit des États, en Nouvelle-Angleterre, échancré par une grande baie. On pourrait le traverser en une heure de voiture.",
          capital:
            "Providence a été fondée en 1636 par Roger Williams, chassé du Massachusetts, pour accueillir tous les croyants librement.",
        }),
        state("VT", "Vermont", "Montpelier", {
          location:
            "En Nouvelle-Angleterre, à la frontière du Québec, sans accès à la mer. Son nom vient du français « mont vert ».",
          capital:
            "Montpelier, nommée d’après la ville française de Montpellier, est la plus petite capitale d’État : moins de 10 000 habitants.",
        }),
        state("NH", "New Hampshire", "Concord", {
          location:
            "En Nouvelle-Angleterre, entre le Vermont et le Maine, avec une toute petite côte. Sa devise : « Vivre libre ou mourir ».",
          capital:
            "Concord, sur la rivière Merrimack, a donné son nom à une diligence célèbre dans tout l’Ouest américain.",
        }),
        state("ME", "Maine", "Augusta", {
          location:
            "Tout au nord-est du pays, entre le Canada et l’Atlantique. Il est célèbre pour ses homards et ses phares.",
          capital:
            "Augusta, sur la rivière Kennebec, est l’une des plus petites capitales d’État. Elle a remplacé Portland en 1832.",
        }),
      ],
    },
    {
      id: "us-midwest",
      title: "Midwest",
      places: [
        state("IL", "Illinois", "Springfield", {
          location:
            "Au bord du lac Michigan et du Mississippi. Chicago et ses gratte-ciel en sont la grande ville.",
          capital:
            "Abraham Lincoln a vécu à Springfield avant de devenir président, et il y est enterré.",
        }),
        state("MI", "Michigan", "Lansing", {
          location:
            "Il est fait de deux péninsules entourées par quatre des cinq Grands Lacs. La première a la forme d’une moufle.",
          capital:
            "Lansing est la capitale, mais la ville célèbre est Detroit, berceau de l’automobile et de la musique Motown.",
        }),
        state("OH", "Ohio", "Columbus", {
          location:
            "Au bord du lac Érié, entre la Pennsylvanie et l’Indiana. La rivière Ohio, dont il porte le nom, forme sa frontière sud.",
          capital:
            "Columbus porte le nom de Christophe Colomb. Avec Cleveland et Cincinnati, c’est l’une des trois grandes villes de l’État.",
        }),
        state(
          "MN",
          "Minnesota",
          "Saint Paul",
          {
            location:
              "Au nord, à la frontière du Canada. On l’appelle le « pays des 10 000 lacs », et le Mississippi y prend sa source.",
            capital:
              "Saint Paul forme avec Minneapolis, de l’autre côté du Mississippi, les « villes jumelles ».",
          },
          ["Saint-Paul"],
        ),
        state("WI", "Wisconsin", "Madison", {
          location:
            "Entre le lac Michigan et le lac Supérieur. Ses vaches laitières en font le pays du fromage.",
          capital:
            "Madison est bâtie sur un isthme entre deux lacs. Elle porte le nom de James Madison, quatrième président.",
        }),
        state("IN", "Indiana", "Indianapolis", {
          location: "Entre l’Illinois et l’Ohio, avec un petit bout de rive sur le lac Michigan.",
          capital:
            "Indianapolis accueille chaque année les 500 miles d’Indianapolis, l’une des plus célèbres courses automobiles du monde.",
        }),
        state("MO", "Missouri", "Jefferson City", {
          location:
            "Au centre du pays, là où le Missouri rejoint le Mississippi. La grande arche de Saint-Louis y salue la conquête de l’Ouest.",
          capital:
            "Jefferson City, sur le Missouri, porte le nom de Thomas Jefferson, le président qui a acheté la Louisiane à la France.",
        }),
        state("IA", "Iowa", "Des Moines", {
          location:
            "Entre le Mississippi et le Missouri, couvert de champs de maïs. C’est là que commence chaque élection présidentielle.",
          capital:
            "Des Moines doit son nom à la rivière des Moines, nommée par des explorateurs français.",
        }),
        state("KS", "Kansas", "Topeka", {
          location:
            "Au centre exact des États-Unis continentaux, dans les grandes plaines de blé. C’est le pays de Dorothée dans Le Magicien d’Oz.",
          capital:
            "Topeka est connue pour un procès de 1954 qui a mis fin à la séparation des Noirs et des Blancs dans les écoles.",
        }),
        state("NE", "Nebraska", "Lincoln", {
          location:
            "Dans les grandes plaines, au nord du Kansas. Les pionniers le traversaient sur la piste de l’Oregon.",
          capital:
            "Lincoln a été rebaptisée en l’honneur d’Abraham Lincoln. Son capitole est une tour de 120 mètres.",
        }),
        state(
          "ND",
          "Dakota du Nord",
          "Bismarck",
          {
            location:
              "Tout au nord des grandes plaines, à la frontière du Canada. C’est l’un des États les moins visités du pays.",
            capital:
              "Bismarck porte le nom du chancelier allemand Otto von Bismarck, pour attirer les investisseurs allemands du chemin de fer.",
          },
          ["North Dakota"],
        ),
        state(
          "SD",
          "Dakota du Sud",
          "Pierre",
          {
            location:
              "Au sud du Dakota du Nord. Les visages de quatre présidents y sont sculptés dans le mont Rushmore.",
            capital:
              "Pierre, au bord du Missouri, porte le nom du marchand de fourrures Pierre Chouteau. On le prononce « pir ».",
          },
          ["South Dakota"],
        ),
      ],
    },
    {
      id: "us-south",
      title: "Sud",
      places: [
        state("TX", "Texas", "Austin", {
          location:
            "Le grand État du sud, le long du Mexique et du golfe du Mexique. C’est le plus vaste des États après l’Alaska.",
          capital:
            "Austin porte le nom de Stephen Austin, « père du Texas ». C’est une ville jeune, connue pour sa musique live.",
        }),
        state(
          "FL",
          "Floride",
          "Tallahassee",
          {
            location:
              "La péninsule du sud-est, entre l’Atlantique et le golfe du Mexique. Les fusées y décollent de cap Canaveral.",
            capital:
              "Tallahassee, au nord, a été choisie parce qu’elle était à mi-chemin des deux grandes villes de l’époque, Pensacola et Saint Augustine.",
          },
          ["Florida"],
        ),
        state(
          "GA",
          "Géorgie",
          "Atlanta",
          {
            location:
              "Au sud-est, sur l’Atlantique, au nord de la Floride. Il est célèbre pour ses pêches.",
            capital:
              "Atlanta, siège de Coca-Cola, est la ville de Martin Luther King. Elle a accueilli les Jeux olympiques en 1996.",
          },
          ["Georgia"],
        ),
        state(
          "LA",
          "Louisiane",
          "Baton Rouge",
          {
            location:
              "Au bord du golfe du Mexique, à l’embouchure du Mississippi. Il porte le nom de Louis XIV et l’on y parle encore un peu français.",
            capital:
              "Baton Rouge doit son nom français à un poteau rouge planté par des Amérindiens pour marquer une limite de chasse.",
          },
          ["Louisiana"],
        ),
        state(
          "VA",
          "Virginie",
          "Richmond",
          {
            location:
              "Sur l’Atlantique, au sud de Washington. Jamestown, la première colonie anglaise durable en Amérique, y a été fondée en 1607.",
            capital:
              "Richmond a été la capitale des États confédérés pendant la guerre de Sécession, de 1861 à 1865.",
          },
          ["Virginia"],
        ),
        state(
          "NC",
          "Caroline du Nord",
          "Raleigh",
          {
            location:
              "Sur l’Atlantique, entre la Virginie et la Caroline du Sud. Les frères Wright y ont fait voler le premier avion en 1903.",
            capital:
              "Raleigh porte le nom de Walter Raleigh, l’explorateur anglais qui a tenté d’y fonder une colonie au XVIe siècle.",
          },
          ["North Carolina"],
        ),
        state(
          "SC",
          "Caroline du Sud",
          "Columbia",
          {
            location:
              "Sur l’Atlantique, au sud de la Caroline du Nord. La guerre de Sécession y a commencé, à Fort Sumter, en 1861.",
            capital:
              "Columbia, nom poétique de l’Amérique, a été choisie en 1786 pour son emplacement au centre de l’État.",
          },
          ["South Carolina"],
        ),
        state("TN", "Tennessee", "Nashville", {
          location:
            "Un État tout en longueur, entre les Appalaches et le Mississippi. Elvis Presley vivait à Memphis, dans sa propriété de Graceland.",
          capital:
            "Nashville est la capitale de la musique country, avec ses studios d’enregistrement et le Grand Ole Opry.",
        }),
        state("KY", "Kentucky", "Frankfort", {
          location:
            "Au sud de la rivière Ohio. Il est célèbre pour ses chevaux de course, son bourbon et son poulet frit.",
          capital:
            "Frankfort, petite capitale au bord de la rivière Kentucky, a été préférée à Louisville et Lexington, bien plus grandes.",
        }),
        state("AL", "Alabama", "Montgomery", {
          location:
            "Au sud-est, avec un petit accès au golfe du Mexique entre le Mississippi et la Floride.",
          capital:
            "À Montgomery, en 1955, Rosa Parks a refusé de céder sa place dans un bus à un Blanc. Un grand boycott a suivi.",
        }),
        state("MS", "Mississippi", "Jackson", {
          location:
            "Il longe le fleuve du même nom, au sud. Le blues est né dans son delta, dans les champs de coton.",
          capital: "Jackson porte le nom d’Andrew Jackson, septième président des États-Unis.",
        }),
        state("AR", "Arkansas", "Little Rock", {
          location:
            "À l’ouest du Mississippi, au nord de la Louisiane. On y trouve un parc où l’on peut chercher soi-même des diamants.",
          capital:
            "Little Rock doit son nom à un petit rocher sur la rivière Arkansas, appelé « la Petite Roche » par un explorateur français.",
        }),
        state("OK", "Oklahoma", "Oklahoma City", {
          location:
            "Au nord du Texas, avec une étroite bande à l’ouest qu’on appelle sa « poêle à frire ». Des peuples amérindiens y ont été déportés.",
          capital:
            "Oklahoma City est née en un jour, le 22 avril 1889, quand des milliers de colons se sont rués pour y prendre des terres.",
        }),
        state("MD", "Maryland", "Annapolis", {
          location:
            "Autour de la baie de Chesapeake, au nord de Washington. Il porte le nom d’une reine d’Angleterre, Henriette-Marie de France.",
          capital:
            "Annapolis, au bord de la baie de Chesapeake, abrite l’Académie navale, l’école des officiers de la marine américaine.",
        }),
        state(
          "WV",
          "Virginie-Occidentale",
          "Charleston",
          {
            location:
              "Dans les Appalaches, entièrement montagneux. Il s’est séparé de la Virginie pendant la guerre de Sécession, en 1863.",
            capital:
              "Charleston, au bord de la rivière Kanawha, a son capitole coiffé d’un dôme doré, plus haut que celui de Washington.",
          },
          ["West Virginia"],
        ),
        state("DE", "Delaware", "Dover", {
          location:
            "Un petit État sur l’Atlantique, au sud de Philadelphie. Il a été le premier à ratifier la Constitution, en 1787.",
          capital:
            "Dover, au centre de l’État, a été choisie en 1777 pour être moins exposée aux navires anglais que la côte.",
        }),
      ],
    },
    {
      id: "us-west",
      title: "Ouest",
      places: [
        state(
          "CA",
          "Californie",
          "Sacramento",
          {
            location:
              "Sur la côte pacifique, du Mexique à l’Oregon. C’est l’État le plus peuplé, avec Los Angeles, Hollywood et San Francisco.",
            capital:
              "Sacramento est née de la ruée vers l’or de 1848, déclenchée par une pépite trouvée tout près.",
          },
          ["California"],
        ),
        state("AK", "Alaska", "Juneau", {
          location:
            "Au nord-ouest du Canada, séparé du reste du pays. Le plus grand État, acheté à la Russie en 1867.",
          capital:
            "Juneau ne peut être atteinte ni en voiture ni en train : on y arrive en bateau ou en avion.",
        }),
        state(
          "HI",
          "Hawaï",
          "Honolulu",
          {
            location:
              "Un archipel volcanique au milieu de l’océan Pacifique, à 4 000 km de la Californie. Il est devenu le 50e État en 1959.",
            capital:
              "Honolulu, sur l’île d’Oahu, est voisine de la plage de Waikiki et de Pearl Harbor, attaqué par le Japon en 1941.",
          },
          ["Hawaii"],
        ),
        state(
          "WA",
          "Washington",
          "Olympia",
          {
            location:
              "Tout au nord-ouest, sur le Pacifique, à la frontière du Canada. Seattle y est la ville de Boeing et de Microsoft.",
            capital:
              "Olympia, au fond d’une baie, porte le nom des monts Olympiques voisins. Elle est bien plus petite que Seattle.",
          },
          ["État de Washington"],
        ),
        state("OR", "Oregon", "Salem", {
          location:
            "Sur le Pacifique, entre la Californie et Washington. La piste de l’Oregon y menait les pionniers à travers tout le pays.",
          capital:
            "Salem, dans la vallée de la Willamette, a été fondée par des missionnaires méthodistes.",
        }),
        state("NV", "Nevada", "Carson City", {
          location:
            "À l’est de la Californie, un pays de déserts. Las Vegas et ses casinos sont tout au sud.",
          capital:
            "Carson City porte le nom de l’explorateur Kit Carson. Elle est née des mines d’argent du XIXe siècle.",
        }),
        state("AZ", "Arizona", "Phoenix", {
          location:
            "Au sud-ouest, le long du Mexique. Le Colorado y a creusé le Grand Canyon, profond de plus de 1 500 mètres.",
          capital:
            "Phoenix, en plein désert, porte le nom de l’oiseau qui renaît de ses cendres : elle a été bâtie sur des ruines amérindiennes.",
        }),
        state("UT", "Utah", "Salt Lake City", {
          location:
            "Entre le Nevada et le Colorado, avec des déserts aux arches de grès rouge et le Grand Lac Salé.",
          capital:
            "Salt Lake City a été fondée en 1847 par les mormons. Elle a accueilli les Jeux olympiques d’hiver de 2002.",
        }),
        state("CO", "Colorado", "Denver", {
          location:
            "Un rectangle au cœur des montagnes Rocheuses, qui y dépassent souvent 4 000 mètres.",
          capital:
            "Denver est surnommée la « ville à un mile », car elle est à 1 609 mètres d’altitude, exactement un mile.",
        }),
        state(
          "NM",
          "Nouveau-Mexique",
          "Santa Fe",
          {
            location:
              "Au sud-ouest, le long du Mexique, entre l’Arizona et le Texas. La première bombe atomique y a explosé en 1945.",
            capital:
              "Santa Fe, fondée par les Espagnols en 1610, est la plus ancienne capitale des États-Unis. Ses maisons sont en adobe.",
          },
          ["New Mexico"],
        ),
        state("WY", "Wyoming", "Cheyenne", {
          location:
            "Un rectangle dans les Rocheuses. Le parc de Yellowstone, le premier parc national du monde, y a été créé en 1872.",
          capital:
            "Cheyenne porte le nom d’un peuple amérindien. Elle accueille chaque été un grand rodéo, les Frontier Days.",
        }),
        state("MT", "Montana", "Helena", {
          location:
            "Au nord des Rocheuses, à la frontière du Canada. Son nom vient de l’espagnol montaña, « montagne ».",
          capital:
            "Helena est née d’une ruée vers l’or en 1864, dans un ravin appelé Last Chance Gulch, devenu sa rue principale.",
        }),
        state("ID", "Idaho", "Boise", {
          location:
            "Dans les Rocheuses, entre le Washington et le Montana, avec une étroite pointe au nord. Il est célèbre pour ses pommes de terre.",
          capital:
            "Boise doit son nom au français « boisé », lancé par des trappeurs heureux de trouver des arbres après le désert.",
        }),
      ],
    },
  ],
};
