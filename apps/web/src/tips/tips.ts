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

/**
 * Lolo's Tips as the app knows them: which ones the Learner has seen (null
 * until loaded from the server, and no Tip shows until then), the Tips
 * requested and waiting their turn, and where the first one's anchor is.
 */
export const TipsState = Schema.Struct({
  seen: Schema.NullOr(Schema.Array(TipId)),
  queue: Schema.Array(TipId),
  /** The anchor of the first Tip in `queue`; null until it is found in the document. */
  anchor: Schema.NullOr(TipAnchorRect),
});
export type TipsState = typeof TipsState.Type;

export const initialTips = (requested: ReadonlyArray<TipId>): TipsState => ({
  seen: null,
  queue: [...requested],
  anchor: null,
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
  return fresh.length === 0 ? state : { ...state, queue: [...state.queue, ...fresh] };
};

/** The Tips seen came from the server: the queue drops those already seen. */
export const loadedSeen = (state: TipsState, seen: ReadonlyArray<TipId>): TipsState => {
  const queue = state.queue.filter((tip) => !seen.includes(tip));
  return { seen, queue, anchor: queue[0] === state.queue[0] ? state.anchor : null };
};

/**
 * The Tip whose turn it is, if any: Lolo's popups wait while there is one.
 * It shows once its anchor is found (see {@link measureTipAnchor}).
 */
export const currentTip = (state: TipsState): TipId | undefined =>
  state.seen === null ? undefined : state.queue[0];

/** "Compris": the current Tip is seen, the next one's turn comes. */
export const markedSeen = (state: TipsState, tip: TipId): TipsState => ({
  seen: [...(state.seen ?? []), tip],
  queue: state.queue.filter((queued) => queued !== tip),
  anchor: null,
});

/** "Ne plus afficher de Tips": every Tip is seen, none is left. */
export const markedAllSeen = (): TipsState => ({ seen: [...tipIds], queue: [], anchor: null });

/**
 * "Revoir les Tips": no Tip is seen any more, each shows again at its moment.
 * The Courses Tip is asked for now: its moment comes back with the Course list.
 */
export const resetSeen = (): TipsState => ({ seen: [], queue: ["courses"], anchor: null });

/** The anchor of `tip` was measured; ignored when it is no longer the current Tip. */
export const measuredAnchor = (
  state: TipsState,
  tip: TipId,
  anchor: TipAnchorRect | null,
): TipsState => (currentTip(state) === tip ? { ...state, anchor } : state);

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

const sameRect = (a: TipAnchorRect | null, b: TipAnchorRect | null) =>
  a === b ||
  (a !== null &&
    b !== null &&
    (Object.keys(a) as Array<keyof TipAnchorRect>).every((key) => a[key] === b[key]));

/**
 * While a Tip is current, finds its anchor in the document and follows it as
 * the page moves (it loads, scrolls or is resized), sending where it is.
 */
export const measureTipAnchor = <M>(
  tip: TipId,
  toMessage: (tip: TipId, anchor: TipAnchorRect | null) => M,
) =>
  Subscription.make("tipAnchor", tip, (tip) => {
    let scrolled = false;
    return Stream.tick("150 millis").pipe(
      Stream.map(() => {
        const anchor = measure(tip, !scrolled);
        // Scrolled once found: measured again next tick, where it landed.
        if (anchor !== null) scrolled = true;
        return anchor;
      }),
      Stream.changesWith(sameRect),
      Stream.map((anchor) => toMessage(tip, anchor)),
    );
  });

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
