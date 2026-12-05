import type { Html } from "@effect/ui/html";
import type { LessonProgress } from "@vca2/contracts";
import { ConceptItem } from "./ConceptItem.ts";
import { plural, stateOf, waitingFor } from "./lessons.ts";

/** "2 maîtrisés · 1 en cours · 9 à découvrir". */
const countsOf = (lesson: LessonProgress) =>
  `${lesson.mastered} ${plural(lesson.mastered, "maîtrisé", "maîtrisés")} · ${lesson.inProgress} en cours · ${lesson.unseen} à découvrir`;

/**
 * The Lesson page under its title: the Lesson's counts, why it is Locked when
 * it is, then every Concept in Lesson order. Unseen Concepts stay
 * "À découvrir", so no Introduction is spoiled.
 */
export const LessonPageView = <M>(
  h: Html.H<M>,
  lesson: LessonProgress,
  lessons: ReadonlyArray<LessonProgress>,
) => [
  h.p.class("lead").children(countsOf(lesson)),
  stateOf(lesson) === "locked" &&
    h.p
      .class("lesson-page-locked")
      .children(`Leçon verrouillée. ${waitingFor(lesson, lessons)} pour l’ouvrir.`),
  h.section
    .class("lesson-concepts")
    .attr("aria-labelledby", "lesson-concepts-heading")
    .children(
      h.h2.class("section-heading").attr("id", "lesson-concepts-heading").children("Concepts"),
      h.ol.class("concept-list").children(...lesson.concepts.map((c) => ConceptItem(h, c))),
    ),
];
