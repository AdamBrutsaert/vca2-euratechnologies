import { Component, Mount, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Dialog, Meter } from "@effect/ui-kit";
import { CourseProgress, type LessonProgress } from "@vca2/contracts";
import { Effect, Schema } from "effect";
import { Icon } from "../components/Icon.ts";
import {
  describe,
  LessonFooter,
  LessonTitle,
  stateOf,
  suggestedLessonId,
  totalOf,
} from "./CourseProgressView.ts";
import { layOutLessonGraph } from "./lessonGraphLayout.ts";

export const LessonGraphProps = Schema.Struct({ progress: CourseProgress });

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
});

export const LessonGraphEvents = UiSchema.TaggedEnum({
  RequestedPlay: { lessonId: Schema.String },
});

// Sizes in CSS pixels; the stylesheet gives the nodes the same width and height.
const nodeWidth = 168;
const nodeHeight = 64;
const columnWidth = 188;
const rowHeight = 104;

const ringRadius = 15;

const nodeIdPrefix = "lesson-node-";
const nodeId = (lessonId: string) => `${nodeIdPrefix}${lessonId}`;

/**
 * Scrolls the graph sideways so the Lesson to play next is in the middle,
 * once, when the graph appears. The page itself doesn't move.
 */
const CenterSuggestedLesson = Mount.make("CenterSuggestedLesson", {}, (node: HTMLElement) =>
  Effect.sync(() => {
    const suggested = node.querySelector("[data-suggested]");
    if (suggested !== null) {
      const frame = node.getBoundingClientRect();
      const target = suggested.getBoundingClientRect();
      node.scrollLeft += target.left + target.width / 2 - (frame.left + frame.width / 2);
    }
    return Component.noop;
  }),
);

/** What a node says under its title: where the Lesson stands. */
const nodeCaption = (lesson: LessonProgress, suggested: boolean) =>
  stateOf(lesson) === "locked"
    ? "Verrouillée"
    : stateOf(lesson) === "completed"
      ? "Terminée"
      : suggested
        ? "Conseillée"
        : `${lesson.mastered} / ${totalOf(lesson)}`;

/** A ring filled by the share of the Lesson's Concepts Mastered, with a lock or a check in it. */
const ProgressRing = <M>(h: Html.H<M>, lesson: LessonProgress) => {
  const total = totalOf(lesson);
  const share = total === 0 ? 0 : (lesson.mastered / total) * 100;
  return h.span
    .class("lesson-node-ring")
    .attr("aria-hidden", "true")
    .children(
      h.svg.attrs({ viewBox: "0 0 36 36", width: "36", height: "36" }).children(
        h.circle
          .class("lesson-node-ring-track")
          .attrs({ cx: "18", cy: "18", r: String(ringRadius) }),
        share > 0 &&
          h.circle.class("lesson-node-ring-fill").attrs({
            cx: "18",
            cy: "18",
            r: String(ringRadius),
            pathLength: "100",
            "stroke-dasharray": `${share} 100`,
            transform: "rotate(-90 18 18)",
          }),
      ),
      { locked: Icon(h, "lock"), completed: Icon(h, "check"), open: undefined }[stateOf(lesson)],
    );
};

/**
 * The Course's Lessons as the graph of their Prerequisites, top to bottom:
 * each Lesson a small node with its progress, linked to the Lessons it opens.
 * A tap on a node opens the Lesson's card in a dialog, a bottom sheet on a
 * phone, with its counts and the button to play it. The nodes come in Course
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
    RequestedOpenLessonDialog: ($, { triggerId }) =>
      triggerId === null || !triggerId.startsWith(nodeIdPrefix)
        ? $.model
        : $.evolve({ open: () => true, lessonId: () => triggerId.slice(nodeIdPrefix.length) }),
    RequestedCloseLessonDialog: ($) => $.evolve({ open: () => false }),
    ClickedPlayLesson: ($, { lessonId }) => $.emit(LessonGraphEvents.RequestedPlay({ lessonId })),
  },
  view: (h, model) => {
    const { lessons } = h.props.progress;
    const layout = layOutLessonGraph(lessons);
    const placed = new Map(layout.lessons.map((lesson) => [lesson.lessonId, lesson]));
    const completed = new Set(
      lessons.filter((lesson) => stateOf(lesson) === "completed").map((lesson) => lesson.lessonId),
    );
    const suggestedId = suggestedLessonId(lessons);
    const width = layout.columns * columnWidth;
    const height = Math.max(0, layout.rows * rowHeight - (rowHeight - nodeHeight));
    const left = (column: number) => column * columnWidth + (columnWidth - nodeWidth) / 2;
    const top = (row: number) => row * rowHeight;
    const open = lessons.find((lesson) => lesson.lessonId === model.lessonId);

    return Dialog(h, {
      props: {
        open: model.open && open !== undefined,
        triggerId: open === undefined ? null : nodeId(open.lessonId),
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
                        return h.path
                          .key(`${edge.from}>${edge.to}`)
                          .class("lesson-graph-edge")
                          .attr("data-done", completed.has(edge.from) ? "" : undefined)
                          .attr("d", `M${x1} ${y1}C${x1} ${middle} ${x2} ${middle} ${x2} ${y2}`);
                      }),
                    ),
                  h.ul.class("lesson-graph-nodes").children(
                    ...lessons.map((lesson) => {
                      const at = placed.get(lesson.lessonId)!;
                      const suggested = lesson.lessonId === suggestedId;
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
                                .attr("data-state", stateOf(lesson))
                                .attr("data-suggested", suggested ? "" : undefined),
                            )
                            .children(
                              ProgressRing(h, lesson),
                              h.span
                                .class("lesson-node-text")
                                .children(
                                  h.span.class("lesson-node-title").children(lesson.title),
                                  h.span
                                    .class("lesson-node-caption")
                                    .children(nodeCaption(lesson, suggested)),
                                ),
                            ),
                        );
                    }),
                  ),
                ),
            ),
          open !== undefined &&
            dialog.portal(h.div)?.children(
              dialog.backdrop(h.div.class("dialog-backdrop")),
              dialog.viewport(h.div.class("dialog-viewport")).children(
                dialog
                  .popup(h.div.class("lesson-dialog"))
                  .attr("data-state", stateOf(open))
                  .children(
                    h.div
                      .class("lesson-dialog-header")
                      .children(
                        dialog
                          .title(h.h2.class("lesson-title"))
                          .children(
                            ...LessonTitle(h, open, open.lessonId === suggestedId, open.title),
                          ),
                        dialog
                          .close(h.button.class("icon-button"))
                          .attr("aria-label", "Fermer")
                          .children(Icon(h, "cross")),
                      ),
                    Meter(h, {
                      key: open.lessonId,
                      props: {
                        value: open.mastered,
                        max: totalOf(open),
                        valueText: describe(open),
                      },
                      view: (meter) =>
                        meter
                          .root(h.div.class("meter"))
                          .children(
                            h.div
                              .class("meter-row")
                              .children(
                                meter.label(h.span.class("meter-label")).children("Maîtrisés"),
                                meter
                                  .value(h.span.class("meter-value"))
                                  .children(`${open.mastered} / ${totalOf(open)}`),
                              ),
                            meter
                              .track(h.div.class("meter-track"))
                              .children(meter.indicator(h.div.class("meter-indicator"))),
                          ),
                    }),
                    LessonFooter(h, open, lessons, (lessonId) =>
                      LessonGraphMessage.ClickedPlayLesson({ lessonId }),
                    ),
                  ),
              ),
            ),
        ),
    });
  },
});
