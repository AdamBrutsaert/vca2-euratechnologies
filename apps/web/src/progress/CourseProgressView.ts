import type { Html } from "@effect/ui/html";
import { Meter } from "@effect/ui-kit";
import type { ConceptCounts, CourseProgress } from "@vca2/contracts";

const pluralRules = new Intl.PluralRules("fr-FR");

/** Picks the French form for `count`: 0 and 1 take the singular. */
export const plural = (count: number, one: string, other: string) =>
  pluralRules.select(count) === "one" ? one : other;

const totalOf = (counts: ConceptCounts) => counts.mastered + counts.inProgress + counts.unseen;

/** "12 maîtrisés sur 195, 3 en cours", as a meter reads it out. */
const describe = (counts: ConceptCounts) =>
  `${counts.mastered} ${plural(counts.mastered, "maîtrisé", "maîtrisés")} sur ${totalOf(counts)}, ${counts.inProgress} en cours`;

/**
 * Where the Learner stands in the Course: one meter for the whole Course,
 * then one per Lesson. Each meter measures the Mastered Concepts.
 */
export const CourseProgressView = <M>(h: Html.H<M>, progress: CourseProgress) =>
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
        props: { value: progress.mastered, max: totalOf(progress), valueText: describe(progress) },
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
                    .children(`${progress.mastered} / ${totalOf(progress)}`),
                ),
              meter
                .track(h.div.class("meter-track"))
                .children(meter.indicator(h.div.class("meter-indicator"))),
            ),
      }),
      h.p
        .class("course-progress-legend")
        .children(`${progress.inProgress} en cours · ${progress.unseen} à découvrir`),
      h.details.class("lesson-details").children(
        h.summary.class("lesson-details-toggle").children("Détail par région"),
        h.ul.class("lesson-progress").children(
          ...progress.lessons.map((lesson) =>
            h.li.key(lesson.lessonId).children(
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
                          meter.label(h.span.class("meter-label")).children(lesson.title),
                          meter
                            .value(h.span.class("meter-value"))
                            .children(`${lesson.mastered} / ${totalOf(lesson)}`),
                        ),
                      meter
                        .track(h.div.class("meter-track"))
                        .children(meter.indicator(h.div.class("meter-indicator"))),
                    ),
              }),
            ),
          ),
        ),
      ),
    );
