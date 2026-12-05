import type { Html } from "@effect/ui/html";
import { ConceptItem } from "../progress/ConceptItem.ts";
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

/** The Concepts the Learner has met that a search found, each with the way to its Lesson page. */
export const FoundConceptList = <M>(
  h: Html.H<M>,
  found: ReadonlyArray<FoundConcept>,
  onOpenLessonPage: (found: FoundConcept) => M,
) => h.ol.class("concept-list").children(...found.map((f) => FoundItem(h, f, onOpenLessonPage)));
