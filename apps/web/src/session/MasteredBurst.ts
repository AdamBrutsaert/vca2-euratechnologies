import type { Html } from "@effect/ui/html";
import type { Feedback } from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import { Lolo } from "../components/Lolo.ts";
import "./MasteredBurst.css";

/** How long the burst stays over the feedback before it goes by itself. */
export const masteredBurstDuration = "1200 millis";

/** The Concepts an answer made Mastered, by name: the burst lists them all. */
export const masteredNames = (feedback: Feedback): ReadonlyArray<string> =>
  feedback.masteryChanges.filter((change) => change.became === "Mastered").map((c) => c.name);

/** Where the stars fly out to, as angles in degrees around the centre. */
const stars = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * The star burst plus Lolo over the feedback panel when an answer makes
 * Concepts Mastered. It never takes a click, so Continue stays usable. It is
 * hidden from screen readers: the feedback's live region announces the same
 * Concepts.
 */
export const MasteredBurst = <M>(h: Html.H<M>, key: string, names: ReadonlyArray<string>) =>
  h.div
    // Keyed, so each burst mounts and plays afresh.
    .key(`mastered-burst-${key}`)
    .class("mastered-burst")
    .attr("aria-hidden", "true")
    .children(
      h.div
        .class("mastered-burst-stars")
        .children(
          ...stars.map((angle, index) =>
            h.span
              .class("mastered-burst-star")
              .attr("style", `--angle:${angle}deg;--star:${index}`)
              .children(Icon(h, "star")),
          ),
        ),
      Lolo(h, { expression: "celebrating", size: "small" }),
      h.div
        .class("mastered-burst-text")
        .children(
          h.p
            .class("mastered-burst-title")
            .children(names.length > 1 ? "Maîtrisés !" : "Maîtrisé !"),
          ...names.map((name) => h.p.class("mastered-burst-name").children(name)),
        ),
    );
