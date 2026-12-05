import type { HistoryCourse } from "../../history.ts";

/** The Moyen Âge Course: its Lessons, each in date order. Drafted for human review. */
export const middleAges: HistoryCourse = {
  id: "middle-ages",
  title: "Moyen Âge",
  icon: "castle",
  lessons: [
    {
      id: "franks-and-carolingians",
      title: "Francs et Carolingiens",
      events: [
        {
          id: "baptism-of-clovis",
          name: "Baptême de Clovis",
          date: { year: 496 },
          description:
            "Le roi des Francs se fait baptiser à Reims par l’évêque Remi. Il gagne l’appui de l’Église et des Gallo-Romains.",
        },
        {
          id: "battle-of-poitiers",
          name: "Bataille de Poitiers (Charles Martel)",
          date: { year: 732 },
          description:
            "Charles Martel arrête une armée omeyyade venue d’Espagne. Cette victoire renforce le pouvoir de sa famille, les futurs Carolingiens.",
        },
        {
          id: "coronation-of-pepin-the-short",
          name: "Sacre de Pépin le Bref",
          date: { year: 751 },
          description:
            "Pépin écarte le dernier roi mérovingien et se fait sacrer roi des Francs. Sa famille, les Carolingiens, prend le trône.",
        },
        {
          id: "coronation-of-charlemagne",
          name: "Couronnement de Charlemagne empereur",
          date: { year: 800 },
          description:
            "Le pape couronne Charlemagne empereur à Rome, le jour de Noël. Pour la première fois depuis la chute de Rome, l’Occident a de nouveau un empereur.",
        },
        {
          id: "treaty-of-verdun",
          name: "Traité de Verdun",
          date: { year: 843 },
          description:
            "Les trois petits-fils de Charlemagne se partagent son empire. La part de Charles le Chauve, à l’ouest, est l’ancêtre de la France.",
        },
        {
          id: "vikings-besiege-paris",
          name: "Siège de Paris par les Vikings",
          date: { year: 885 },
          description:
            "Des centaines de navires vikings remontent la Seine. Le comte Eudes défend la ville, retranchée sur l’île de la Cité, pendant près d’un an.",
        },
        {
          id: "founding-of-cluny",
          name: "Fondation de l’abbaye de Cluny",
          date: { year: 910 },
          description:
            "En Bourgogne, une abbaye naît, libre de tout seigneur et ne dépendant que du pape. Elle devient la tête d’un immense réseau de monastères.",
        },
        {
          id: "election-of-hugh-capet",
          name: "Hugues Capet devient roi des Francs",
          date: { year: 987 },
          description:
            "Les grands du royaume élisent Hugues Capet roi des Francs. Ses descendants, les Capétiens, régneront sur la France pendant plus de huit cents ans.",
        },
      ],
    },
    {
      id: "byzantium-and-islam",
      title: "Byzance et l’Islam",
      events: [
        {
          id: "hagia-sophia",
          name: "Consécration de Sainte-Sophie",
          date: { year: 537 },
          description:
            "L’empereur Justinien inaugure à Constantinople une basilique à la coupole géante. Elle reste pendant mille ans la plus grande église du monde.",
        },
        {
          id: "hegira",
          name: "Hégire de Mahomet",
          date: { year: 622 },
          description:
            "Mahomet quitte La Mecque pour Médine avec ses fidèles. Cet exil marque le début du calendrier musulman.",
        },
        {
          id: "conquest-of-hispania",
          name: "Conquête de l’Espagne par les Omeyyades",
          date: { year: 711 },
          description:
            "Une armée arabe et berbère franchit le détroit de Gibraltar. En quelques années, presque toute la péninsule devient al-Andalus.",
        },
        {
          id: "founding-of-baghdad",
          name: "Fondation de Bagdad",
          date: { year: 762 },
          description:
            "Le calife abbasside al-Mansur bâtit une ville ronde au bord du Tigre. Bagdad devient l’une des plus grandes villes et capitales du savoir du monde.",
        },
        {
          id: "great-schism",
          name: "Schisme entre Rome et Constantinople",
          date: { year: 1054 },
          description:
            "Le pape et le patriarche de Constantinople s’excommunient. Les chrétiens se séparent en catholiques à l’ouest et orthodoxes à l’est.",
        },
        {
          id: "saladin-takes-jerusalem",
          name: "Saladin reprend Jérusalem",
          date: { year: 1187 },
          description:
            "Le sultan Saladin écrase les croisés à Hattin puis reprend Jérusalem. Il laisse la plupart des habitants chrétiens partir contre rançon.",
        },
        {
          id: "crusaders-sack-constantinople",
          name: "Prise de Constantinople par les croisés",
          date: { year: 1204 },
          description:
            "Détournés de leur route vers la Terre sainte, les croisés pillent Constantinople, la plus riche ville chrétienne, et s’y partagent l’Empire.",
        },
        {
          id: "fall-of-constantinople",
          name: "Prise de Constantinople par les Ottomans",
          date: { year: 1453 },
          description:
            "Le sultan Mehmed II prend Constantinople : l’Empire byzantin disparaît. La ville devient la capitale ottomane, l’actuelle Istanbul.",
        },
      ],
    },
    {
      id: "feudalism-and-crusades",
      title: "Seigneurs, Église et croisades",
      prerequisites: ["franks-and-carolingians"],
      events: [
        {
          id: "battle-of-hastings",
          name: "Bataille d’Hastings",
          date: { year: 1066 },
          description:
            "Guillaume, duc de Normandie, bat le roi Harold et conquiert l’Angleterre. La tapisserie de Bayeux raconte cette conquête normande.",
        },
        {
          id: "call-for-the-first-crusade",
          name: "Appel à la première croisade à Clermont",
          date: { year: 1095 },
          description:
            "Le pape Urbain II appelle les chrétiens à partir délivrer Jérusalem. C’est le début des croisades, des expéditions armées vers la Terre sainte.",
        },
        {
          id: "crusaders-take-jerusalem",
          name: "Prise de Jérusalem par les croisés",
          date: { year: 1099 },
          description:
            "Après trois ans de route, les croisés prennent Jérusalem et massacrent ses habitants. Ils y fondent un royaume chrétien.",
        },
        {
          id: "notre-dame-de-paris",
          name: "Début de la construction de Notre-Dame de Paris",
          date: { year: 1163 },
          description:
            "L’évêque Maurice de Sully lance sur l’île de la Cité une cathédrale gothique. Il faudra près de deux siècles pour l’achever.",
        },
        {
          id: "battle-of-bouvines",
          name: "Bataille de Bouvines",
          date: { year: 1214 },
          description:
            "Près de Lille, Philippe Auguste bat l’empereur germanique et ses alliés. Le roi de France sort renforcé face à ses grands vassaux.",
        },
        {
          id: "magna-carta",
          name: "Grande Charte (Magna Carta) en Angleterre",
          date: { year: 1215 },
          description:
            "Les barons anglais imposent au roi Jean sans Terre une charte qui limite son pouvoir. Elle inspirera plus tard les droits des citoyens face à l’État.",
        },
        {
          id: "death-of-saint-louis",
          name: "Mort de Saint Louis devant Tunis",
          date: { year: 1270 },
          description:
            "Le roi Louis IX meurt de maladie pendant la huitième croisade, la dernière. Il est fait saint peu après.",
        },
        {
          id: "arrest-of-the-templars",
          name: "Arrestation des Templiers",
          date: { year: 1307 },
          description:
            "Philippe le Bel fait arrêter le même jour tous les Templiers de France. Accusés d’hérésie, ils sont jugés et leur ordre est dissous.",
        },
      ],
    },
    {
      id: "late-middle-ages",
      title: "Fin du Moyen Âge",
      prerequisites: ["feudalism-and-crusades"],
      events: [
        {
          id: "start-of-the-hundred-years-war",
          name: "Début de la guerre de Cent Ans",
          date: { year: 1337 },
          description:
            "Le roi d’Angleterre Édouard III revendique la couronne de France. Commence entre les deux royaumes une guerre qui durera en fait plus de cent ans.",
        },
        {
          id: "battle-of-crecy",
          name: "Bataille de Crécy",
          date: { year: 1346 },
          description:
            "Les archers anglais d’Édouard III écrasent la chevalerie française. L’arc long l’emporte sur les chevaliers en armure.",
        },
        {
          id: "black-death-reaches-europe",
          name: "Arrivée de la peste noire en Europe",
          date: { year: 1347 },
          description:
            "Venue d’Asie par les navires marchands, la peste noire tue en quelques années entre un tiers et la moitié des Européens.",
        },
        {
          id: "jacquerie",
          name: "Grande Jacquerie",
          date: { year: 1358 },
          description:
            "Écrasés d’impôts et pillés par les soldats, les paysans d’Île-de-France se soulèvent contre les nobles. La révolte est noyée dans le sang.",
        },
        {
          id: "western-schism",
          name: "Grand Schisme d’Occident",
          date: { year: 1378 },
          description:
            "Deux papes, l’un à Rome et l’autre à Avignon, se disputent l’Église. Il y en aura même trois avant que la division ne prenne fin.",
        },
        {
          id: "battle-of-agincourt",
          name: "Bataille d’Azincourt",
          date: { year: 1415 },
          description:
            "Henri V d’Angleterre bat une armée française bien plus nombreuse, enlisée dans la boue. Une grande partie de la noblesse française y périt.",
        },
        {
          id: "siege-of-orleans-lifted",
          name: "Jeanne d’Arc délivre Orléans",
          date: { year: 1429 },
          description:
            "Jeanne d’Arc, jeune paysanne lorraine, libère Orléans assiégée par les Anglais. Elle mène ensuite Charles VII se faire sacrer roi à Reims.",
        },
        {
          id: "death-of-joan-of-arc",
          name: "Jeanne d’Arc brûlée à Rouen",
          date: { year: 1431 },
          description:
            "Capturée par les Bourguignons et livrée aux Anglais, Jeanne d’Arc est jugée pour hérésie et brûlée vive. Elle sera réhabilitée, puis faite sainte.",
        },
      ],
    },
  ],
};
