import type { Html } from "@effect/ui/html";
import { ConceptItem } from "../progress/ConceptItem.ts";
import { plural } from "../progress/lessons.ts";
import type { FoundConcept } from "./conceptSearch.ts";

/** One Concept found: its row, with where it sits and the button to its Lesson page. */
const FoundItem = <M>(
  h: Html.H<M>,
  found: FoundConcept,
  onOpenLessonPage: (found: FoundConcept) => M,
) =>
  ConceptItem(h, found.concept, {
    key: `${found.course.courseId}/${found.concept.conceptId}`,
    where: `${found.course.title} · ${found.lessonTitle}`,
    action: h.button
      .class("button button-secondary concept-open")
      .attrs({
        type: "button",
        "aria-label": `Voir la leçon ${found.lessonTitle} (${found.course.title})`,
      })
      .on("click", onOpenLessonPage(found))
      .children("Voir la leçon"),
  });

/**
 * The search field and what it finds: the Concepts the Learner has met whose
 * name holds the query, or a word on why none does.
 */
export const SearchView = <M>(
  h: Html.H<M>,
  options: {
    readonly query: string;
    readonly found: ReadonlyArray<FoundConcept>;
    readonly onQuery: (query: string) => M;
    readonly onOpenLessonPage: (found: FoundConcept) => M;
  },
) => {
  const { query, found, onQuery, onOpenLessonPage } = options;
  const blank = query.trim() === "";
  return [
    h.div.class("search-field").children(
      h.label.class("search-label").attr("for", "concept-search").children("Nom du concept"),
      h.input
        .class("search-input")
        .attrs({
          id: "concept-search",
          type: "search",
          autocomplete: "off",
          autocorrect: "off",
          spellcheck: "false",
          enterkeyhint: "search",
          placeholder: "France, Code de Hammurabi, Fer…",
          "aria-describedby": "concept-search-status",
        })
        .value(query)
        .on("input", ({ value }) => onQuery(value)),
    ),
    h.div
      .class("search-status")
      .attrs({ id: "concept-search-status", role: "status" })
      .children(
        h.p
          .class("summary-empty")
          .children(
            blank
              ? "Tape le nom d’un concept que tu as déjà rencontré, ou d’un pays pour retrouver tous ses faits."
              : found.length === 0
                ? `Aucun concept trouvé pour « ${query.trim()} ». Tu ne l’as peut-être pas encore rencontré.`
                : `${found.length} ${plural(found.length, "concept trouvé", "concepts trouvés")}`,
          ),
      ),
    found.length > 0 &&
      h.ol.class("concept-list").children(...found.map((f) => FoundItem(h, f, onOpenLessonPage))),
  ];
};
