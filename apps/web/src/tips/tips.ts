import { Command, Subscription } from "@effect/ui";
import { Api, TipId, tipIds } from "@vca2/contracts";
import { Effect, Schema, Stream } from "effect";
import { HttpApiClient } from "effect/http-api";

/** Before `?`, `!` and `:` French takes a narrow no-break space. */
const nnbsp = " ";

/** What Lolo says for each Tip of the catalogue. */
export const tipLines: Record<TipId, string> = {
  courses: `Salut, moi c’est Lolo${nnbsp}! Choisis un cours ici, je t’accompagne.`,
  lessons: `Un cours se découpe en leçons. Choisis-en une pour lancer une session${nnbsp}: quelques notions à la fois.`,
  locked: `Cette leçon est verrouillée${nnbsp}: termine d’abord celles qu’elle attend.`,
  "weak-spots": `Points faibles fait réviser les notions où tu hésites encore, les plus fragiles d’abord.`,
  rumble: `Bienvenue dans le Rumble${nnbsp}! Chaque erreur te coûte une vie, et rien ne revient. Va au bout avec au moins une vie pour le boucler.`,
  introduction: `Nouvelle notion${nnbsp}! Regarde bien cette carte, je te la demande juste après.`,
  retry: `Pas grave${nnbsp}! Cet exercice reviendra avant la fin de la session.`,
  "recall-game": `Cette fois, pas de choix proposés${nnbsp}: c’est à toi de retrouver la réponse.`,
  xp: `Chaque bonne réponse rapporte de l’XP. Une session parfaite, encore plus${nnbsp}!`,
  "daily-goal": `Voici ton objectif du jour${nnbsp}: quelques sessions par jour suffisent.`,
  streak: `Ta série monte${nnbsp}! Atteins ton objectif chaque jour pour la faire grandir.`,
  achievements: `Ton premier succès${nnbsp}! Retrouve-les tous avec le bouton Mes succès.`,
  league: `Chaque semaine, ta ligue classe l’XP gagnée. Les premiers montent de division${nnbsp}!`,
  account: `Crée un compte pour ne pas perdre ta progression, et la retrouver sur tous tes appareils.`,
};

/**
 * The attribute that marks the element a Tip explains: put it on that element
 * with `.attrs(tipAnchor("lessons"))`. Any screen or child component may hold
 * an anchor: the overlay finds it in the document.
 */
export const tipAnchor = (tip: TipId) => ({ "data-tip-anchor": tip });

/** Where the anchor sits in the viewport, clamped to it, with the viewport's size. */
export const TipAnchorRect = Schema.Struct({
  top: Schema.Number,
  left: Schema.Number,
  width: Schema.Number,
  height: Schema.Number,
  viewportWidth: Schema.Number,
  viewportHeight: Schema.Number,
});
export type TipAnchorRect = typeof TipAnchorRect.Type;

/** A Tip on screen, and where its anchor is. */
export const ShownTip = Schema.Struct({ tip: TipId, anchor: TipAnchorRect });
export type ShownTip = typeof ShownTip.Type;

/**
 * Lolo's Tips as the app knows them: which ones the Learner has seen (null
 * until loaded from the server, and no Tip shows until then), the Tips
 * requested and waiting their turn, and the one on screen.
 */
export const TipsState = Schema.Struct({
  seen: Schema.NullOr(Schema.Array(TipId)),
  queue: Schema.Array(TipId),
  /**
   * The Tip on screen: the first in `queue` whose anchor is in the document.
   * A Tip whose anchor is elsewhere keeps its place and lets the next ones by.
   */
  shown: Schema.NullOr(ShownTip),
  /** Whether the document was searched for the queue's anchors since it last changed. */
  searched: Schema.Boolean,
});
export type TipsState = typeof TipsState.Type;

/** The Tips asked for when the app opens: the Course list is the first screen. */
export const openingTips: ReadonlyArray<TipId> = ["courses"];

export const initialTips = (requested: ReadonlyArray<TipId>): TipsState => ({
  seen: null,
  queue: [...requested],
  shown: null,
  searched: false,
});

/**
 * Asks for Tips, the moment they explain has come: each joins the queue
 * unless it was seen or is waiting already. A Tip the page is reloaded
 * before the Learner closes is asked for again next time.
 */
export const requestTips = (state: TipsState, tips: ReadonlyArray<TipId>): TipsState => {
  const fresh = tips.filter(
    (tip, index) =>
      !state.queue.includes(tip) && !state.seen?.includes(tip) && tips.indexOf(tip) === index,
  );
  return fresh.length === 0
    ? state
    : { ...state, queue: [...state.queue, ...fresh], searched: false };
};

/** The Tips seen came from the server: the queue drops those already seen. */
export const loadedSeen = (state: TipsState, seen: ReadonlyArray<TipId>): TipsState => {
  const queue = state.queue.filter((tip) => !seen.includes(tip));
  return { seen, queue, shown: null, searched: false };
};

/** The Tips whose anchors are looked for in the document: none until the Tips seen are loaded. */
export const tipsToFind = (state: TipsState): ReadonlyArray<TipId> =>
  state.seen === null ? [] : state.queue;

/** The Tip on screen, if any. */
export const shownTip = (state: TipsState): ShownTip | undefined => state.shown ?? undefined;

/**
 * Whether Lolo's popups wait: while a Tip is on screen, or may be about to
 * be (its queue not searched yet). A Tip whose anchor isn't there holds
 * nothing back.
 */
export const popupsWait = (state: TipsState): boolean =>
  state.shown !== null || (state.seen !== null && state.queue.length > 0 && !state.searched);

/** "Compris": the Tip is seen, the next one's turn comes. */
export const markedSeen = (state: TipsState, tip: TipId): TipsState => ({
  seen: [...(state.seen ?? []), tip],
  queue: state.queue.filter((queued) => queued !== tip),
  shown: null,
  searched: false,
});

/** "Ne plus afficher de Tips": every Tip is seen, none is left. */
export const markedAllSeen = (): TipsState => ({
  seen: [...tipIds],
  queue: [],
  shown: null,
  searched: true,
});

/**
 * "Revoir les Tips": no Tip is seen any more, each shows again at its moment.
 * The opening Tips are asked for now: their moment comes back with the Course list.
 */
export const resetSeen = (): TipsState => ({
  seen: [],
  queue: [...openingTips],
  shown: null,
  searched: false,
});

/** The queue's anchors were searched; a Tip no longer queued is ignored. */
export const measuredAnchor = (state: TipsState, shown: ShownTip | null): TipsState =>
  shown !== null && !state.queue.includes(shown.tip) ? state : { ...state, shown, searched: true };

/**
 * The anchor of a Tip in the document, scrolled into view the first time,
 * clamped to the viewport; null when no element holds it.
 */
const measure = (tip: TipId, scroll: boolean): TipAnchorRect | null => {
  const element = document.querySelector(`[data-tip-anchor="${tip}"]`);
  if (element === null) return null;
  if (scroll) element.scrollIntoView({ block: "center" });
  const rect = element.getBoundingClientRect();
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const top = Math.max(0, rect.top);
  const left = Math.max(0, rect.left);
  return {
    top,
    left,
    width: Math.max(0, Math.min(rect.right, viewportWidth) - left),
    height: Math.max(0, Math.min(rect.bottom, viewportHeight) - top),
    viewportWidth,
    viewportHeight,
  };
};

const sameShown = (a: ShownTip | null, b: ShownTip | null) =>
  a === b ||
  (a !== null &&
    b !== null &&
    a.tip === b.tip &&
    (Object.keys(a.anchor) as Array<keyof TipAnchorRect>).every(
      (key) => a.anchor[key] === b.anchor[key],
    ));

/**
 * While Tips are queued, finds the first one whose anchor is in the document
 * and follows that anchor as the page moves (it loads, scrolls or is
 * resized), sending which Tip it is and where, or null when no anchor is there.
 */
export const measureTipAnchors = <M>(
  tips: ReadonlyArray<TipId>,
  toMessage: (shown: ShownTip | null) => M,
) =>
  Subscription.make("tipAnchors", tips.join(" "), (key) => {
    const queue = key.split(" ") as Array<TipId>;
    const scrolled = new Set<TipId>();
    return Stream.tick("150 millis").pipe(
      Stream.map((): ShownTip | null => {
        for (const tip of queue) {
          const anchor = measure(tip, !scrolled.has(tip));
          // Scrolled once found: measured again next tick, where it landed.
          if (anchor !== null) {
            scrolled.add(tip);
            return { tip, anchor };
          }
        }
        return null;
      }),
      Stream.changesWith(sameShown),
      Stream.map(toMessage),
    );
  });

/** Loads the Tips the Learner has seen; null when that fails. */
export class LoadTipsSeen extends Command.Service<LoadTipsSeen>()("tips/LoadTipsSeen", {
  args: { learnerId: Schema.String },
  success: Schema.NullOr(Schema.Array(TipId)),
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ learnerId }) =>
        client.tips.seen({ params: { learnerId } }).pipe(Effect.orElseSucceed(() => null));
    }),
  );
}

/** Tells the server the Learner saw a Tip; a failure only means it may show again. */
export class MarkTipSeen extends Command.Service<MarkTipSeen>()("tips/MarkTipSeen", {
  args: { learnerId: Schema.String, tip: TipId },
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ learnerId, tip }) =>
        client.tips.markSeen({ params: { learnerId, tipId: tip } }).pipe(Effect.ignore);
    }),
  );
}

/** Tells the server the Learner turned every Tip off. */
export class MarkAllTipsSeen extends Command.Service<MarkAllTipsSeen>()("tips/MarkAllTipsSeen", {
  args: { learnerId: Schema.String },
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ learnerId }) =>
        client.tips.markAllSeen({ params: { learnerId } }).pipe(Effect.ignore);
    }),
  );
}

/** Tells the server the Learner wants to see every Tip again. */
export class ResetTips extends Command.Service<ResetTips>()("tips/ResetTips", {
  args: { learnerId: Schema.String },
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ learnerId }) => client.tips.reset({ params: { learnerId } }).pipe(Effect.ignore);
    }),
  );
}
