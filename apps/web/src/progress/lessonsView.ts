import { Command } from "@effect/ui";
import { Effect, Schema } from "effect";

/**
 * How the Course page shows its Lessons: as the graph of their Prerequisites,
 * as a list, or, for Flags & capitals, as the Knowledge map.
 */
export const LessonsView = Schema.Literals(["graph", "list", "map"]);
export type LessonsView = typeof LessonsView.Type;

const storageKey = "vca2.lessonsView";

/** The way the Learner last chose to see Lessons on this device; the graph at first. */
export const loadLessonsView = (storage: Storage = localStorage): LessonsView => {
  try {
    const stored = storage.getItem(storageKey);
    return stored === "list" || stored === "map" ? stored : "graph";
  } catch {
    return "graph";
  }
};

/** Remembers on this device how the Learner chose to see Lessons, for every Course. */
export class SaveLessonsView extends Command.Service<SaveLessonsView>()(
  "progress/SaveLessonsView",
  { args: { view: LessonsView } },
) {
  static readonly layer = this.toLayer(({ view }) =>
    Effect.sync(() => {
      try {
        localStorage.setItem(storageKey, view);
      } catch {
        // Storage full or blocked: the choice lasts until the page closes.
      }
    }),
  );
}
