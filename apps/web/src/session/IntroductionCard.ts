import type { View } from "@effect/ui";
import type { Html } from "@effect/ui/html";
import type { Introduction } from "@vca2/contracts";
import { FaceView } from "../components/FaceView.ts";
import { tipAnchor } from "../tips/tips.ts";

/**
 * The card that presents a new Concept: its heading names the kind of Fact,
 * then the Fact itself, large, and the subject it belongs to, with its
 * context picture (e.g. the country's flag) beside it, then the Concept's
 * Description when there is one. It enters with a short animation, a plain
 * fade when motion is reduced.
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
          h.div.class("intro-card-fact").children(FaceView(h, introduction.fact, { alt: "" })),
          h.figcaption
            .class("intro-card-subject")
            .children(
              introduction.context !== undefined &&
                h.span
                  .class("intro-card-context")
                  .children(FaceView(h, introduction.context, { alt: "" })),
              FaceView(h, introduction.subject, { alt: "" }),
            ),
          // Inside the figure, so screen readers read it out with the card.
          introduction.description !== undefined &&
            h.p.class("intro-card-description").children(introduction.description),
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
