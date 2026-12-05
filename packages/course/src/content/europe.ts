import type { Lesson } from "../index.ts";
import { capital, country } from "./country.ts";

/**
 * Europe's Lessons, in Course order: the countries of the UN geoscheme's
 * Europe (M49), so Cyprus, Turkey and the Caucasus are left to Asia.
 * Names and capitals follow the French official short forms. Each country
 * describes its flag, capital and location. Drafted for human review.
 */
export const europe: ReadonlyArray<Lesson> = [
  {
    id: "western-europe",
    title: "Europe de l’Ouest",
    countries: [
      country("FR", "France", [capital("Paris")], {
        descriptions: {
          flag: "Le bleu et le rouge de la capitale encadrent le blanc de la royauté. Né de la Révolution de 1789, ce tricolore a inspiré bien d’autres drapeaux.",
          capital:
            "Surnommée la « Ville Lumière », elle est traversée par la Seine. La tour Eiffel, bâtie pour l’Exposition universelle de 1889, ne devait y rester que vingt ans.",
          location:
            "À l’ouest de l’Europe, cet hexagone s’ouvre sur la Manche, l’Atlantique et la Méditerranée. Les Pyrénées le séparent de l’Espagne, les Alpes de l’Italie.",
        },
      }),
      country("DE", "Allemagne", [capital("Berlin")], {
        descriptions: {
          flag: "Noir, rouge et or : les couleurs des volontaires qui combattaient Napoléon, reprises par les révolutionnaires de 1848, puis par les républiques de 1919 et de 1949.",
          capital:
            "Un mur l’a coupée en deux de 1961 à 1989. Sa chute, le 9 novembre 1989, a ouvert la voie à la réunification du pays l’année suivante.",
          location:
            "Au cœur de l’Europe, ce pays touche neuf voisins, dont la France, la Pologne et l’Autriche. Il s’étend des Alpes jusqu’à la mer du Nord et à la Baltique.",
        },
      }),
      country("BE", "Belgique", [capital("Bruxelles", "Brussel")], {
        descriptions: {
          flag: "Noir, jaune et rouge : les couleurs du lion du duché de Brabant, d’or sur fond noir, griffes rouges. Ses bandes verticales imitent le tricolore français.",
          capital:
            "Siège de la Commission européenne et de l’OTAN, elle est célèbre pour sa Grand-Place et son Manneken-Pis, petite statue de bronze qui fait pipi depuis 1619.",
          location:
            "Petit pays entre la France, les Pays-Bas, l’Allemagne et le Luxembourg, il borde la mer du Nord. On y parle surtout néerlandais au nord et français au sud.",
        },
      }),
      country("CH", "Suisse", [capital("Berne", "Bern")], {
        descriptions: {
          flag: "Une croix blanche sur fond rouge, tirée des armoiries du canton de Schwytz. Avec celui du Vatican, c’est l’un des deux seuls drapeaux nationaux carrés.",
          capital:
            "Ses habitants l’appellent la « ville fédérale » : la Constitution ne nomme aucune capitale. L’ours, son emblème, vit encore dans un parc au bord de l’Aar.",
          location:
            "Pays alpin sans accès à la mer, entouré de la France, de l’Allemagne, de l’Autriche, du Liechtenstein et de l’Italie. Le Rhône et le Rhin y prennent leur source.",
        },
      }),
      country("NL", "Pays-Bas", [capital("Amsterdam")], {
        descriptions: {
          flag: "Rouge, blanc, bleu : à l’origine orange, blanc, bleu, aux couleurs de Guillaume d’Orange, chef de la révolte contre l’Espagne au XVIe siècle.",
          capital:
            "Bâtie sur des millions de pieux de bois, elle est sillonnée de canaux en demi-cercles. Le gouvernement et le roi siègent pourtant à La Haye.",
          location:
            "Au bord de la mer du Nord, entre la Belgique et l’Allemagne. Plus d’un quart du pays se trouve sous le niveau de la mer, protégé par des digues.",
        },
        alternativeNames: ["Hollande"],
      }),
      country("AT", "Autriche", [capital("Vienne", "Wien")], {
        descriptions: {
          flag: "Rouge, blanc, rouge : selon la légende, la tunique du duc Léopold V, couverte de sang après une bataille de croisade, ne resta blanche que sous sa ceinture.",
          capital:
            "Ancienne capitale des Habsbourg au bord du Danube, c’est la ville de la valse, de Mozart, de Freud et de ses célèbres cafés.",
          location:
            "Pays alpin sans accès à la mer, au cœur de l’Europe. Il touche huit voisins, de l’Allemagne au nord à l’Italie au sud, et le Danube le traverse.",
        },
      }),
      country("LU", "Luxembourg", [capital("Luxembourg")], {
        descriptions: {
          flag: "Rouge, blanc, bleu clair : les couleurs du lion des armoiries ducales. Il ressemble au drapeau des Pays-Bas, mais son bleu est plus clair et il est plus allongé.",
          capital:
            "Perchée sur des falaises, sa vieille ville était une forteresse si imposante qu’on la surnommait la « Gibraltar du Nord ». Elle accueille la Cour de justice de l’UE.",
          location:
            "Petit pays sans accès à la mer, serré entre la Belgique, la France et l’Allemagne. C’est l’un des six pays fondateurs de la construction européenne.",
        },
      }),
      country("MC", "Monaco", [capital("Monaco")], {
        descriptions: {
          flag: "Rouge et blanc, les couleurs de la famille Grimaldi, qui règne depuis 1297. Il est presque identique au drapeau de l’Indonésie, à ses proportions près.",
          capital:
            "Cette cité-État ne fait qu’un avec son pays. Son Rocher porte le palais du prince et, à ses pieds, un Grand Prix de Formule 1 se court en pleine ville.",
          location:
            "Deuxième plus petit pays du monde, il tient sur une bande de côte méditerranéenne entièrement entourée par la France, tout près de l’Italie.",
        },
      }),
      country("LI", "Liechtenstein", [capital("Vaduz")], {
        descriptions: {
          flag: "Bleu et rouge, avec une couronne d’or. La couronne fut ajoutée en 1937 : aux Jeux de 1936, on avait découvert que le drapeau d’Haïti était identique.",
          capital:
            "Petite ville de quelques milliers d’habitants au bord du Rhin, dominée par le château où vit encore la famille princière.",
          location:
            "Petite principauté alpine entre la Suisse et l’Autriche, le long du Rhin. C’est l’un des deux pays au monde entourés uniquement de pays sans accès à la mer.",
        },
      }),
    ],
  },
  {
    id: "southern-europe",
    title: "Europe du Sud",
    prerequisites: ["western-europe"],
    countries: [
      country("IT", "Italie", [capital("Rome", "Roma")], {
        descriptions: {
          flag: "Vert, blanc, rouge : un tricolore inspiré du drapeau français, apporté par les armées de Bonaparte en 1797. On y voit parfois les prés, la neige et le sang.",
          capital:
            "Surnommée la « Ville éternelle », elle aurait été fondée en 753 av. J.-C. par Romulus. Elle entoure le plus petit État du monde, le Vatican.",
          location:
            "Cette péninsule en forme de botte plonge dans la Méditerranée, avec la Sicile au bout du pied et la Sardaigne à l’ouest. Les Alpes la ferment au nord.",
        },
      }),
      country("ES", "Espagne", [capital("Madrid")], {
        descriptions: {
          flag: "Rouge et jaune, choisis en 1785 par le roi Charles III pour que ses navires soient bien visibles en mer. La bande jaune, deux fois plus large, porte les armoiries.",
          capital:
            "Plantée au centre du pays, à environ 650 mètres d’altitude, c’est l’une des capitales les plus hautes d’Europe. Son musée du Prado abrite Vélasquez et Goya.",
          location:
            "Ce pays occupe l’essentiel de la péninsule Ibérique, au sud-ouest de l’Europe, avec le Portugal à l’ouest. Les Pyrénées le séparent de la France.",
        },
      }),
      country("PT", "Portugal", [capital("Lisbonne", "Lisboa")], {
        descriptions: {
          flag: "Vert pour l’espoir, rouge pour le sang versé. La sphère armillaire, instrument des navigateurs, rappelle les Grandes Découvertes ; l’écu porte les armes du royaume.",
          capital:
            "Bâtie sur sept collines au bord du Tage, elle fut presque rasée par un séisme en 1755. Ses vieux tramways jaunes grimpent encore ses rues pentues.",
          location:
            "À l’extrême sud-ouest de l’Europe, ce pays longe l’Atlantique et n’a qu’un seul voisin, l’Espagne. Les archipels des Açores et de Madère lui appartiennent.",
        },
      }),
      country("GR", "Grèce", [capital("Athènes")], {
        descriptions: {
          flag: "Neuf bandes bleues et blanches, autant que de syllabes dans la devise « Eleftheria i thanatos », « la liberté ou la mort ». La croix rappelle la foi orthodoxe.",
          capital:
            "Berceau de la démocratie il y a 2 500 ans, elle est dominée par l’Acropole et le Parthénon. Elle a accueilli les premiers Jeux olympiques modernes en 1896.",
          location:
            "Au bout des Balkans, ce pays s’émiette en des milliers d’îles entre la mer Égée et la mer Ionienne. La Crète est la plus grande.",
        },
      }),
      country("MT", "Malte", [capital("La Valette", "Valletta")], {
        descriptions: {
          flag: "Blanc et rouge, avec en haut à gauche la croix de George, une médaille que le roi George VI a décernée à toute l’île pour son courage sous les bombes, en 1942.",
          capital:
            "Fondée par les chevaliers de l’ordre de Saint-Jean après le Grand Siège de 1565, cette ville fortifiée est l’une des plus petites capitales de l’Union européenne.",
          location:
            "Petit archipel au milieu de la Méditerranée, au sud de la Sicile. C’est le plus petit pays de l’Union européenne.",
        },
      }),
      country("AD", "Andorre", [capital("Andorre-la-Vieille", "Andorra la Vella")], {
        descriptions: {
          flag: "Bleu, jaune, rouge, avec un écu au centre : ses armes mêlent la mitre de l’évêque d’Urgell et les bandes des comtes de Foix, ses deux anciens seigneurs.",
          capital:
            "Plus haute capitale d’Europe, à plus de 1 000 mètres d’altitude, elle vit du commerce détaxé et des stations de ski voisines.",
          location:
            "Petite principauté perchée dans les Pyrénées, entre la France et l’Espagne. Ses deux chefs d’État sont le président français et l’évêque d’Urgell, en Catalogne.",
        },
      }),
      country("SM", "Saint-Marin", [capital("Saint-Marin", "San Marino")], {
        descriptions: {
          flag: "Blanc pour la neige et la paix, bleu pour le ciel. Au centre, ses armoiries montrent trois tours perchées sur trois sommets du mont Titano.",
          capital:
            "Ses trois tours couronnent les falaises du mont Titano. Selon la légende, la ville fut fondée en 301 par un tailleur de pierre chrétien venu de Dalmatie.",
          location:
            "Petit État perché sur une montagne, entièrement entouré par l’Italie, près de la côte adriatique. C’est l’une des plus anciennes républiques du monde.",
        },
        alternativeNames: ["San Marino"],
      }),
      country("VA", "Vatican", [capital("Cité du Vatican", "Vatican")], {
        descriptions: {
          flag: "Jaune et blanc, couleurs de la papauté, avec les clés croisées de saint Pierre, l’une d’or, l’autre d’argent, sous la tiare du pape. Il est carré.",
          capital:
            "Cité-État de moins d’un demi-kilomètre carré, elle a pour cœur la basilique Saint-Pierre. La chapelle Sixtine, peinte par Michel-Ange, y accueille l’élection des papes.",
          location:
            "Plus petit pays du monde, il est enclavé dans la ville de Rome, sur la rive droite du Tibre.",
        },
        alternativeNames: ["Saint-Siège", "Cité du Vatican"],
      }),
    ],
  },
  {
    id: "northern-europe",
    title: "Europe du Nord",
    prerequisites: ["western-europe"],
    countries: [
      country("GB", "Royaume-Uni", [capital("Londres", "London")], {
        descriptions: {
          flag: "L’« Union Jack » superpose trois croix : celle de saint Georges pour l’Angleterre, de saint André pour l’Écosse et de saint Patrick pour l’Irlande.",
          capital:
            "Traversée par la Tamise, elle fut le cœur du plus vaste empire de l’histoire. La cloche Big Ben y sonne les heures depuis 1859.",
          location:
            "Au nord-ouest de l’Europe, ce pays d’îles fait face à la France de l’autre côté de la Manche. Sa seule frontière terrestre le sépare de l’Irlande.",
        },
        alternativeNames: ["Grande-Bretagne", "UK"],
      }),
      country("IE", "Irlande", [capital("Dublin")], {
        descriptions: {
          flag: "Le vert des catholiques, l’orange des protestants, partisans de Guillaume d’Orange, et le blanc de la paix entre eux. Ne le confonds pas avec la Côte d’Ivoire, inversée.",
          capital:
            "Fondée par les Vikings au bord de la Liffey, c’est la ville de James Joyce et d’Oscar Wilde. On y brasse la Guinness depuis 1759.",
          location:
            "Ce pays occupe l’essentiel d’une île verte de l’Atlantique, à l’ouest de la Grande-Bretagne. Sa seule frontière le sépare du Royaume-Uni.",
        },
      }),
      country("DK", "Danemark", [capital("Copenhague", "København")], {
        descriptions: {
          flag: "Une croix blanche sur fond rouge, le plus vieux drapeau national encore utilisé. Selon la légende, il tomba du ciel en 1219. Les autres croix nordiques en descendent.",
          capital:
            "Son nom veut dire « port des marchands ». La Petite Sirène, tirée du conte d’Andersen, y contemple la mer depuis 1913.",
          location:
            "Au nord de l’Allemagne, ce pays occupe la péninsule du Jutland et des centaines d’îles entre la mer du Nord et la Baltique. Le Groenland lui est rattaché.",
        },
      }),
      country("SE", "Suède", [capital("Stockholm")], {
        descriptions: {
          flag: "Une croix nordique jaune sur fond bleu, aux couleurs des armoiries royales et de leurs trois couronnes d’or. Sa croix est empruntée au drapeau danois.",
          capital:
            "Bâtie sur quatorze îles, entre un lac et la Baltique, on la surnomme la « Venise du Nord ». Les prix Nobel, sauf celui de la paix, y sont remis chaque 10 décembre.",
          location:
            "Au cœur de la Scandinavie, ce pays s’étire entre la Norvège à l’ouest et la Finlande à l’est, face à la Baltique. Un pont le relie au Danemark.",
        },
      }),
      country("NO", "Norvège", [capital("Oslo")], {
        descriptions: {
          flag: "Une croix nordique bleue bordée de blanc sur fond rouge : on a ajouté le bleu au drapeau danois, pour rappeler les tricolores de la liberté, français et américain.",
          capital:
            "Au fond d’un long fjord, elle remet chaque année le prix Nobel de la paix. Son opéra de marbre blanc semble sortir de l’eau, et l’on peut marcher sur son toit.",
          location:
            "Ce pays tout en longueur longe la côte ouest de la Scandinavie, découpée de fjords, jusqu’au-delà du cercle polaire. Il touche la Suède, la Finlande et la Russie.",
        },
      }),
      country("FI", "Finlande", [capital("Helsinki")], {
        descriptions: {
          flag: "Une croix nordique bleue sur fond blanc : le bleu de ses milliers de lacs et le blanc de la neige de ses hivers.",
          capital:
            "Surnommée la « fille de la Baltique », elle fut fondée en 1550 par le roi de Suède. Une forteresse bâtie sur six îles garde l’entrée de son port.",
          location:
            "Pays aux milliers de lacs, il s’étend entre la Suède et la Russie, au bord de la Baltique. Au nord, la Laponie passe au-delà du cercle polaire.",
        },
      }),
      country("IS", "Islande", [capital("Reykjavik")], {
        descriptions: {
          flag: "Une croix nordique rouge bordée de blanc sur fond bleu : le rouge du feu des volcans, le blanc de la glace et le bleu de l’océan.",
          capital:
            "Capitale d’État la plus au nord du monde, elle se chauffe à l’eau chaude de la terre. Son nom veut dire « baie des fumées », à cause des vapeurs des sources chaudes.",
          location:
            "Île volcanique de l’Atlantique Nord, juste au sud du cercle polaire, entre le Groenland et la Norvège.",
        },
      }),
      country("EE", "Estonie", [capital("Tallinn")], {
        descriptions: {
          flag: "Bleu, noir et blanc : le ciel, la terre et les jours sombres de l’histoire, l’espoir. C’était d’abord, en 1884, le drapeau d’une association étudiante.",
          capital:
            "Sa vieille ville médiévale, entourée de remparts et de tours, est l’une des mieux conservées d’Europe. Le logiciel Skype y a été développé.",
          location:
            "Le plus au nord des trois pays baltes, face à la Finlande de l’autre côté du golfe. Il touche la Lettonie au sud et la Russie à l’est.",
        },
      }),
      country("LV", "Lettonie", [capital("Riga")], {
        descriptions: {
          flag: "Rouge carmin, barré d’une fine bande blanche. Selon la légende, un chef blessé fut enveloppé dans un drap blanc ; seule la bande sous son corps resta blanche.",
          capital:
            "Plus grande ville des pays baltes, elle compte parmi les plus belles façades Art nouveau d’Europe. Son marché central occupe d’anciens hangars à zeppelins.",
          location:
            "Au milieu des trois pays baltes, entre l’Estonie au nord et la Lituanie au sud. Il borde la Baltique et touche aussi la Russie et la Biélorussie.",
        },
      }),
      country("LT", "Lituanie", [capital("Vilnius")], {
        descriptions: {
          flag: "Jaune, vert et rouge : le soleil et les blés, les forêts et la nature, le sang versé pour la patrie.",
          capital:
            "Sa vieille ville baroque est l’une des plus grandes d’Europe de l’Est. Dans le quartier d’Užupis, des artistes ont proclamé leur propre république, un 1er avril.",
          location:
            "Le plus au sud des trois pays baltes, sous la Lettonie. Il touche aussi la Biélorussie, la Pologne et l’enclave russe de Kaliningrad.",
        },
      }),
    ],
  },
  {
    id: "eastern-europe",
    title: "Europe de l’Est",
    prerequisites: ["northern-europe"],
    countries: [
      country("PL", "Pologne", [capital("Varsovie", "Warszawa")], {
        descriptions: {
          flag: "Blanc et rouge, les couleurs de ses armoiries : un aigle blanc sur fond rouge. Ne le confonds pas avec ceux de Monaco et de l’Indonésie, rouges en haut.",
          capital:
            "Rasée à 85 % pendant la Seconde Guerre mondiale, sa vieille ville a été reconstruite à l’identique. Chopin y a grandi, et son cœur repose dans une église.",
          location:
            "Ce pays de plaines d’Europe centrale s’étend entre l’Allemagne à l’ouest, la Biélorussie et l’Ukraine à l’est. Il borde la Baltique au nord.",
        },
      }),
      country("CZ", "Tchéquie", [capital("Prague", "Praha")], {
        descriptions: {
          flag: "Blanc et rouge, couleurs de la Bohême, avec un triangle bleu pour la Moravie. Ce triangle le distingue du drapeau polonais.",
          capital:
            "Surnommée la « ville aux cent clochers », elle est traversée par la Vltava. Son horloge astronomique de 1410 marque encore les heures.",
          location:
            "Pays sans accès à la mer au centre de l’Europe, entre l’Allemagne, la Pologne, la Slovaquie et l’Autriche. Il réunit la Bohême et la Moravie.",
        },
        alternativeNames: ["République tchèque"],
      }),
      country("HU", "Hongrie", [capital("Budapest")], {
        descriptions: {
          flag: "Rouge, blanc, vert : la force, la fidélité et l’espoir, tirés des anciennes armoiries du royaume. On dirait le drapeau italien couché.",
          capital:
            "Le Danube la coupe en deux : à l’ouest les collines et le château, à l’est la plaine et le Parlement. Ses bains thermaux sont célèbres.",
          location:
            "Pays de plaines sans accès à la mer, au cœur du bassin du Danube. Il touche sept voisins, dont l’Autriche, la Slovaquie et la Roumanie.",
        },
      }),
      country("SK", "Slovaquie", [capital("Bratislava")], {
        descriptions: {
          flag: "Blanc, bleu, rouge, les couleurs panslaves, comme la Russie et la Slovénie. Son écu le distingue : une double croix blanche sur trois collines bleues.",
          capital:
            "Seule capitale à toucher deux autres pays, l’Autriche et la Hongrie. Les rois de Hongrie y ont été couronnés pendant près de trois siècles.",
          location:
            "Pays montagneux sans accès à la mer, au nord de la Hongrie. Les Carpates le couvrent, et il formait autrefois un seul État avec la Tchéquie.",
        },
      }),
      country("RU", "Russie", [capital("Moscou", "Moskva")], {
        descriptions: {
          flag: "Blanc, bleu, rouge : selon la tradition, Pierre le Grand s’inspira du drapeau néerlandais. Ces couleurs sont devenues celles des peuples slaves, dites panslaves.",
          capital:
            "Au centre de ses boulevards en anneaux se dressent le Kremlin et la place Rouge. Son métro, aux stations décorées comme des palais, est célèbre.",
          location:
            "Plus grand pays du monde, il s’étend de la Baltique au Pacifique, à cheval sur l’Europe et l’Asie. L’Oural marque la limite entre les deux.",
        },
        alternativeNames: ["Fédération de Russie"],
      }),
      country("UA", "Ukraine", [capital("Kyiv", "Kiev")], {
        descriptions: {
          flag: "Bleu et jaune : le ciel au-dessus des champs de blé. Ses couleurs viennent d’anciennes armoiries, un lion d’or sur fond bleu.",
          capital:
            "Au bord du Dniepr, elle fut au IXe siècle le cœur du premier grand État des Slaves de l’Est. Ses églises sont coiffées de coupoles dorées.",
          location:
            "Plus grand pays entièrement en Europe, il borde la mer Noire au sud. Il touche la Russie à l’est et la Pologne à l’ouest.",
        },
      }),
      country("RO", "Roumanie", [capital("Bucarest", "București")], {
        descriptions: {
          flag: "Bleu, jaune, rouge, presque identique au drapeau du Tchad. Ces couleurs réunissent celles des anciennes principautés de Moldavie et de Valachie.",
          capital:
            "Surnommée le « petit Paris », elle a son propre arc de triomphe. Le palais du Parlement, bâti sous Ceaușescu, est l’un des plus grands bâtiments du monde.",
          location:
            "Au nord des Balkans, ce pays borde la mer Noire, où le Danube se jette dans un grand delta. Les Carpates dessinent un arc en son centre.",
        },
      }),
      country("BG", "Bulgarie", [capital("Sofia")], {
        descriptions: {
          flag: "Blanc, vert, rouge : la paix, la terre fertile et le courage. Il s’inspire du drapeau russe, dont le vert remplace le bleu.",
          capital:
            "Au pied du mont Vitocha, c’est l’une des plus anciennes villes d’Europe. Sa cathédrale aux coupoles dorées porte le nom d’Alexandre Nevski.",
          location:
            "Dans l’est des Balkans, ce pays borde la mer Noire. Le Danube le sépare de la Roumanie au nord, et il touche la Grèce et la Turquie au sud.",
        },
      }),
      country("BY", "Biélorussie", [capital("Minsk")], {
        descriptions: {
          flag: "Rouge et vert, avec à gauche un motif de broderie traditionnelle blanc et rouge. Il reprend le drapeau de l’époque soviétique, sans la faucille et le marteau.",
          capital:
            "Rasée pendant la Seconde Guerre mondiale, elle a été reconstruite en ville soviétique modèle, aux larges avenues bordées de bâtiments monumentaux.",
          location:
            "Pays de plaines et de marais sans accès à la mer, entre la Pologne et la Russie. Il touche aussi l’Ukraine, la Lituanie et la Lettonie.",
        },
        alternativeNames: ["Bélarus"],
      }),
      country("MD", "Moldavie", [capital("Chisinau", "Chișinău")], {
        descriptions: {
          flag: "Bleu, jaune, rouge, comme son voisin roumain, avec qui il partage langue et histoire, mais avec au centre un aigle dont l’écu montre une tête d’aurochs.",
          capital:
            "Ville verte aux nombreux parcs. Tout près, la cave de Mileștii Mici aligne plus de 200 km de galeries et l’une des plus grandes collections de vin du monde.",
          location:
            "Petit pays sans accès à la mer, serré entre la Roumanie à l’ouest et l’Ukraine. Le Dniestr le traverse.",
        },
        alternativeNames: ["Moldova"],
      }),
    ],
  },
  {
    id: "balkans",
    title: "Balkans",
    prerequisites: ["southern-europe"],
    countries: [
      country("HR", "Croatie", [capital("Zagreb")], {
        descriptions: {
          flag: "Rouge, blanc, bleu, les couleurs panslaves, avec au centre un damier rouge et blanc : l’emblème du pays, qu’on retrouve sur le maillot de son équipe de foot.",
          capital:
            "Entre une ville haute médiévale et une ville basse de style autrichien, elle abrite un étonnant musée des Relations rompues, rempli d’objets d’anciens couples.",
          location:
            "Ce pays en forme de croissant longe l’Adriatique, avec plus de mille îles. Il entoure presque la Bosnie-Herzégovine.",
        },
      }),
      country("SI", "Slovénie", [capital("Ljubljana")], {
        descriptions: {
          flag: "Blanc, bleu, rouge, les couleurs panslaves. Son écu montre le mont Triglav, son plus haut sommet, sous trois étoiles d’or.",
          capital:
            "Son emblème est un dragon, qui veille sur le pont des Dragons. Traversée par une rivière paisible, elle est dominée par un château sur sa colline.",
          location:
            "Petit pays entre les Alpes et l’Adriatique, avec à peine 50 km de côte. Il touche l’Italie, l’Autriche, la Hongrie et la Croatie.",
        },
      }),
      country("RS", "Serbie", [capital("Belgrade", "Beograd")], {
        descriptions: {
          flag: "Rouge, bleu, blanc : les couleurs panslaves dans l’ordre inverse du drapeau russe. Ses armoiries montrent un aigle blanc à deux têtes.",
          capital:
            "Au confluent de la Save et du Danube, elle est gardée par la forteresse de Kalemegdan, détruite et rebâtie des dizaines de fois au fil des siècles.",
          location:
            "Pays sans accès à la mer au cœur des Balkans, traversé par le Danube. Il touche notamment la Hongrie au nord et la Bulgarie à l’est.",
        },
      }),
      country("BA", "Bosnie-Herzégovine", [capital("Sarajevo")], {
        descriptions: {
          flag: "Un triangle jaune sur fond bleu, bordé d’une ligne d’étoiles. Le triangle évoque la forme du pays et ses trois peuples ; le bleu et les étoiles, l’Europe.",
          capital:
            "Mosquées, églises et synagogues s’y côtoient. L’assassinat de l’archiduc François-Ferdinand, en 1914, y a déclenché la Première Guerre mondiale.",
          location:
            "Pays des Balkans entouré par la Croatie, la Serbie et le Monténégro. Il ne touche la mer que par une vingtaine de kilomètres de côte.",
        },
        alternativeNames: ["Bosnie"],
      }),
      country("ME", "Monténégro", [capital("Podgorica")], {
        descriptions: {
          flag: "Rouge bordé d’or, avec l’aigle doré à deux têtes de l’ancienne famille royale. Le lion sur sa poitrine rappelle le pouvoir des princes-évêques.",
          capital:
            "Rebaptisée Titograd au temps de la Yougoslavie, elle a été reconstruite après la Seconde Guerre mondiale, au confluent de deux rivières.",
          location:
            "Petit pays des Balkans au bord de l’Adriatique, entre la Croatie et l’Albanie. Ses montagnes plongent dans la mer aux bouches de Kotor.",
        },
      }),
      country("MK", "Macédoine du Nord", [capital("Skopje")], {
        descriptions: {
          flag: "Un soleil jaune sur fond rouge, dont les huit rayons s’élargissent jusqu’aux bords. Il remplace en 1995 un soleil antique dont la Grèce contestait l’usage.",
          capital:
            "Mère Teresa y est née en 1910. Sa vieille ville ottomane fait face aux statues géantes érigées dans les années 2010.",
          location:
            "Pays des Balkans sans accès à la mer, au nord de la Grèce. Il partage les lacs d’Ohrid et de Prespa avec l’Albanie.",
        },
        alternativeNames: ["Macédoine"],
      }),
      country("AL", "Albanie", [capital("Tirana", "Tirane")], {
        descriptions: {
          flag: "Un aigle noir à deux têtes sur fond rouge, l’emblème de Skanderbeg, le héros qui résista aux Ottomans au XVe siècle. Ses habitants l’appellent le « pays des aigles ».",
          capital:
            "Ses immeubles gris de l’époque communiste ont été repeints de couleurs vives. Sa grande place centrale porte le nom du héros national Skanderbeg.",
          location:
            "Au bord de l’Adriatique et de la mer Ionienne, ce pays fait face au talon de la botte italienne. Il touche la Grèce, la Macédoine du Nord, le Monténégro et le Kosovo.",
        },
      }),
    ],
  },
];
