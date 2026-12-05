import type { View } from "@effect/ui";
import type { Html } from "@effect/ui/html";
import type { ConceptProgress, ConceptProgressStatus } from "@vca2/contracts";
import { FaceView } from "../components/FaceView.ts";

export const statusLabels: Record<ConceptProgressStatus, string> = {
  Mastered: "Maîtrisé",
  InProgress: "En cours",
  Unseen: "À découvrir",
};

/** What a Concept's row can add: where the Concept sits, and a button under it. */
export interface ConceptItemExtras<M> {
  /** Unique among the rows of its list; the Concept ID when omitted. */
  readonly key?: string;
  /** Where the Concept sits, e.g. "Pays du monde · Europe de l'Ouest". */
  readonly where?: string;
  readonly action?: View.Content<M>;
}

/**
 * One Concept in a list: its Fact, name, status and Description once the
 * Learner has had its Introduction; until then a placeholder that gives
 * nothing away.
 */
export const ConceptItem = <M>(
  h: Html.H<M>,
  concept: ConceptProgress,
  { key = concept.conceptId, where, action }: ConceptItemExtras<M> = {},
) => {
  const item = h.li.key(key).class("concept-item").attr("data-status", concept.status);
  return concept.status === "Unseen"
    ? item.children(
        h.div.class("concept-fact").attr("aria-hidden", "true").children("?"),
        h.div
          .class("concept-text")
          .children(h.h3.class("concept-name").children(statusLabels.Unseen)),
      )
    : item.children(
        // The name says what it is, so the picture adds nothing to read out.
        h.div.class("concept-fact").children(FaceView(h, concept.fact, { alt: "" })),
        h.div
          .class("concept-text")
          .children(
            h.h3.class("concept-name").children(concept.name),
            where !== undefined && h.p.class("concept-where").children(where),
            h.p.class("concept-status").children(statusLabels[concept.status]),
            h.p.class("concept-description").children(concept.description),
            action,
          ),
      );
};
