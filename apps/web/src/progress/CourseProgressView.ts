import type { Html } from "@effect/ui/html";
import { Meter } from "@effect/ui-kit";
import type { ConceptCounts, CourseProgress, LessonProgress } from "@vca2/contracts";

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

/** "2 en cours · 11 à découvrir": the Mastered ones are on the meter already. */
const countsLine = (counts: ConceptCounts) =>
  `${counts.inProgress} en cours · ${counts.unseen} à découvrir`;

/**
 * Where the Learner stands in the Course: one meter for the whole Course,
 * then every Lesson in Course order, each a compact row with its counts and a
 * button that starts a Session in it when `onPlay` is given. The Course order
 * is a suggestion: the first Lesson not yet fully Mastered is marked as the
 * one to play next. Each meter measures the Mastered Concepts.
 */
export const CourseProgressView = <M>(
  h: Html.H<M>,
  progress: CourseProgress,
  onPlay?: (lessonId: string) => M,
) => {
  const suggestedId = progress.lessons.find(
    (lesson) => lesson.inProgress + lesson.unseen > 0,
  )?.lessonId;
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
              .children("Dans l’ordre conseillé, mais joue celle qui te tente."),
          ),
        h.ul.class("lesson-list").children(
          ...progress.lessons.map((lesson) => {
            const label = playLabel(lesson);
            const suggested = lesson.lessonId === suggestedId;
            return h.li
              .key(lesson.lessonId)
              .class("lesson-card")
              .attr("data-state", label === "Réviser" ? "mastered" : "open")
              .attr("data-suggested", suggested ? "" : undefined)
              .children(
                Meter(h, {
                  key: lesson.lessonId,
                  props: {
                    value: lesson.mastered,
                    max: totalOf(lesson),
                    valueText: describe(lesson),
                  },
                  view: (meter) =>
                    meter
                      .root(h.div.class("meter"))
                      .children(
                        h.div
                          .class("meter-row")
                          .children(
                            h.h3
                              .class("lesson-title")
                              .children(
                                meter.label(h.span.class("meter-label")).children(lesson.title),
                                suggested &&
                                  h.span.class("lesson-suggested").children("Conseillée"),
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
                  h.p.class("lesson-counts").children(countsLine(lesson)),
                  onPlay !== undefined &&
                    h.button
                      .class("button button-lesson")
                      .attr("type", "button")
                      // The visible label first, so voice control finds it by what it shows.
                      .attr("aria-label", `${label} : ${lesson.title}`)
                      .on("click", onPlay(lesson.lessonId))
                      .children(label),
                ),
              );
          }),
        ),
      ),
  );
};
