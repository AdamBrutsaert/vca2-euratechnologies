import type { Html } from "@effect/ui/html";
import { Meter } from "@effect/ui-kit";
import type { ConceptCounts, CourseProgress, LessonProgress } from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import { tipAnchor } from "../tips/tips.ts";

const pluralRules = new Intl.PluralRules("fr-FR");

/** Picks the French form for `count`: 0 and 1 take the singular. */
export const plural = (count: number, one: string, other: string) =>
  pluralRules.select(count) === "one" ? one : other;

const totalOf = (counts: ConceptCounts) => counts.mastered + counts.inProgress + counts.unseen;

/** "12 maîtrisés sur 195, 3 en cours", as a meter reads it out. */
const describe = (counts: ConceptCounts) =>
  `${counts.mastered} ${plural(counts.mastered, "maîtrisé", "maîtrisés")} sur ${totalOf(counts)}, ${counts.inProgress} en cours`;

/** What playing a Lesson does next, as its button says it. */
const playLabel = (lesson: LessonProgress) =>
  lesson.mastered + lesson.inProgress === 0
    ? "Commencer"
    : lesson.inProgress + lesson.unseen === 0
      ? "Réviser"
      : "Continuer";

/**
 * A Lesson's state, the one place the view reads `locked` and `completed`.
 * Locked wins: a Lesson Completed before it had Prerequisites still waits for them.
 */
const stateOf = (lesson: LessonProgress): "locked" | "completed" | "open" =>
  lesson.locked ? "locked" : lesson.completed ? "completed" : "open";

const titles = new Intl.ListFormat("fr-FR", { type: "conjunction" });

/**
 * "Termine d’abord Ouest et Sud": the Prerequisites a Locked Lesson is still
 * waiting for, by title, in Course order.
 */
const waitingFor = (lesson: LessonProgress, lessons: ReadonlyArray<LessonProgress>) =>
  `Termine d’abord ${titles.format(
    lessons
      .filter(
        (other) => lesson.prerequisites.includes(other.lessonId) && stateOf(other) !== "completed",
      )
      .map((other) => other.title),
  )}`;

/** "2 en cours · 11 à découvrir": the Mastered ones are on the meter already. */
const countsLine = (counts: ConceptCounts) =>
  `${counts.inProgress} en cours · ${counts.unseen} à découvrir`;

/**
 * Where the Learner stands in the Course: one meter for the whole Course,
 * then every Lesson in Course order, each a compact row with its counts, shown
 * Completed, open or Locked. An open or Completed Lesson has a button that
 * starts a Session in it when `onPlay` is given; a Locked one names the
 * Prerequisites it is waiting for instead. The first open Lesson not yet
 * Completed is marked as the one to play next. Each meter measures the
 * Mastered Concepts. With `locked`, a Locked Lesson reacts to a touch, or to
 * its "Verrouillée" button from the keyboard, which starts nothing: the
 * Locked Tip points at the one touched.
 */
export const CourseProgressView = <M>(
  h: Html.H<M>,
  progress: CourseProgress,
  onPlay?: (lessonId: string) => M,
  locked?: { readonly touchedId: string | null; readonly onTouch: (lessonId: string) => M },
) => {
  const suggestedId = progress.lessons.find((lesson) => stateOf(lesson) === "open")?.lessonId;
  // The Lessons Tip points at the Lesson to play next, else at the first one.
  const lessonsTipId = suggestedId ?? progress.lessons[0]?.lessonId;
  return h.div.class("course-progress-sections").children(
    h.section
      .class("course-progress")
      .attr("aria-labelledby", "course-progress-heading")
      .children(
        h.h2
          .class("section-heading")
          .attr("id", "course-progress-heading")
          .children("Ta progression"),
        Meter(h, {
          key: "course",
          props: {
            value: progress.mastered,
            max: totalOf(progress),
            valueText: describe(progress),
          },
          view: (meter) =>
            meter
              .root(h.div.class("meter meter-course"))
              .children(
                h.div
                  .class("meter-row")
                  .children(
                    meter.label(h.span.class("meter-label")).children("Maîtrisés"),
                    meter
                      .value(h.span.class("meter-value"))
                      .children(`${progress.mastered} / ${totalOf(progress)}`),
                  ),
                meter
                  .track(h.div.class("meter-track"))
                  .children(meter.indicator(h.div.class("meter-indicator"))),
              ),
        }),
        h.p
          .class("course-progress-legend")
          .children(`${progress.inProgress} en cours · ${progress.unseen} à découvrir`),
      ),
    h.section
      .class("lessons")
      .attr("aria-labelledby", "lessons-heading")
      .children(
        h.div
          .class("lessons-header")
          .children(
            h.h2.class("section-heading").attr("id", "lessons-heading").children("Leçons"),
            h.p
              .class("lessons-hint")
              .children("Termine une leçon pour ouvrir celles qui la suivent."),
          ),
        h.ul.class("lesson-list").children(
          ...progress.lessons.map((lesson) => {
            const label = playLabel(lesson);
            const suggested = lesson.lessonId === suggestedId;
            const state = stateOf(lesson);
            const card = h.li
              .key(lesson.lessonId)
              .class("lesson-card")
              .attr("data-state", state)
              .attr("data-suggested", suggested ? "" : undefined)
              .attrs({
                ...(lesson.lessonId === lessonsTipId ? tipAnchor("lessons") : {}),
                ...(lesson.lessonId === locked?.touchedId ? tipAnchor("locked") : {}),
              })
              .children(
                Meter(h, {
                  key: lesson.lessonId,
                  props: {
                    value: lesson.mastered,
                    max: totalOf(lesson),
                    valueText: describe(lesson),
                  },
                  view: (meter) =>
                    meter.root(h.div.class("meter")).children(
                      h.div.class("meter-row").children(
                        h.h3.class("lesson-title").children(
                          state === "locked" &&
                            h.span
                              .class("lesson-lock")
                              .attr("aria-hidden", "true")
                              .children(Icon(h, "lock")),
                          meter.label(h.span.class("meter-label")).children(lesson.title),
                          state === "locked" &&
                            (locked === undefined
                              ? h.span.class("lesson-badge").children("Verrouillée")
                              : // Reachable by keyboard: its click reaches the card's.
                                h.button
                                  .class("lesson-badge")
                                  .attr("type", "button")
                                  .attr("aria-label", `Verrouillée : ${lesson.title}`)
                                  .children("Verrouillée")),
                          state === "completed" &&
                            h.span
                              .class("lesson-badge lesson-badge-completed")
                              .children("Terminée"),
                          suggested && h.span.class("lesson-badge").children("Conseillée"),
                        ),
                        meter
                          .value(h.span.class("meter-value"))
                          .children(`${lesson.mastered} / ${totalOf(lesson)}`),
                      ),
                      meter
                        .track(h.div.class("meter-track"))
                        .children(meter.indicator(h.div.class("meter-indicator"))),
                    ),
                }),
                h.div.class("lesson-footer").children(
                  state === "locked"
                    ? h.p.class("lesson-waiting").children(waitingFor(lesson, progress.lessons))
                    : h.p.class("lesson-counts").children(countsLine(lesson)),
                  onPlay !== undefined &&
                    state !== "locked" &&
                    h.button
                      .class("button button-lesson")
                      .attr("type", "button")
                      .attr("data-review", label === "Réviser" ? "" : undefined)
                      // The visible label first, so voice control finds it by what it shows.
                      .attr("aria-label", `${label} : ${lesson.title}`)
                      .on("click", onPlay(lesson.lessonId))
                      .children(label),
                ),
              );
            // Locked: no Session starts, the touch only says why.
            return locked !== undefined && state === "locked"
              ? card.on("click", locked.onTouch(lesson.lessonId))
              : card;
          }),
        ),
      ),
  );
};
