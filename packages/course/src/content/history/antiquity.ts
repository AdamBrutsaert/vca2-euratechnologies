import type { HistoryCourse } from "../../history.ts";

/** The Antiquité Course: its Lessons, each in date order. Drafted for human review. */
export const antiquity: HistoryCourse = {
  id: "antiquity",
  title: "Antiquité",
  icon: "column",
  lessons: [
    {
      id: "egypt-and-mesopotamia",
      title: "Égypte et Mésopotamie",
      events: [
        {
          id: "invention-of-cuneiform",
          name: "Invention de l’écriture cunéiforme",
          date: { century: -32 },
          description:
            "À Sumer, des scribes tracent des signes en forme de clous sur des tablettes d’argile. C’est l’une des plus anciennes écritures du monde.",
        },
        {
          id: "unification-of-egypt",
          name: "Unification de l’Égypte par Narmer",
          date: { century: -31 },
          description:
            "Le roi Narmer réunit la Haute et la Basse-Égypte en un seul royaume. Il est souvent tenu pour le premier pharaon.",
        },
        {
          id: "great-pyramid-of-giza",
          name: "Construction de la pyramide de Khéops",
          date: { century: -26 },
          description:
            "Le pharaon Khéops se fait bâtir à Gizeh un tombeau géant. C’est la seule des Sept Merveilles du monde antique encore debout.",
        },
        {
          id: "code-of-hammurabi",
          name: "Code de Hammurabi",
          date: { century: -18 },
          description:
            "Le roi de Babylone fait graver ses lois sur une stèle de basalte. C’est l’un des plus anciens recueils de lois connus, célèbre pour « œil pour œil ».",
        },
        {
          id: "reign-of-tutankhamun",
          name: "Règne de Toutânkhamon",
          date: { century: -14 },
          description:
            "Un pharaon mort très jeune, presque oublié, jusqu’à la découverte de son tombeau intact et de son masque d’or par Howard Carter.",
        },
        {
          id: "battle-of-kadesh",
          name: "Bataille de Qadesh",
          date: { year: -1274 },
          description:
            "Ramsès II affronte les Hittites en Syrie. Aucun camp ne l’emporte, et elle mène au plus ancien traité de paix dont on garde le texte.",
        },
        {
          id: "cyrus-takes-babylon",
          name: "Prise de Babylone par Cyrus le Grand",
          date: { year: -539 },
          description:
            "Le roi perse Cyrus entre dans Babylone presque sans combat. Il laisse les peuples déportés, dont les Juifs, rentrer chez eux.",
        },
        {
          id: "death-of-cleopatra",
          name: "Mort de Cléopâtre",
          date: { year: -30 },
          description:
            "Vaincue par Octave avec Marc Antoine, la dernière reine d’Égypte se donne la mort. L’Égypte devient une province romaine.",
        },
      ],
    },
    {
      id: "ancient-greece",
      title: "Grèce antique",
      events: [
        {
          id: "trojan-war",
          name: "Guerre de Troie, selon la légende",
          date: { century: -12 },
          description:
            "Les Grecs assiègent Troie pendant dix ans et la prennent grâce à un cheval de bois. Homère la chante bien plus tard dans l’Iliade.",
        },
        {
          id: "first-olympic-games",
          name: "Premiers Jeux olympiques antiques",
          date: { year: -776 },
          description:
            "À Olympie, une course à pied en l’honneur de Zeus ouvre les premiers Jeux connus. Les Grecs les reprennent tous les quatre ans et s’en servent pour compter le temps.",
        },
        {
          id: "reforms-of-cleisthenes",
          name: "Réformes de Clisthène à Athènes",
          date: { year: -508 },
          description:
            "Clisthène donne le pouvoir à l’assemblée des citoyens d’Athènes. On y voit la naissance de la démocratie, d’un mot grec : le pouvoir du peuple.",
        },
        {
          id: "battle-of-marathon",
          name: "Bataille de Marathon",
          date: { year: -490 },
          description:
            "Les Athéniens repoussent l’armée perse débarquée près d’Athènes. Un messager aurait couru jusqu’à la ville annoncer la victoire, d’où le nom de la course.",
        },
        {
          id: "battle-of-thermopylae",
          name: "Bataille des Thermopyles",
          date: { year: -480 },
          description:
            "Le roi spartiate Léonidas et quelques centaines d’hommes retiennent l’immense armée perse de Xerxès dans un défilé, jusqu’à la mort.",
        },
        {
          id: "construction-of-the-parthenon",
          name: "Début de la construction du Parthénon",
          date: { year: -447 },
          description:
            "Périclès fait bâtir sur l’Acropole un temple de marbre dédié à Athéna, protectrice d’Athènes. Il devient le symbole de la Grèce antique.",
        },
        {
          id: "death-of-socrates",
          name: "Mort de Socrate",
          date: { year: -399 },
          description:
            "Accusé de corrompre la jeunesse, le philosophe est condamné à boire la ciguë. Il n’a rien écrit : on le connaît par son élève Platon.",
        },
        {
          id: "founding-of-alexandria",
          name: "Fondation d’Alexandrie",
          date: { year: -331 },
          description:
            "Alexandre le Grand fonde une ville au bord du Nil. Son phare et sa bibliothèque en font la grande capitale du savoir grec.",
        },
        {
          id: "death-of-alexander-the-great",
          name: "Mort d’Alexandre le Grand",
          date: { year: -323 },
          description:
            "Le roi de Macédoine meurt à Babylone, à 32 ans, maître d’un empire allant de la Grèce à l’Inde. Ses généraux se le partagent.",
        },
      ],
    },
    {
      id: "rome",
      title: "Rome, de la Ville à l’Empire",
      prerequisites: ["ancient-greece"],
      events: [
        {
          id: "founding-of-rome",
          name: "Fondation légendaire de Rome",
          date: { year: -753 },
          description:
            "Selon la légende, Romulus fonde Rome après avoir tué son jumeau Rémus. Les deux frères auraient été nourris par une louve.",
        },
        {
          id: "founding-of-the-roman-republic",
          name: "Fondation de la République romaine",
          date: { year: -509 },
          description:
            "Les Romains chassent leur dernier roi, Tarquin le Superbe. Ils confient le pouvoir à deux consuls élus pour un an et au Sénat.",
        },
        {
          id: "hannibal-crosses-the-alps",
          name: "Hannibal franchit les Alpes",
          date: { year: -218 },
          description:
            "Le général carthaginois passe les Alpes avec son armée et ses éléphants pour attaquer Rome par surprise, en Italie même.",
        },
        {
          id: "destruction-of-carthage",
          name: "Destruction de Carthage",
          date: { year: -146 },
          description:
            "Après trois guerres, Rome rase Carthage, sa grande rivale d’Afrique du Nord. Elle domine désormais toute la Méditerranée occidentale.",
        },
        {
          id: "revolt-of-spartacus",
          name: "Révolte de Spartacus",
          date: { year: -73 },
          description:
            "Le gladiateur Spartacus s’évade et soulève des dizaines de milliers d’esclaves. Ils tiennent tête aux légions pendant deux ans.",
        },
        {
          id: "battle-of-alesia",
          name: "Bataille d’Alésia",
          date: { year: -52 },
          description:
            "Jules César assiège Vercingétorix et son armée gauloise dans l’oppidum d’Alésia. La reddition du chef arverne achève la conquête de la Gaule par Rome.",
        },
        {
          id: "assassination-of-julius-caesar",
          name: "Assassinat de Jules César",
          date: { year: -44 },
          description:
            "Jules César est poignardé en plein Sénat par des sénateurs, dont Brutus, qui craignent qu’il se fasse roi. Sa mort ouvre la voie à l’Empire romain.",
        },
        {
          id: "augustus-first-emperor",
          name: "Octave devient Auguste, premier empereur",
          date: { year: -27 },
          description:
            "Le Sénat donne à Octave, petit-neveu de César, le titre d’Auguste. Il garde les formes de la République mais règne seul : l’Empire commence.",
        },
      ],
    },
    {
      id: "late-empire",
      title: "Empire romain et fin de l’Antiquité",
      prerequisites: ["rome"],
      events: [
        {
          id: "eruption-of-vesuvius",
          name: "Éruption du Vésuve qui ensevelit Pompéi",
          date: { year: 79 },
          description:
            "Le volcan proche de Naples ensevelit Pompéi et Herculanum sous les cendres. Figées, les deux villes montrent aujourd’hui la vie quotidienne des Romains.",
        },
        {
          id: "inauguration-of-the-colosseum",
          name: "Inauguration du Colisée",
          date: { year: 80 },
          description:
            "L’empereur Titus ouvre le plus grand amphithéâtre de Rome par des jeux de cent jours. Gladiateurs et bêtes sauvages s’y affrontent.",
        },
        {
          id: "hadrians-wall",
          name: "Début du mur d’Hadrien",
          date: { year: 122 },
          description:
            "L’empereur Hadrien fait barrer le nord de la Bretagne romaine d’un mur de pierre d’une mer à l’autre, pour tenir les Pictes à distance.",
        },
        {
          id: "edict-of-caracalla",
          name: "Édit de Caracalla",
          date: { year: 212 },
          description:
            "L’empereur Caracalla fait citoyens romains tous les hommes libres de l’Empire. Être romain n’est plus réservé à une minorité.",
        },
        {
          id: "edict-of-milan",
          name: "Édit de Milan",
          date: { year: 313 },
          description:
            "Les empereurs Constantin et Licinius accordent la liberté de culte. Les chrétiens, longtemps persécutés, peuvent pratiquer leur religion dans tout l’Empire romain.",
        },
        {
          id: "founding-of-constantinople",
          name: "Fondation de Constantinople",
          date: { year: 330 },
          description:
            "Constantin fait de l’ancienne Byzance, sur le Bosphore, une nouvelle capitale à son nom. Elle restera celle de l’Empire d’Orient.",
        },
        {
          id: "christianity-state-religion",
          name: "Le christianisme devient religion officielle",
          date: { year: 380 },
          description:
            "Par l’édit de Thessalonique, l’empereur Théodose impose le christianisme à tout l’Empire. Les cultes païens sont peu à peu interdits.",
        },
        {
          id: "sack-of-rome-by-alaric",
          name: "Sac de Rome par les Wisigoths",
          date: { year: 410 },
          description:
            "Les Wisigoths d’Alaric pillent Rome pendant trois jours. Jamais un ennemi n’y était entré depuis huit cents ans : le monde romain est sous le choc.",
        },
        {
          id: "battle-of-the-catalaunian-plains",
          name: "Bataille des champs Catalauniques",
          date: { year: 451 },
          description:
            "En Champagne, Romains et Wisigoths arrêtent Attila et ses Huns. Le « fléau de Dieu » renonce à la Gaule.",
        },
        {
          id: "fall-of-the-western-roman-empire",
          name: "Chute de l’Empire romain d’Occident",
          date: { year: 476 },
          description:
            "Le chef germain Odoacre dépose Romulus Augustule, dernier empereur romain d’Occident. On en fait traditionnellement la fin de l’Antiquité.",
        },
      ],
    },
  ],
};
