import type { View } from "@effect/ui";
import type { Html } from "@effect/ui/html";
import type { Face, Introduction } from "@vca2/contracts";
import { FaceView } from "../components/FaceView.ts";
import { tipAnchor } from "../tips/tips.ts";

/**
 * The card that presents a new Concept: its heading names the kind of Fact,
 * then the Fact itself, large, and the subject it belongs to, with its
 * context picture (e.g. the country's flag) beside it. It enters with a
 * short animation, a plain fade when motion is reduced.
 */
export const IntroductionCard = <M>(
  h: Html.H<M>,
  options: {
    readonly introduction: Introduction;
    /** The step's heading, carrying `introduction.heading`. */
    readonly heading: View.Content<M>;
    readonly onContinue: M;
  },
) => {
  const { introduction, heading, onContinue } = options;
  return h.div.class("step").children(
    h.div.class("step-body").children(
      heading,
      // Keyed by Concept, so each new card plays its enter animation.
      h.figure
        .key(introduction.conceptId)
        .class(`intro-card intro-card-${introduction.fact._tag.toLowerCase()}`)
        .attrs(tipAnchor("introduction"))
        .children(
          // The caption names the subject, so the pictures add nothing to read out.
          h.div.class("intro-card-fact").children(FactView(h, introduction.fact)),
          h.figcaption
            .class("intro-card-subject")
            .children(
              introduction.context !== undefined &&
                h.span
                  .class("intro-card-context")
                  .children(FaceView(h, introduction.context, { alt: "" })),
              FaceView(h, introduction.subject, { alt: "" }),
            ),
        ),
    ),
    h.div
      .class("step-footer")
      .children(
        h.button
          .class("button button-primary")
          .attr("type", "button")
          .on("click", onContinue)
          .children("Continuer"),
      ),
  );
};

/** The Fact, large: several languages read best as one chip each. */
const FactView = <M>(h: Html.H<M>, fact: Face) =>
  fact._tag === "Languages"
    ? h.ul
        .class("intro-card-languages")
        .children(...fact.names.map((name) => h.li.class("intro-card-language").children(name)))
    : FaceView(h, fact, { alt: "" });
