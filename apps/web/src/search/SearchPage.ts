import type { Html } from "@effect/ui/html";
import { FaceView } from "../components/FaceView.ts";
import { plural } from "../progress/lessons.ts";
import { statusLabels } from "../progress/LessonPage.ts";
import type { FoundConcept } from "./conceptSearch.ts";

/** One Concept found: its Fact, name, where it sits, its status and Description, and its Lesson page. */
const FoundItem = <M>(h: Html.H<M>, found: FoundConcept, onOpen: (found: FoundConcept) => M) =>
  h.li
    .key(`${found.course.courseId}/${found.conceptId}`)
    .class("concept-item")
    .attr("data-status", found.status)
    .children(
      // The name says what it is, so the picture adds nothing to read out.
      h.div
        .class("concept-fact")
        .children(found.fact !== undefined && FaceView(h, found.fact, { alt: "" })),
      h.div.class("concept-text").children(
        h.h3.class("concept-name").children(found.name),
        h.p.class("concept-where").children(`${found.course.title} · ${found.lessonTitle}`),
        h.p.class("concept-status").children(statusLabels[found.status]),
        found.description !== undefined &&
          h.p.class("concept-description").children(found.description),
        h.button
          .class("button button-secondary concept-open")
          .attrs({
            type: "button",
            "aria-label": `Voir la leçon ${found.lessonTitle} (${found.course.title})`,
          })
          .on("click", onOpen(found))
          .children("Voir la leçon"),
      ),
    );

/**
 * The search field and what it finds: the Concepts the Learner has met whose
 * name holds the query, or a word on why none does.
 */
export const SearchPage = <M>(
  h: Html.H<M>,
  options: {
    readonly query: string;
    readonly found: ReadonlyArray<FoundConcept>;
    readonly onQuery: (query: string) => M;
    readonly onOpen: (found: FoundConcept) => M;
  },
) => {
  const { query, found, onQuery, onOpen } = options;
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
      h.ol.class("concept-list").children(...found.map((f) => FoundItem(h, f, onOpen))),
  ];
};
