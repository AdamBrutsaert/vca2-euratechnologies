import type { Html } from "@effect/ui/html";
import type { LessonProgress } from "@vca2/contracts";
import { maps } from "@vca2/course/map";
import { knowledgeMapOf, type PlaceShade, placeShades } from "./knowledgeMap.ts";

const shadeLabels: Record<PlaceShade, string> = {
  unseen: "À découvrir ou verrouillé",
  started: "En cours",
  "mastered-1": "1 fait maîtrisé",
  "mastered-2": "2 faits maîtrisés",
  gold: "Tous les faits maîtrisés",
};

/**
 * The Knowledge map: the Course's whole map, each Place coloured by how many
 * of its Facts are Mastered. The legend, with how many Places have each
 * colour, says in text what the map shows, so the map itself is hidden from
 * screen readers.
 */
export const KnowledgeMapView = <M>(h: Html.H<M>, lessons: ReadonlyArray<LessonProgress>) => {
  const knowledge = knowledgeMapOf(lessons);
  const map = maps[knowledge.map];
  // Pays du monde counts countries; the other Courses, places of any kind.
  const noun = knowledge.map === "world" ? "pays" : "lieux";
  const countOf = (shade: PlaceShade) =>
    knowledge.places.filter((place) => place.shade === shade).length;
  // Borders about 1px wide on a map about 600px wide.
  const border = String(Math.round((map.width / 600) * 10) / 10);
  const place = ({ code, shade }: (typeof knowledge.places)[number]) => {
    const kind = map.places[code]?.kind;
    return h.use
      .key(code)
      .class("knowledge-map-country")
      .attrs({
        href: `${map.url}#${code}`,
        "data-shade": shade,
        "data-kind": kind,
        // A river is a line, drawn about 3px wide.
        "stroke-width": kind === "river" ? String(Math.round((map.width / 600) * 30) / 10) : border,
      });
  };
  const seas = knowledge.places.filter(({ code }) => map.places[code]?.kind === "sea");
  const rest = knowledge.places.filter(({ code }) => map.places[code]?.kind !== "sea");
  return h.div.class("knowledge-map").children(
    h.p
      .class("knowledge-map-count")
      .children(
        h.strong.children(`${knowledge.mastered} / ${knowledge.total}`),
        ` ${noun} maîtrisés`,
      ),
    h.svg
      .class("knowledge-map-world")
      .attrs({ viewBox: `0 0 ${map.width} ${map.height}`, "aria-hidden": "true" })
      .children(
        ...seas.map(place),
        h.use.class("map-land").attrs({ href: `${map.url}#land`, "stroke-width": border }),
        h.use.class("map-frame").attrs({ href: `${map.url}#frames`, "stroke-width": border }),
        ...rest.map(place),
      ),
    h.ul
      .class("knowledge-map-legend")
      .attr("aria-label", "Légende de la carte")
      .children(
        ...placeShades.map((shade) =>
          h.li
            .key(shade)
            .class("knowledge-map-legend-item")
            .children(
              h.span
                .class("knowledge-map-swatch")
                .attrs({ "data-shade": shade, "aria-hidden": "true" }),
              h.span.children(shadeLabels[shade]),
              h.span
                .class("knowledge-map-legend-count")
                .children(
                  h.span.class("visually-hidden").children(" : "),
                  `${countOf(shade)} ${noun}`,
                ),
            ),
        ),
      ),
  );
};
