import type { Html } from "@effect/ui/html";
import type { LessonProgress } from "@vca2/contracts";
import { worldMap, worldMapUrl } from "@vca2/course/map";
import { countryShades, knowledgeMapOf, type CountryShade } from "./knowledgeMap.ts";

const shadeLabels: Record<CountryShade, string> = {
  unseen: "À découvrir ou verrouillé",
  started: "En cours",
  "mastered-1": "1 fait maîtrisé",
  "mastered-2": "2 faits maîtrisés",
  "mastered-3": "3 faits maîtrisés",
  gold: "Tous les faits maîtrisés",
};

/**
 * The Knowledge map: the whole world, each Course country coloured by how
 * many of its Facts are Mastered. The legend, with how many countries have
 * each colour, says in text what the map shows, so the map itself is hidden
 * from screen readers.
 */
export const KnowledgeMapView = <M>(h: Html.H<M>, lessons: ReadonlyArray<LessonProgress>) => {
  const map = knowledgeMapOf(lessons);
  const countOf = (shade: CountryShade) =>
    map.countries.filter((country) => country.shade === shade).length;
  // Borders about 1px wide on a map about 600px wide.
  const border = String(Math.round((worldMap.width / 600) * 10) / 10);
  return h.div.class("knowledge-map").children(
    h.p
      .class("knowledge-map-count")
      .children(h.strong.children(`${map.mastered} / ${map.total}`), " pays maîtrisés"),
    h.svg
      .class("knowledge-map-world")
      .attrs({
        viewBox: `0 0 ${worldMap.width} ${worldMap.height}`,
        "aria-hidden": "true",
      })
      .children(
        h.use.class("map-land").attrs({ href: `${worldMapUrl}#world`, "stroke-width": border }),
        ...map.countries.map(({ countryCode, shade }) =>
          h.use
            .key(countryCode)
            .class("knowledge-map-country")
            .attrs({
              href: `${worldMapUrl}#${countryCode}`,
              "data-shade": shade,
              "stroke-width": border,
            }),
        ),
      ),
    h.ul
      .class("knowledge-map-legend")
      .attr("aria-label", "Légende de la carte")
      .children(
        ...countryShades.map((shade) =>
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
                  `${countOf(shade)} pays`,
                ),
            ),
        ),
      ),
  );
};
