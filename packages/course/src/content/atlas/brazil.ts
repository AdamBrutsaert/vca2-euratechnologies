import { americasTag, geographyTag, mapsTag } from "../../look.ts";
import { type AtlasCourse, type Noun, type Seat } from "../../atlas.ts";
import { nouns, place, seat } from "./place.ts";

const division =
  (noun: Noun) =>
  (
    code: string,
    name: string,
    capital: string | Seat,
    descriptions: { readonly location: string; readonly capital: string },
    alternativeNames: ReadonlyArray<string> = [],
  ) =>
    place(`BR-${code}`, name, noun, { capital, descriptions, alternativeNames });

const state = division(nouns.state);

/**
 * The Brésil Course: its 26 states and the federal district, the south and
 * centre first, then the north and north-east. Drafted for human review.
 */
export const brazil: AtlasCourse = {
  id: "brazil",
  title: "Brésil",
  look: { icon: "map", tags: [geographyTag, mapsTag, americasTag] },
  map: "br",
  factKinds: ["location", "capital"],
  capitalNoun: nouns.capital,
  placesNoun: nouns.state,
  lessons: [
    {
      id: "brazil-south-and-centre",
      title: "Centre-Ouest, Sud-Est et Sud",
      places: [
        state("SP", "São Paulo", seat("São Paulo", "Sao Paulo"), {
          location:
            "Au sud-est, sur l’Atlantique. C’est l’État le plus peuplé et le plus riche du Brésil.",
          capital:
            "São Paulo est la plus grande ville d’Amérique du Sud, une forêt de gratte-ciel de plus de 12 millions d’habitants.",
        }),
        state("RJ", "Rio de Janeiro", "Rio de Janeiro", {
          location:
            "Un petit État du sud-est, sur l’Atlantique, entre São Paulo et l’Espírito Santo.",
          capital:
            "Rio, avec son Christ rédempteur, son Pain de Sucre et son carnaval, a été la capitale du Brésil jusqu’en 1960.",
        }),
        division(nouns.federalDistrict)(
          "DF",
          "District fédéral",
          seat("Brasília", "Brasilia"),
          {
            location:
              "Un petit carré au centre du pays, découpé dans l’État de Goiás pour y bâtir la capitale fédérale.",
            capital:
              "Brasília, sortie de terre en quatre ans, a été inaugurée en 1960. Vue du ciel, elle a la forme d’un avion.",
          },
          ["Distrito Federal"],
        ),
        state("MG", "Minas Gerais", "Belo Horizonte", {
          location:
            "Au sud-est, sans accès à la mer. Son nom veut dire « mines générales » : on y a trouvé de l’or et des diamants.",
          capital:
            "Belo Horizonte, « bel horizon », est l’une des premières villes du Brésil bâties sur un plan, à la fin du XIXe siècle.",
        }),
        state("RS", "Rio Grande do Sul", "Porto Alegre", {
          location:
            "Tout au sud, le long de l’Uruguay et de l’Argentine. C’est le pays des gauchos et du churrasco, la viande grillée.",
          capital:
            "Porto Alegre, au bord d’un grand lac d’eau douce, a accueilli le premier Forum social mondial en 2001.",
        }),
        state(
          "PR",
          "Paraná",
          "Curitiba",
          {
            location:
              "Au sud, le long du Paraguay et de l’Argentine. Les chutes d’Iguaçu, parmi les plus grandes du monde, y sont.",
            capital:
              "Curitiba est réputée pour ses bus rapides et ses parcs, qui en font une ville modèle en Amérique latine.",
          },
          ["Parana"],
        ),
        state("SC", "Santa Catarina", seat("Florianópolis", "Florianopolis"), {
          location:
            "Au sud, sur l’Atlantique, entre le Paraná et le Rio Grande do Sul. Beaucoup de ses habitants descendent d’Allemands.",
          capital:
            "Florianópolis est en grande partie sur une île, couverte de plages. On la surnomme « Floripa ».",
        }),
        state(
          "ES",
          "Espírito Santo",
          seat("Vitória", "Vitoria"),
          {
            location:
              "Une petite bande de côte au sud-est, au nord de Rio de Janeiro. C’est un grand producteur de café.",
            capital: "Vitória est bâtie sur une île, reliée au continent par des ponts.",
          },
          ["Espirito Santo"],
        ),
        state(
          "GO",
          "Goiás",
          seat("Goiânia", "Goiania"),
          {
            location: "Au centre du pays, sur les hauts plateaux, autour du District fédéral.",
            capital:
              "Goiânia a été construite dans les années 1930 pour remplacer l’ancienne capitale, Goiás Velho, ville de l’or.",
          },
          ["Goias"],
        ),
        state("MT", "Mato Grosso", seat("Cuiabá", "Cuiaba"), {
          location:
            "Au centre-ouest, le long de la Bolivie. Son nom veut dire « grande brousse » ; il est couvert de champs de soja.",
          capital:
            "Cuiabá est au centre exact de l’Amérique du Sud, à égale distance de l’Atlantique et du Pacifique.",
        }),
        state("MS", "Mato Grosso do Sul", "Campo Grande", {
          location:
            "Au centre-ouest, le long du Paraguay et de la Bolivie. Le Pantanal, la plus grande zone humide du monde, s’y étend.",
          capital:
            "Campo Grande est une ville de l’élevage, où l’on boit le tereré, un maté glacé venu du Paraguay.",
        }),
      ],
    },
    {
      id: "brazil-north-and-northeast",
      title: "Nord et Nordeste",
      places: [
        state(
          "AM",
          "Amazonas",
          "Manaus",
          {
            location:
              "Le plus grand État, au nord-ouest, couvert par la forêt amazonienne et traversé par l’Amazone.",
            capital:
              "Manaus, en pleine forêt, a un opéra construit avec l’argent du caoutchouc. Là, le rio Negro et l’Amazone coulent côte à côte sans se mêler.",
          },
          ["Amazonie"],
        ),
        state("BA", "Bahia", "Salvador", {
          location:
            "Au nord-est, sur l’Atlantique. C’est le cœur de la culture afro-brésilienne, avec la capoeira.",
          capital:
            "Salvador a été la première capitale du Brésil, de 1549 à 1763. Son vieux quartier, le Pelourinho, est tout en couleurs.",
        }),
        state(
          "PA",
          "Pará",
          seat("Belém", "Belem"),
          {
            location:
              "Au nord, là où l’Amazone se jette dans l’Atlantique, avec l’île de Marajó, grande comme la Suisse.",
            capital:
              "Belém, aux portes de l’Amazonie, a un grand marché au bord du fleuve, le Ver-o-Peso. Elle a accueilli la COP30 en 2025.",
          },
          ["Para"],
        ),
        state(
          "PE",
          "Pernambouc",
          "Recife",
          {
            location:
              "Au nord-est, sur l’Atlantique, avec l’archipel de Fernando de Noronha au large.",
            capital:
              "Recife, coupée de rivières et de ponts, est surnommée la « Venise brésilienne ». Son nom vient des récifs devant sa côte.",
          },
          ["Pernambuco"],
        ),
        state(
          "CE",
          "Ceará",
          "Fortaleza",
          {
            location: "Au nord-est, sur l’Atlantique, avec des dunes et des plages de sable blanc.",
            capital:
              "Fortaleza, la « forteresse », est née autour d’un fort néerlandais du XVIIe siècle.",
          },
          ["Ceara"],
        ),
        state(
          "MA",
          "Maranhão",
          seat("São Luís", "Sao Luis"),
          {
            location:
              "Au nord, entre l’Amazonie et le Nordeste. Ses Lençóis, des dunes blanches parsemées de lagunes, sont uniques.",
            capital:
              "São Luís est la seule capitale d’État du Brésil fondée par des Français, en 1612.",
          },
          ["Maranhao"],
        ),
        state("RN", "Rio Grande do Norte", "Natal", {
          location:
            "À la pointe nord-est du Brésil, le point du continent le plus proche de l’Afrique.",
          capital:
            "Natal, « Noël », a été fondée un 25 décembre, en 1599. L’Aéropostale de Saint-Exupéry y faisait escale.",
        }),
        state(
          "PB",
          "Paraíba",
          seat("João Pessoa", "Joao Pessoa"),
          {
            location:
              "Au nord-est, sur l’Atlantique. Sa pointe do Seixas est le point le plus à l’est du continent américain.",
            capital:
              "João Pessoa est appelée « la ville où le soleil se lève en premier », sur tout le continent américain.",
          },
          ["Paraiba"],
        ),
        state("AL", "Alagoas", seat("Maceió", "Maceio"), {
          location:
            "Un petit État du nord-est, sur l’Atlantique, couvert de lagunes et de champs de canne à sucre.",
          capital:
            "Maceió est connue pour ses plages et ses piscines naturelles, que la marée basse découvre entre les récifs.",
        }),
        state("SE", "Sergipe", "Aracaju", {
          location:
            "Le plus petit État du Brésil, au nord-est, sur l’Atlantique, au sud du fleuve São Francisco.",
          capital:
            "Aracaju, construite en 1855 sur un plan en damier, a été l’une des premières villes planifiées du pays.",
        }),
        state(
          "PI",
          "Piauí",
          "Teresina",
          {
            location:
              "Au nord-est, avec une toute petite côte. Le parc de la Serra da Capivara y garde des peintures rupestres très anciennes.",
            capital:
              "Teresina, la seule capitale du Nordeste loin de la mer, porte le nom de l’impératrice Teresa Cristina.",
          },
          ["Piaui"],
        ),
        state("TO", "Tocantins", "Palmas", {
          location:
            "Au centre-nord, entre l’Amazonie et les plateaux. C’est le plus jeune État, créé en 1988.",
          capital: "Palmas, fondée en 1990, est la plus jeune capitale d’État du Brésil.",
        }),
        state(
          "RO",
          "Rondônia",
          "Porto Velho",
          {
            location:
              "À l’ouest, le long de la Bolivie, dans le sud de l’Amazonie. Il porte le nom de l’explorateur Cândido Rondon.",
            capital:
              "Porto Velho, au bord du rio Madeira, est née d’une voie ferrée construite en pleine jungle au début du XXe siècle.",
          },
          ["Rondonia"],
        ),
        state("AC", "Acre", "Rio Branco", {
          location:
            "Tout à l’ouest, en pleine Amazonie, le long du Pérou et de la Bolivie, à qui le Brésil l’a racheté en 1903.",
          capital:
            "Rio Branco porte le nom du baron de Rio Branco, le diplomate qui a fait entrer l’Acre dans le Brésil.",
        }),
        state("RR", "Roraima", "Boa Vista", {
          location:
            "Tout au nord, le long du Venezuela et du Guyana. Le mont Roraima, un plateau aux parois verticales, y culmine.",
          capital: "Boa Vista est la seule capitale d’État entièrement au nord de l’équateur.",
        }),
        state(
          "AP",
          "Amapá",
          seat("Macapá", "Macapa"),
          {
            location:
              "Au nord, le long de la Guyane française, à l’embouchure de l’Amazone. Le Brésil y touche la France.",
            capital:
              "Macapá est traversée par l’équateur : un monument, le Marco Zero, marque la ligne.",
          },
          ["Amapa"],
        ),
      ],
    },
  ],
};
