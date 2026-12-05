import type { Html } from "@effect/ui/html";
import type { RunMilestone } from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import "./RunMeter.css";

/** How hot the Run meter looks: from 0 (cold) to 3, at a Run of 3, 5 and 10 or more. */
const heatOf = (run: number) => (run >= 10 ? 3 : run >= 5 ? 2 : run >= 3 ? 1 : 0);

/** The Run a milestone sound plays as written; longer Runs play it higher. */
const writtenPitchRun = 3;

/** Past two octaves up, the chord turns shrill: longer Runs play it there. */
const highestPitch = 24;

/**
 * How many semitones higher the sound of a Run milestone plays: it keeps
 * rising with the Run, 5 semitones each time the Run doubles, so a Run of 10
 * plays about 9 higher than a Run of 3, and a Run of 20 about 14.
 */
export const milestonePitch = ({ run }: RunMilestone) =>
  Math.min(highestPitch, Math.max(0, 5 * Math.log2(run / writtenPitchRun)));

/**
 * The Run in the Session header: a flame and a count that heat up as the Run
 * grows. A milestone the last answer reached flares it with a "🔥 x5 +5 XP"
 * beat, hidden from screen readers: the feedback announces it.
 */
export const RunMeter = <M>(
  h: Html.H<M>,
  run: number,
  milestone: RunMilestone | null,
  answerKey: string,
) =>
  h.div
    .class("run-meter")
    .attr("data-heat", String(heatOf(run)))
    .children(
      milestone !== null &&
        h.span
          // Keyed, so each beat mounts and plays afresh.
          .key(`run-beat-${answerKey}`)
          .class("run-beat")
          .attr("aria-hidden", "true")
          .children(`🔥 x${milestone.run} +${milestone.bonus} XP`),
      Icon(h, "flame"),
      // Keyed by the Run, so the count mounts and pops each time it changes.
      h.span.key(`run-${run}`).class("run-count").attr("aria-hidden", "true").children(String(run)),
      h.span
        .class("visually-hidden")
        .children(`${run} bonne${run > 1 ? "s" : ""} réponse${run > 1 ? "s" : ""} d’affilée`),
    );
