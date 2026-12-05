import { Effect, Random, Schema } from "effect";
import type { LoloExpression } from "../components/Lolo.ts";

/** The moments Lolo pops up for. */
export const LoloMoment = Schema.Literals([
  "rightRun",
  "wrongRun",
  "perfectSession",
  "dailyGoalMet",
  "streakUp",
  "achievement",
]);
export type LoloMoment = typeof LoloMoment.Type;

/**
 * A moment that just happened, with its number: the answers in a row for a
 * run, the Streak's days for a Streak up, 0 when the moment has none; and,
 * for an Achievement unlocked, its title.
 */
export const LoloCue = Schema.Struct({
  moment: LoloMoment,
  count: Schema.Int,
  title: Schema.optionalKey(Schema.String),
});
export type LoloCue = typeof LoloCue.Type;

/** What Lolo says, ready to show. */
export const LoloLine = Schema.Struct({ moment: LoloMoment, line: Schema.String });
export type LoloLine = typeof LoloLine.Type;

type Line = (count: number, title: string) => string;

/** Before `?`, `!` and `:` French takes a narrow no-break space. */
const nnbsp = " ";

const moments: Record<
  LoloMoment,
  { readonly expression: LoloExpression; readonly lines: readonly [Line, ...Array<Line>] }
> = {
  rightRun: {
    expression: "happy",
    lines: [
      (n) => `${n} d’affilée${nnbsp}! Tu caches un prof dans ta poche${nnbsp}?`,
      () => `Arrête, tu vas me faire rougir les branchies${nnbsp}!`,
      (n) => `${n} bonnes réponses de suite. Je préviens la presse.`,
      () => `Tu es en feu${nnbsp}! Heureusement que je vis dans l’eau.`,
      () => `Encore juste${nnbsp}! Je commence à me sentir un peu inutile, là.`,
    ],
  },
  wrongRun: {
    expression: "shocked",
    lines: [
      (n) => `${n} erreurs${nnbsp}?! Je m’évanouis… Non, je reviens. On continue ensemble${nnbsp}!`,
      () => `Drame absolu${nnbsp}! … Bon, en vrai, c’est comme ça qu’on apprend.`,
      () => `Respire. Moi, je respire par les branchies, et ça m’aide beaucoup.`,
      () => `Les erreurs, c’est de l’entraînement déguisé. Très bien déguisé, d’accord.`,
      () => `Aïe aïe aïe… Même les génies se trompent. Surtout eux, en fait.`,
    ],
  },
  perfectSession: {
    expression: "celebrating",
    lines: [
      () => `Sans faute${nnbsp}! Je pleure. De joie. Dans mon bocal.`,
      () => `100${nnbsp}%${nnbsp}! Je vais encadrer cette session.`,
      () =>
        `Parfait${nnbsp}! Même moi, je n’aurais pas fait mieux. Et je suis un axolotl très cultivé.`,
      () => `Zéro erreur. Je suis sans voix… enfin, presque.`,
    ],
  },
  dailyGoalMet: {
    expression: "celebrating",
    lines: [
      () => `Objectif du jour atteint${nnbsp}! Tu peux te reposer. Ou continuer, je ne juge pas.`,
      () => `Objectif du jour${nnbsp}: validé${nnbsp}! Je fais la danse de l’axolotl.`,
      () => `Mission du jour accomplie. Je suis fier de toi${nnbsp}!`,
    ],
  },
  streakUp: {
    expression: "happy",
    lines: [
      (n) => `${n} jours de suite${nnbsp}! Ta série grandit, et moi je fonds.`,
      (n) => `Plus régulière qu’une marée, ta série de ${n} jours${nnbsp}!`,
      (n) => `${n} jours d’affilée${nnbsp}! Reviens demain, sinon je boude. Un peu.`,
    ],
  },
  achievement: {
    expression: "celebrating",
    lines: [
      (_, title) =>
        `Succès débloqué${nnbsp}: « ${title} »${nnbsp}! Je sors les confettis waterproof.`,
      (_, title) =>
        `« ${title} »${nnbsp}! Je l’accroche au mur de mon bocal, à côté de mes plus beaux cailloux.`,
      (_, title) =>
        `Nouveau succès${nnbsp}: « ${title} ». J’en ai les branchies qui frétillent${nnbsp}!`,
      (_, title) => `« ${title} », débloqué${nnbsp}! Je ne pleure pas, c’est l’eau de mon bocal.`,
    ],
  },
};

/** How Lolo looks at a moment. */
export const expressionOf = (moment: LoloMoment): LoloExpression => moments[moment].expression;

/** One line per cue, picked at random among the moment's lines. */
export const pickLines = (cues: ReadonlyArray<LoloCue>) =>
  Effect.forEach(cues, ({ moment, count, title = "" }) =>
    Random.choice(moments[moment].lines).pipe(
      Effect.map((line): LoloLine => ({ moment, line: line(count, title) })),
    ),
  );

/** A run of right answers worth a popup: at 3, then every 5 more (8, 13, …). */
export const isRightRunMilestone = (inARow: number) => inARow >= 3 && (inARow - 3) % 5 === 0;

/** A run of mistakes worth a popup: at 3, then every 3 more. */
export const isWrongRunMilestone = (inARow: number) => inARow >= 3 && inARow % 3 === 0;
