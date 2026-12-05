import type { HistoryCourse } from "../../history.ts";

/** The Temps modernes Course: its Lessons, each in date order. Drafted for human review. */
export const earlyModern: HistoryCourse = {
  id: "early-modern",
  title: "Temps modernes",
  icon: "ship",
  lessons: [
    {
      id: "age-of-discovery",
      title: "Grandes découvertes",
      events: [
        {
          id: "columbus-reaches-the-americas",
          name: "Christophe Colomb atteint l’Amérique",
          date: { year: 1492 },
          description:
            "Cherchant une route vers les Indes par l’ouest, Christophe Colomb aborde une île des Caraïbes. Il ouvre la colonisation européenne des Amériques.",
        },
        {
          id: "treaty-of-tordesillas",
          name: "Traité de Tordesillas",
          date: { year: 1494 },
          description:
            "Sous l’arbitrage du pape, l’Espagne et le Portugal se partagent les terres à découvrir de part et d’autre d’une ligne tracée dans l’Atlantique.",
        },
        {
          id: "vasco-da-gama-reaches-india",
          name: "Vasco de Gama atteint l’Inde",
          date: { year: 1498 },
          description:
            "Le navigateur portugais contourne l’Afrique et arrive à Calicut. Il ouvre une route maritime vers les épices d’Asie.",
        },
        {
          id: "cabral-reaches-brazil",
          name: "Cabral aborde le Brésil",
          date: { year: 1500 },
          description:
            "En route vers l’Inde, la flotte portugaise de Pedro Álvares Cabral touche une côte inconnue. Le Brésil sera portugais.",
        },
        {
          id: "magellan-sets-sail",
          name: "Départ de l’expédition de Magellan",
          date: { year: 1519 },
          description:
            "Magellan part d’Espagne vers l’ouest. Il meurt en route, mais un de ses navires revient trois ans plus tard : c’est le premier tour du monde.",
        },
        {
          id: "fall-of-tenochtitlan",
          name: "Chute de Tenochtitlan",
          date: { year: 1521 },
          description:
            "Hernán Cortés et ses alliés indigènes prennent la capitale aztèque après un long siège. Sur ses ruines naît Mexico.",
        },
        {
          id: "pizarro-captures-atahualpa",
          name: "Pizarro capture l’empereur inca",
          date: { year: 1532 },
          description:
            "Avec moins de deux cents hommes, Francisco Pizarro capture Atahualpa par surprise. L’Empire inca s’effondre peu après.",
        },
        {
          id: "jacques-cartier-in-canada",
          name: "Jacques Cartier arrive au Canada",
          date: { year: 1534 },
          description:
            "Envoyé par François Ier, le navigateur malouin plante une croix en Gaspésie. Il remontera ensuite le Saint-Laurent.",
        },
      ],
    },
    {
      id: "renaissance-and-reformation",
      title: "Renaissance et Réformes",
      events: [
        {
          id: "gutenberg-printing-press",
          name: "Invention de l’imprimerie de Gutenberg",
          date: { century: 15 },
          description:
            "À Mayence, Gutenberg imprime avec des caractères métalliques mobiles. Les livres, jusque-là copiés à la main, se diffusent bien plus vite et moins cher.",
        },
        {
          id: "mona-lisa",
          name: "Léonard de Vinci commence la Joconde",
          date: { year: 1503 },
          description:
            "À Florence, Léonard peint le portrait d’une femme au sourire mystérieux. Il le garde jusqu’à sa mort en France ; il est aujourd’hui au Louvre.",
        },
        {
          id: "battle-of-marignano",
          name: "Bataille de Marignan",
          date: { year: 1515 },
          description:
            "Au début de son règne, le jeune roi François Ier bat les Suisses en Italie. C’est l’une des victoires françaises les plus célèbres.",
        },
        {
          id: "ninety-five-theses",
          name: "Luther publie ses 95 thèses",
          date: { year: 1517 },
          description:
            "Le moine allemand Martin Luther dénonce la vente des indulgences par l’Église. Son geste lance la Réforme protestante.",
        },
        {
          id: "ordinance-of-villers-cotterets",
          name: "Ordonnance de Villers-Cotterêts",
          date: { year: 1539 },
          description:
            "François Ier impose le français, au lieu du latin, dans les actes de justice et d’administration. Les curés doivent aussi tenir les registres des baptêmes.",
        },
        {
          id: "copernicus-heliocentrism",
          name: "Copernic place le Soleil au centre",
          date: { year: 1543 },
          description:
            "Dans un livre publié l’année de sa mort, l’astronome polonais affirme que la Terre tourne autour du Soleil, et non l’inverse.",
        },
        {
          id: "st-bartholomews-day-massacre",
          name: "Massacre de la Saint-Barthélemy",
          date: { year: 1572 },
          description:
            "En pleines guerres de Religion, des milliers de protestants sont massacrés à Paris par des catholiques. La tuerie gagne ensuite d’autres villes du royaume.",
        },
        {
          id: "edict-of-nantes",
          name: "Édit de Nantes",
          date: { year: 1598 },
          description:
            "Henri IV accorde aux protestants la liberté de culte, sous conditions. L’édit met fin aux guerres de Religion qui déchiraient la France.",
        },
      ],
    },
    {
      id: "absolute-monarchy",
      title: "Monarchie absolue",
      prerequisites: ["renaissance-and-reformation"],
      events: [
        {
          id: "assassination-of-henri-iv",
          name: "Assassinat d’Henri IV",
          date: { year: 1610 },
          description:
            "Le roi est poignardé par Ravaillac dans son carrosse, rue de la Ferronnerie à Paris. Son fils Louis XIII n’a que huit ans.",
        },
        {
          id: "richelieu-chief-minister",
          name: "Richelieu devient principal ministre",
          date: { year: 1624 },
          description:
            "Le cardinal de Richelieu entre au conseil de Louis XIII. Il renforce le pouvoir du roi face aux grands seigneurs et aux protestants.",
        },
        {
          id: "founding-of-the-academie-francaise",
          name: "Fondation de l’Académie française",
          date: { year: 1635 },
          description:
            "Richelieu donne un statut officiel à un cercle de lettrés. Sa mission : fixer la langue française et rédiger son dictionnaire.",
        },
        {
          id: "start-of-the-fronde",
          name: "Début de la Fronde",
          date: { year: 1648 },
          description:
            "Le Parlement de Paris, puis les grands seigneurs, se révoltent contre Mazarin et la régente. Le jeune Louis XIV doit fuir Paris.",
        },
        {
          id: "personal-reign-of-louis-xiv",
          name: "Début du règne personnel de Louis XIV",
          date: { year: 1661 },
          description:
            "À la mort de Mazarin, le jeune roi annonce qu’il gouvernera seul, sans principal ministre. Il fait arrêter le surintendant Fouquet.",
        },
        {
          id: "court-moves-to-versailles",
          name: "Louis XIV installe la cour à Versailles",
          date: { year: 1682 },
          description:
            "Louis XIV fait de Versailles, ancien pavillon de chasse de son père, le siège du pouvoir. Il y garde la noblesse près de lui pour mieux la contrôler.",
        },
        {
          id: "revocation-of-the-edict-of-nantes",
          name: "Révocation de l’édit de Nantes",
          date: { year: 1685 },
          description:
            "Par l’édit de Fontainebleau, Louis XIV interdit le protestantisme en France. Des centaines de milliers de huguenots fuient à l’étranger.",
        },
        {
          id: "death-of-louis-xiv",
          name: "Mort de Louis XIV",
          date: { year: 1715 },
          description:
            "Le Roi-Soleil meurt après 72 ans de règne, le plus long de l’histoire de France. Son arrière-petit-fils, Louis XV, lui succède à cinq ans.",
        },
      ],
    },
    {
      id: "enlightenment",
      title: "Lumières",
      prerequisites: ["absolute-monarchy"],
      events: [
        {
          id: "newton-principia",
          name: "Newton publie ses lois du mouvement",
          date: { year: 1687 },
          description:
            "Dans ses Principia, Isaac Newton explique par une même loi, la gravitation, la chute d’une pomme et le mouvement des planètes.",
        },
        {
          id: "first-volume-of-the-encyclopedie",
          name: "Premier tome de l’Encyclopédie",
          date: { year: 1751 },
          description:
            "Diderot et d’Alembert publient le début d’un immense dictionnaire de tous les savoirs. Il répand les idées des Lumières, malgré la censure.",
        },
        {
          id: "lisbon-earthquake",
          name: "Tremblement de terre de Lisbonne",
          date: { year: 1755 },
          description:
            "Un séisme, un raz-de-marée et des incendies détruisent Lisbonne. Voltaire s’en sert pour railler l’idée que tout va pour le mieux.",
        },
        {
          id: "treaty-of-paris-seven-years-war",
          name: "Traité de Paris : la France perd le Canada",
          date: { year: 1763 },
          description:
            "À la fin de la guerre de Sept Ans, la France cède le Canada à la Grande-Bretagne et presque toutes ses possessions en Inde.",
        },
        {
          id: "watt-steam-engine",
          name: "Brevet de la machine à vapeur de Watt",
          date: { year: 1769 },
          description:
            "L’Écossais James Watt fait breveter une machine à vapeur bien plus efficace. Elle va faire tourner usines, puis trains et bateaux.",
        },
        {
          id: "boston-tea-party",
          name: "Boston Tea Party",
          date: { year: 1773 },
          description:
            "Déguisés en Amérindiens, des colons jettent à la mer des caisses de thé anglais pour protester contre les taxes votées à Londres.",
        },
        {
          id: "us-declaration-of-independence",
          name: "Déclaration d’indépendance des États-Unis",
          date: { year: 1776 },
          description:
            "Les treize colonies britanniques d’Amérique proclament leur indépendance. Rédigée par Thomas Jefferson, la Déclaration affirme que tous les hommes sont créés égaux.",
        },
        {
          id: "first-montgolfier-flight",
          name: "Premier vol habité en montgolfière",
          date: { year: 1783 },
          description:
            "À Paris, Pilâtre de Rozier et le marquis d’Arlandes s’envolent dans un ballon des frères Montgolfier. Les humains volent pour la première fois.",
        },
      ],
    },
  ],
};
