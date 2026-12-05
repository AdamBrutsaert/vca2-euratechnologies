import type { Html } from "@effect/ui/html";
import type { ConceptProgress, ConceptProgressStatus, LessonProgress } from "@vca2/contracts";
import { FaceView } from "../components/FaceView.ts";
import { plural, stateOf, waitingFor } from "./lessons.ts";

export const statusLabels: Record<ConceptProgressStatus, string> = {
  Mastered: "Maîtrisé",
  InProgress: "En cours",
  Unseen: "À découvrir",
};

/** "2 maîtrisés · 1 en cours · 9 à découvrir". */
const countsOf = (lesson: LessonProgress) =>
  `${lesson.mastered} ${plural(lesson.mastered, "maîtrisé", "maîtrisés")} · ${lesson.inProgress} en cours · ${lesson.unseen} à découvrir`;

/**
 * One Concept of the Lesson: its Fact, name, status and Description once the
 * Learner has had its Introduction; until then a placeholder that gives
 * nothing away.
 */
const ConceptItem = <M>(h: Html.H<M>, concept: ConceptProgress) =>
  concept.status === "Unseen"
    ? h.li
        .key(concept.conceptId)
        .class("concept-item")
        .attr("data-status", concept.status)
        .children(
          h.div.class("concept-fact").attr("aria-hidden", "true").children("?"),
          h.div
            .class("concept-text")
            .children(h.h3.class("concept-name").children(statusLabels.Unseen)),
        )
    : h.li
        .key(concept.conceptId)
        .class("concept-item")
        .attr("data-status", concept.status)
        .children(
          // The name says what it is, so the picture adds nothing to read out.
          concept.fact !== undefined &&
            h.div.class("concept-fact").children(FaceView(h, concept.fact, { alt: "" })),
          h.div
            .class("concept-text")
            .children(
              h.h3.class("concept-name").children(concept.name ?? concept.conceptId),
              h.p.class("concept-status").children(statusLabels[concept.status]),
              concept.description !== undefined &&
                h.p.class("concept-description").children(concept.description),
            ),
        );

/**
 * The Lesson page under its title: the Lesson's counts, why it is Locked when
 * it is, then every Concept in Lesson order. Unseen Concepts stay
 * "À découvrir", so no Introduction is spoiled.
 */
export const LessonPage = <M>(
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
