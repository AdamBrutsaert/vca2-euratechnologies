import type { View } from "@effect/ui";
import type { Html } from "@effect/ui/html";
import { Meter } from "@effect/ui-kit";
import type { ConceptCounts, CourseProgress, LessonProgress } from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import type { LessonsView } from "./lessonsView.ts";

const pluralRules = new Intl.PluralRules("fr-FR");

/** Picks the French form for `count`: 0 and 1 take the singular. */
export const plural = (count: number, one: string, other: string) =>
  pluralRules.select(count) === "one" ? one : other;

export const totalOf = (counts: ConceptCounts) =>
  counts.mastered + counts.inProgress + counts.unseen;

/** "12 maîtrisés sur 195, 3 en cours", as a meter reads it out. */
export const describe = (counts: ConceptCounts) =>
  `${counts.mastered} ${plural(counts.mastered, "maîtrisé", "maîtrisés")} sur ${totalOf(counts)}, ${counts.inProgress} en cours`;

/** What playing a Lesson does next, as its button says it. */
export const playLabel = (lesson: LessonProgress) =>
  lesson.mastered + lesson.inProgress === 0
    ? "Commencer"
    : lesson.inProgress + lesson.unseen === 0
      ? "Réviser"
      : "Continuer";

/**
 * A Lesson's state, the one place the view reads `locked` and `completed`.
 * Locked wins: a Lesson Completed before it had Prerequisites still waits for them.
 */
export const stateOf = (lesson: LessonProgress): "locked" | "completed" | "open" =>
  lesson.locked ? "locked" : lesson.completed ? "completed" : "open";

const titles = new Intl.ListFormat("fr-FR", { type: "conjunction" });

/**
 * "Termine d’abord Ouest et Sud": the Prerequisites a Locked Lesson is still
 * waiting for, by title, in Course order.
 */
export const waitingFor = (lesson: LessonProgress, lessons: ReadonlyArray<LessonProgress>) =>
  `Termine d’abord ${titles.format(
    lessons
      .filter(
        (other) => lesson.prerequisites.includes(other.lessonId) && stateOf(other) !== "completed",
      )
      .map((other) => other.title),
  )}`;

/** "2 en cours · 11 à découvrir": the Mastered ones are on the meter already. */
export const countsLine = (counts: ConceptCounts) =>
  `${counts.inProgress} en cours · ${counts.unseen} à découvrir`;

/** The Lesson to play next: the first open one not yet Completed, in Course order. */
export const suggestedLessonId = (lessons: ReadonlyArray<LessonProgress>) =>
  lessons.find((lesson) => stateOf(lesson) === "open")?.lessonId;

/**
 * What a Lesson's heading holds, around its `title`: a lock while it is
 * Locked, then a badge for Locked, Completed or the one to play next.
 */
export const LessonTitle = <M, T>(
  h: Html.H<M>,
  lesson: LessonProgress,
  suggested: boolean,
  title: T,
) => {
  const state = stateOf(lesson);
  return [
    state === "locked" &&
      h.span.class("lesson-lock").attr("aria-hidden", "true").children(Icon(h, "lock")),
    title,
    state === "locked" && h.span.class("lesson-badge").children("Verrouillée"),
    state === "completed" &&
      h.span.class("lesson-badge lesson-badge-completed").children("Terminée"),
    suggested && h.span.class("lesson-badge").children("Conseillée"),
  ];
};

/**
 * Under a Lesson's meter: what a Locked one waits for, or the counts and,
 * given `onPlay`, the button that starts a Session in it.
 */
export const LessonFooter = <M>(
  h: Html.H<M>,
  lesson: LessonProgress,
  lessons: ReadonlyArray<LessonProgress>,
  onPlay?: (lessonId: string) => M,
) => {
  const locked = stateOf(lesson) === "locked";
  const label = playLabel(lesson);
  return h.div.class("lesson-footer").children(
    locked
      ? h.p.class("lesson-waiting").children(waitingFor(lesson, lessons))
      : h.p.class("lesson-counts").children(countsLine(lesson)),
    onPlay !== undefined &&
      !locked &&
      h.button
        .class("button button-lesson")
        .attr("type", "button")
        .attr("data-review", label === "Réviser" ? "" : undefined)
        // The visible label first, so voice control finds it by what it shows.
        .attr("aria-label", `${label} : ${lesson.title}`)
        .on("click", onPlay(lesson.lessonId))
        .children(label),
  );
};

/** What the Course page adds to the Lessons: a way to play them, and to see them as a graph. */
export interface LessonsOnHome<M, G> {
  readonly onPlay: (lessonId: string) => M;
  readonly view: LessonsView;
  readonly onPickView: (view: LessonsView) => M;
  /** The graph of the Lessons, drawn only while it is the view picked. */
  readonly graph: () => G;
}

const viewLabels: Record<LessonsView, string> = { graph: "Graphe", list: "Liste" };

/** The two ways to see the Lessons, the one shown pressed. */
const ViewSwitch = <M>(h: Html.H<M>, view: LessonsView, onPickView: (view: LessonsView) => M) =>
  h.div
    .class("view-switch")
    .attrs({ role: "group", "aria-label": "Afficher les leçons en" })
    .children(
      ...(["graph", "list"] as const).map((option) =>
        h.button
          .class("view-switch-option")
          .attrs({ type: "button", "aria-pressed": option === view ? "true" : "false" })
          .on("click", onPickView(option))
          .children(viewLabels[option]),
      ),
    );

/**
 * Where the Learner stands in the Course: one meter for the whole Course,
 * then every Lesson in Course order, each a compact row with its counts, shown
 * Completed, open or Locked. On the Course page (`home`), an open or
 * Completed Lesson has a button that starts a Session in it, a Locked one names
 * the Prerequisites it is waiting for instead, and the Lessons can be shown as
 * their graph instead of the list. The first open Lesson not yet Completed is
 * marked as the one to play next. Each meter measures the Mastered Concepts.
 */
export const CourseProgressView = <M, G extends View.Content<M> = never>(
  h: Html.H<M>,
  progress: CourseProgress,
  home?: LessonsOnHome<M, G>,
) => {
  const onPlay = home?.onPlay;
  const view = home?.view ?? "list";
  const suggestedId = suggestedLessonId(progress.lessons);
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
            h.div
              .class("lessons-heading-row")
              .children(
                h.h2.class("section-heading").attr("id", "lessons-heading").children("Leçons"),
                home !== undefined && ViewSwitch(h, home.view, home.onPickView),
              ),
            h.p
              .class("lessons-hint")
              .children(
                view === "graph"
                  ? "Termine une leçon pour ouvrir celles qui la suivent. Touche une leçon pour la voir."
                  : "Termine une leçon pour ouvrir celles qui la suivent.",
              ),
          ),
        home !== undefined && view === "graph"
          ? home.graph()
          : h.ul.class("lesson-list").children(
              ...progress.lessons.map((lesson) => {
                const suggested = lesson.lessonId === suggestedId;
                return h.li
                  .key(lesson.lessonId)
                  .class("lesson-card")
                  .attr("data-state", stateOf(lesson))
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
                                    ...LessonTitle(
                                      h,
                                      lesson,
                                      suggested,
                                      meter
                                        .label(h.span.class("meter-label"))
                                        .children(lesson.title),
                                    ),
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
                    LessonFooter(h, lesson, progress.lessons, onPlay),
                  );
              }),
            ),
      ),
  );
};
