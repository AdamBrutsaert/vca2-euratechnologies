import type { View } from "@effect/ui";
import type { Html } from "@effect/ui/html";
import { Meter } from "@effect/ui-kit";
import type { CourseProgress } from "@vca2/contracts";
import { LessonButtons, LessonMeter, LessonStatusLine, LessonTitle } from "./LessonCard.ts";
import { describe, stateOf, suggestedLessonId, totalOf } from "./lessons.ts";
import { KnowledgeMapView } from "./KnowledgeMapView.ts";
import { hasKnowledgeMap } from "./knowledgeMap.ts";
import { type LessonsView, lessonsViewsOf } from "./lessonsView.ts";
import {
  type LessonOpening,
  lessonOpeningBeats,
  openingAt,
  ScrollOpenedLessonIntoView,
} from "./lessonOpening.ts";
import { lessonTransition } from "../screenTransitions.ts";
import { tipAnchor } from "../tips/tips.ts";

/** What the Course page adds to the Lessons: a way to play them, and to see them as a graph or a map. */
export interface LessonsOnHome<M, G> {
  readonly onPlay: (lessonId: string) => M;
  /** Opens the Lesson page, which lists its Concepts; Locked Lessons too. */
  readonly onOpenLessonPage: (lessonId: string) => M;
  /** The view last picked; the map falls back to the graph in a Course without one. */
  readonly view: LessonsView;
  readonly onPickView: (view: LessonsView) => M;
  /** The graph of the Lessons, drawn only while it is the view picked. */
  readonly graph: () => G;
  /**
   * A touch on a Locked Lesson in the list, or on its "Verrouillée" button from
   * the keyboard, starts nothing: it only asks for the Locked Tip, which points
   * at the one touched last.
   */
  readonly locked: { readonly touchedId: string | null; readonly onTouch: (lessonId: string) => M };
  /** The Lessons a Session just changed: the list highlights them, once. */
  readonly opening: LessonOpening | null;
}

const viewLabels: Record<LessonsView, string> = { graph: "Graphe", list: "Liste", map: "Carte" };

const viewHints: Record<LessonsView, string> = {
  graph: "Termine une leçon pour ouvrir celles qui la suivent. Touche une leçon pour la voir.",
  list: "Termine une leçon pour ouvrir celles qui la suivent.",
  map: "Chaque pays se colore à mesure que tu maîtrises son drapeau, sa capitale et sa position.",
};

/** The ways to see the Lessons, the one shown pressed. */
const ViewSwitch = <M>(
  h: Html.H<M>,
  view: LessonsView,
  options: ReadonlyArray<LessonsView>,
  onPickView: (view: LessonsView) => M,
) =>
  h.div
    .class("view-switch")
    .attrs({ role: "group", "aria-label": "Afficher les leçons en" })
    .children(
      ...options.map((option) =>
        h.button
          .class("view-switch-option")
          .attrs({ type: "button", "aria-pressed": option === view ? "true" : "false" })
          .on("click", onPickView(option))
          .children(viewLabels[option]),
      ),
    );

/**
 * How far the Learner is in the whole Course: one meter of the Mastered
 * Concepts, with how many are in progress and still to discover.
 */
export const CourseMeterView = <M>(h: Html.H<M>, progress: CourseProgress) =>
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
    );

/**
 * The Course page: one meter for the whole Course, then every Lesson in Course
 * order, each a compact row with its counts, shown Completed, open or Locked.
 * An open or Completed Lesson has a button that starts a Session in it, a
 * Locked one names the Prerequisites it is waiting for instead; each has a
 * button that opens its Lesson page, and the
 * Lessons can be shown as their graph, or for Pays du monde as the
 * Knowledge map, instead of the list. The first open Lesson not yet Completed is
 * marked as the one to play next. Each meter measures the Mastered Concepts.
 */
export const CourseProgressView = <M, G extends View.Content<M> = never>(
  h: Html.H<M>,
  progress: CourseProgress,
  home: LessonsOnHome<M, G>,
) => {
  const { onPlay, onOpenLessonPage, locked } = home;
  const { offered: options, shown: view } = lessonsViewsOf(
    hasKnowledgeMap(progress.lessons),
    home.view,
  );
  const suggestedId = suggestedLessonId(progress.lessons);
  // The Lessons Tip points at the Lesson to play next, else at the first one.
  const lessonsTipId = suggestedId ?? progress.lessons[0]?.lessonId;
  const beats = lessonOpeningBeats(progress.lessons, home.opening);
  return h.div.class("course-progress-sections").children(
    CourseMeterView(h, progress),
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
                ViewSwitch(h, view, options, home.onPickView),
              ),
            h.p.class("lessons-hint").children(viewHints[view]),
          ),
        view === "graph"
          ? home.graph()
          : view === "map"
            ? KnowledgeMapView(h, progress.lessons)
            : h.ul
                .class("lesson-list")
                .onMount(ScrollOpenedLessonIntoView())
                .children(
                  ...progress.lessons.map((lesson) => {
                    const suggested = lesson.lessonId === suggestedId;
                    const touchable = stateOf(lesson) === "locked";
                    const beat = beats.lesson(lesson.lessonId);
                    const summary = [
                      LessonMeter(h, lesson, (label) =>
                        h.h3
                          .class("lesson-title")
                          .children(
                            ...LessonTitle(
                              h,
                              lesson,
                              suggested,
                              label.children(lesson.title),
                              touchable,
                            ),
                          ),
                      ),
                      LessonStatusLine(h, lesson, progress.lessons),
                    ];
                    return h.li
                      .key(lesson.lessonId)
                      .class("lesson-card")
                      .attr("data-state", stateOf(lesson))
                      .attr("data-suggested", suggested ? "" : undefined)
                      .attr("data-opening", beat?.kind)
                      .style({ ...lessonTransition(lesson.lessonId), ...openingAt(beat?.at) })
                      .attrs({
                        ...(lesson.lessonId === lessonsTipId ? tipAnchor("lessons") : {}),
                        ...(lesson.lessonId === locked.touchedId ? tipAnchor("locked") : {}),
                      })
                      .children(
                        // Locked: a touch on the card starts nothing, it only says why. The
                        // buttons sit outside the part that reacts, so none is inside another.
                        ...(touchable
                          ? [
                              h.div
                                .class("lesson-card-touch")
                                .on("click", locked.onTouch(lesson.lessonId))
                                .children(...summary),
                            ]
                          : summary),
                        LessonButtons(h, lesson, { onOpenLessonPage, onPlay }),
                      );
                  }),
                ),
      ),
  );
};
