import { Component, Mount, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Dialog } from "@effect/ui-kit";
import { CourseIcon, CourseProgress, type LessonProgress } from "@vca2/contracts";
import { Effect, Schema } from "effect";
import { Icon } from "../components/Icon.ts";
import { CourseIconView } from "../courses/courseLook.ts";
import { LessonFooter, LessonMeter, LessonTitle } from "./LessonCard.ts";
import { type LessonState, stateOf, suggestedLessonId, totalOf } from "./lessons.ts";
import { layOutLessonGraph } from "./lessonGraphLayout.ts";
import {
  edgeKey,
  LessonOpening,
  lessonOpeningBeats,
  openedLessonIn,
  openingAt,
  scrollIntoView,
} from "./lessonOpening.ts";
import { lessonTransition } from "../screenTransitions.ts";
import { tipAnchor } from "../tips/tips.ts";

export const LessonGraphProps = Schema.Struct({
  progress: CourseProgress,
  /** The Lessons a Session just changed, played once as the graph appears. */
  opening: Schema.NullOr(LessonOpening),
  /** The Course's icon, drawn on each open Lesson's node; its colour comes from the themed page. */
  courseIcon: Schema.NullOr(CourseIcon),
});

const LessonGraphModel = Schema.Struct({
  /** Whether a Lesson's card is open over the graph. */
  open: Schema.Boolean,
  /** The Lesson whose card shows, or showed last, so it stays as it was while it closes. */
  lessonId: Schema.NullOr(Schema.String),
});

const LessonGraphMessage = UiSchema.TaggedEnum({
  RequestedOpenLessonDialog: { triggerId: Schema.NullOr(Schema.String) },
  RequestedCloseLessonDialog: {},
  ClickedPlayLesson: { lessonId: Schema.String },
  ClickedOpenLessonPage: { lessonId: Schema.String },
});

export const LessonGraphEvents = UiSchema.TaggedEnum({
  RequestedPlay: { lessonId: Schema.String },
  /** "Voir les concepts" on a Lesson's card: its Lesson page should open. */
  RequestedOpenLessonPage: { lessonId: Schema.String },
  /** A Locked Lesson's card was opened: the Locked Tip explains it. */
  TouchedLocked: { lessonId: Schema.String },
});

// Sizes in CSS pixels; the stylesheet gives the nodes the same width and height.
// A node is a round button with its title under it; the edges leave from under
// the title and land on the top of the next round.
const nodeWidth = 136;
const nodeHeight = 148;
const columnWidth = 156;
const rowHeight = 184;

// The ring around the round, in its 88×88 box.
const ringRadius = 40;

const nodeIdPrefix = "lesson-node-";
const nodeId = (lessonId: string) => `${nodeIdPrefix}${lessonId}`;

/**
 * Scrolls the graph sideways so the Lesson to play next is in the middle,
 * once, when the graph appears. The page itself doesn't move, unless a Lesson
 * just opened: that one is centered instead, and scrolled into view.
 */
const CenterSuggestedLesson = Mount.make("CenterSuggestedLesson", {}, (node: HTMLElement) =>
  Effect.gen(function* () {
    const opened = openedLessonIn(node);
    const suggested = opened ?? node.querySelector("[data-suggested]");
    if (suggested !== null) {
      const frame = node.getBoundingClientRect();
      const target = suggested.getBoundingClientRect();
      node.scrollLeft += target.left + target.width / 2 - (frame.left + frame.width / 2);
    }
    if (opened !== null) yield* scrollIntoView(opened);
    return Component.noop;
  }),
);

/** What a node says under its title: where the Lesson stands. */
const nodeCaption = (lesson: LessonProgress, state: LessonState, suggested: boolean) =>
  state === "locked"
    ? "Verrouillée"
    : state === "completed"
      ? "Terminée"
      : suggested
        ? "Conseillée"
        : `${lesson.mastered} / ${totalOf(lesson)} maîtrisés`;

/**
 * The node's round: a 3D disc in the Course colour with the Course icon,
 * grey with a lock when Locked, gold with a star when Completed, in a ring
 * filled by the share of the Lesson's Concepts Mastered. When its lock just
 * broke, the lock is drawn over it, breaking.
 */
const LessonRound = <M>(
  h: Html.H<M>,
  lesson: LessonProgress,
  state: LessonState,
  courseIcon: CourseIcon | null,
  unlocking: boolean,
) => {
  const total = totalOf(lesson);
  const share = total === 0 ? 0 : (lesson.mastered / total) * 100;
  return h.span
    .class("lesson-node-round")
    .attr("aria-hidden", "true")
    .children(
      h.svg
        .class("lesson-node-ring")
        .attrs({ viewBox: "0 0 88 88", width: "88", height: "88" })
        .children(
          h.circle
            .class("lesson-node-ring-track")
            .attrs({ cx: "44", cy: "44", r: String(ringRadius) }),
          share > 0 &&
            h.circle.class("lesson-node-ring-fill").attrs({
              cx: "44",
              cy: "44",
              r: String(ringRadius),
              pathLength: "100",
              "stroke-dasharray": `${share} 100`,
              transform: "rotate(-90 44 44)",
            }),
        ),
      h.span
        .class("lesson-node-face")
        .children(
          state === "locked"
            ? Icon(h, "lock")
            : state === "completed"
              ? Icon(h, "star")
              : courseIcon !== null && CourseIconView(h, courseIcon),
        ),
      // The lock it had, breaking: drawn only, the Lesson is open now.
      unlocking && h.span.class("lesson-node-breaking-lock").children(Icon(h, "lock")),
    );
};

/**
 * The Course's Lessons as the graph of their Prerequisites, top to bottom:
 * each Lesson a round node with its progress, linked to the Lessons it opens.
 * A tap on a node opens the Lesson's card in a dialog, a bottom sheet on a
 * phone, with its counts, the button to play it and the one that opens its
 * Lesson page. The nodes come in Course
 * order, so a screen reader reads them as the list; the lines are only drawn.
 */
export const LessonGraph = Html.component({
  name: "LessonGraph",
  props: LessonGraphProps,
  model: LessonGraphModel,
  message: LessonGraphMessage,
  events: LessonGraphEvents,
}).make({
  init: ($) => $.set({ open: false, lessonId: null }),
  update: {
    RequestedOpenLessonDialog: ($, { triggerId }) => {
      if (triggerId === null || !triggerId.startsWith(nodeIdPrefix)) return $.model;
      const lessonId = triggerId.slice(nodeIdPrefix.length);
      const opened = $.evolve({ open: () => true, lessonId: () => lessonId });
      const lesson = $.props.progress.lessons.find((lesson) => lesson.lessonId === lessonId);
      return lesson !== undefined && stateOf(lesson) === "locked"
        ? opened.emit(LessonGraphEvents.TouchedLocked({ lessonId }))
        : opened;
    },
    RequestedCloseLessonDialog: ($) => $.evolve({ open: () => false }),
    ClickedPlayLesson: ($, { lessonId }) => $.emit(LessonGraphEvents.RequestedPlay({ lessonId })),
    ClickedOpenLessonPage: ($, { lessonId }) =>
      $.emit(LessonGraphEvents.RequestedOpenLessonPage({ lessonId })),
  },
  view: (h, model) => {
    const { lessons } = h.props.progress;
    const layout = layOutLessonGraph(lessons);
    const beats = lessonOpeningBeats(lessons, h.props.opening);
    const placed = new Map(layout.lessons.map((lesson) => [lesson.lessonId, lesson]));
    const completed = new Set(
      lessons.filter((lesson) => stateOf(lesson) === "completed").map((lesson) => lesson.lessonId),
    );
    const suggestedId = suggestedLessonId(lessons);
    // The Lessons Tip points at the Lesson to play next, else at the first one.
    const lessonsTipId = suggestedId ?? lessons[0]?.lessonId;
    const width = layout.columns * columnWidth;
    const height = Math.max(0, layout.rows * rowHeight - (rowHeight - nodeHeight));
    const left = (column: number) => column * columnWidth + (columnWidth - nodeWidth) / 2;
    const top = (row: number) => row * rowHeight;
    const shown = lessons.find((lesson) => lesson.lessonId === model.lessonId);

    return Dialog(h, {
      props: {
        open: model.open && shown !== undefined,
        triggerId: shown === undefined ? null : nodeId(shown.lessonId),
      },
      onEmit: {
        RequestedOpen: ({ triggerId }) =>
          LessonGraphMessage.RequestedOpenLessonDialog({ triggerId }),
        RequestedClose: () => LessonGraphMessage.RequestedCloseLessonDialog(),
        Settled: () => undefined,
      },
      view: (dialog) =>
        h.div.class("lesson-graph-frame").children(
          h.div
            .class("lesson-graph-scroll")
            .onMount(CenterSuggestedLesson())
            .children(
              h.div
                .class("lesson-graph")
                .style({ width: `${width}px`, height: `${height}px` })
                .children(
                  h.svg
                    .class("lesson-graph-edges")
                    .attrs({
                      "aria-hidden": "true",
                      width: String(width),
                      height: String(height),
                      viewBox: `0 0 ${width} ${height}`,
                    })
                    .children(
                      ...layout.edges.map((edge) => {
                        const from = placed.get(edge.from)!;
                        const to = placed.get(edge.to)!;
                        const x1 = left(from.column) + nodeWidth / 2;
                        const y1 = top(from.row) + nodeHeight;
                        const x2 = left(to.column) + nodeWidth / 2;
                        const y2 = top(to.row);
                        const middle = (y1 + y2) / 2;
                        const lightAt = beats.edge(edge.from, edge.to);
                        return h.path
                          .key(edgeKey(edge.from, edge.to))
                          .class("lesson-graph-edge")
                          .attr("data-done", completed.has(edge.from) ? "" : undefined)
                          .attr("data-opening", lightAt === undefined ? undefined : "light")
                          .attr("pathLength", lightAt === undefined ? undefined : "100")
                          .style(openingAt(lightAt))
                          .attr("d", `M${x1} ${y1}C${x1} ${middle} ${x2} ${middle} ${x2} ${y2}`);
                      }),
                    ),
                  h.ul.class("lesson-graph-nodes").children(
                    ...lessons.map((lesson) => {
                      const at = placed.get(lesson.lessonId)!;
                      const suggested = lesson.lessonId === suggestedId;
                      const state = stateOf(lesson);
                      const beat = beats.lesson(lesson.lessonId);
                      return h.li
                        .key(lesson.lessonId)
                        .class("lesson-graph-item")
                        .style({ left: `${left(at.column)}px`, top: `${top(at.row)}px` })
                        .children(
                          dialog
                            .trigger(
                              h.button
                                .attr("id", nodeId(lesson.lessonId))
                                .class("lesson-node")
                                .attr("data-state", state)
                                .attr("data-suggested", suggested ? "" : undefined)
                                .attr("data-opening", beat?.kind)
                                .style(openingAt(beat?.at))
                                .attrs(
                                  lesson.lessonId === lessonsTipId ? tipAnchor("lessons") : {},
                                ),
                            )
                            .children(
                              LessonRound(
                                h,
                                lesson,
                                state,
                                h.props.courseIcon,
                                beat?.kind === "unlock",
                              ),
                              h.span
                                .class("lesson-node-text")
                                .children(
                                  h.span.class("lesson-node-title").children(lesson.title),
                                  h.span
                                    .class("lesson-node-caption")
                                    .children(nodeCaption(lesson, state, suggested)),
                                ),
                            ),
                        );
                    }),
                  ),
                ),
            ),
          shown !== undefined &&
            dialog.portal(h.div)?.children(
              dialog.backdrop(h.div.class("dialog-backdrop")),
              dialog.viewport(h.div.class("dialog-viewport")).children(
                dialog
                  .popup(h.div.class("lesson-dialog"))
                  .attr("data-state", stateOf(shown))
                  // The card a Session played from here grows into the Session's header.
                  .style(lessonTransition(shown.lessonId))
                  // The Locked Tip points at a Locked Lesson's card, which says what it waits for.
                  .attrs(stateOf(shown) === "locked" ? tipAnchor("locked") : {})
                  .children(
                    h.div
                      .class("lesson-dialog-header")
                      .children(
                        dialog
                          .title(h.h2.class("lesson-title"))
                          .children(
                            ...LessonTitle(h, shown, shown.lessonId === suggestedId, shown.title),
                          ),
                        dialog
                          .close(h.button.class("icon-button"))
                          .attr("aria-label", "Fermer")
                          .children(Icon(h, "cross")),
                      ),
                    LessonMeter(h, shown, (label) => label.children("Maîtrisés")),
                    LessonFooter(h, shown, lessons, {
                      onOpenLessonPage: (lessonId) =>
                        LessonGraphMessage.ClickedOpenLessonPage({ lessonId }),
                      onPlay: (lessonId) => LessonGraphMessage.ClickedPlayLesson({ lessonId }),
                    }),
                  ),
              ),
            ),
        ),
    });
  },
});
