import type { View } from "@effect/ui";
import type { Html } from "@effect/ui/html";
import { Meter } from "@effect/ui-kit";
import type { LessonProgress } from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import { countsLine, describe, playLabel, stateOf, totalOf, waitingFor } from "./lessons.ts";

/**
 * What a Lesson's heading holds, around its `title`: a lock while it is
 * Locked, then a badge for Locked, Completed or the one to play next. With
 * `touchable`, the Locked badge is a button, so the keyboard reaches the
 * touch its card reacts to.
 */
export const LessonTitle = <M, T>(
  h: Html.H<M>,
  lesson: LessonProgress,
  suggested: boolean,
  title: T,
  touchable = false,
) => {
  const state = stateOf(lesson);
  return [
    state === "locked" &&
      h.span.class("lesson-lock").attr("aria-hidden", "true").children(Icon(h, "lock")),
    title,
    state === "locked" &&
      (touchable
        ? // Its click reaches the card's touch area.
          h.button
            .class("lesson-badge")
            .attr("type", "button")
            .attr("aria-label", `Verrouillée : ${lesson.title}`)
            .children("Verrouillée")
        : h.span.class("lesson-badge").children("Verrouillée")),
    state === "completed" &&
      h.span.class("lesson-badge lesson-badge-completed").children("Terminée"),
    suggested && h.span.class("lesson-badge").children("Conseillée"),
  ];
};

/** Under a Lesson's meter: what a Locked one waits for, or the counts. */
export const LessonStatusLine = <M>(
  h: Html.H<M>,
  lesson: LessonProgress,
  lessons: ReadonlyArray<LessonProgress>,
) =>
  stateOf(lesson) === "locked"
    ? h.p.class("lesson-waiting").children(waitingFor(lesson, lessons))
    : h.p.class("lesson-counts").children(countsLine(lesson));

/** What a Lesson's card can do, each given its message: show its Concepts, and play it unless it is Locked. */
export interface LessonActions<M> {
  readonly onOpen?: ((lessonId: string) => M) | undefined;
  readonly onPlay?: ((lessonId: string) => M) | undefined;
}

/**
 * A Lesson's buttons, side by side: "Voir les concepts", Locked or not, then
 * the one that starts a Session in it while it isn't Locked.
 */
export const LessonButtons = <M>(
  h: Html.H<M>,
  lesson: LessonProgress,
  { onOpen, onPlay }: LessonActions<M>,
) => {
  const locked = stateOf(lesson) === "locked";
  const label = playLabel(lesson);
  return h.div.class("lesson-actions").children(
    onOpen !== undefined &&
      h.button
        .class("button button-concepts")
        .attr("type", "button")
        .attr("aria-label", `Voir les concepts : ${lesson.title}`)
        .on("click", onOpen(lesson.lessonId))
        .children("Voir les concepts"),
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

/** Under a Lesson's meter: its status line, then its buttons. */
export const LessonFooter = <M>(
  h: Html.H<M>,
  lesson: LessonProgress,
  lessons: ReadonlyArray<LessonProgress>,
  actions: LessonActions<M>,
) =>
  h.div
    .class("lesson-footer")
    .children(LessonStatusLine(h, lesson, lessons), LessonButtons(h, lesson, actions));

/**
 * A Lesson's meter: how many of its Concepts are Mastered, named by `label`,
 * such as the Lesson's title in its heading.
 */
export const LessonMeter = <M, L extends View.Content<M, never>>(
  h: Html.H<M>,
  lesson: LessonProgress,
  label: (meterLabel: Html.Element<M, never, Html.EventsOf<"span">, HTMLSpanElement, "span">) => L,
) =>
  Meter(h, {
    key: lesson.lessonId,
    props: { value: lesson.mastered, max: totalOf(lesson), valueText: describe(lesson) },
    view: (meter) =>
      meter
        .root(h.div.class("meter"))
        .children(
          h.div
            .class("meter-row")
            .children(
              label(meter.label(h.span.class("meter-label"))),
              meter
                .value(h.span.class("meter-value"))
                .children(`${lesson.mastered} / ${totalOf(lesson)}`),
            ),
          meter
            .track(h.div.class("meter-track"))
            .children(meter.indicator(h.div.class("meter-indicator"))),
        ),
  });
