import { Html } from "@effect/ui/html";
import { AchievementsUnlockedView } from "../achievements/AchievementsView.ts";
import type {
  ConceptName,
  LessonName,
  RumbleOutcome,
  RumbleResult,
  SessionSummary,
  TipId,
} from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import { Lolo } from "../components/Lolo.ts";
import { LoloScene } from "../components/LoloScene.ts";
import { DailyGoalMetView, DailyGoalView } from "../dailyGoal/DailyGoalView.ts";
import { CourseMeterView } from "../progress/CourseProgressView.ts";
import { plural } from "../progress/lessons.ts";
import { tipAnchor } from "../tips/tips.ts";
import { XpEarnedView } from "../xp/XpView.ts";
import { LeagueClimbView } from "./LeagueClimbView.ts";

const percent = new Intl.NumberFormat("fr-FR", { style: "percent" });

const ConceptList = <M>(
  h: Html.H<M>,
  options: {
    readonly id: string;
    readonly heading: string;
    readonly concepts: ReadonlyArray<ConceptName>;
    readonly empty: string;
    readonly mastered?: boolean;
  },
) =>
  h.section
    .class("summary-section")
    .attr("aria-labelledby", options.id)
    .children(
      h.h2.class("section-heading").attr("id", options.id).children(options.heading),
      options.concepts.length === 0
        ? h.p.class("summary-empty").children(options.empty)
        : h.ul
            .class("concept-list")
            .attr("data-mastered", options.mastered ? "" : undefined)
            .children(
              ...options.concepts.map((concept, index) =>
                h.li
                  .key(concept.conceptId)
                  .class("concept")
                  // Staggers the celebration of newly Mastered Concepts.
                  .attr("style", `--index:${index}`)
                  .children(options.mastered && Icon(h, "star"), concept.name),
              ),
            ),
    );

/** Lessons whose state changed in this Session; shown only when there are some. */
const LessonList = <M>(
  h: Html.H<M>,
  options: {
    readonly id: string;
    readonly heading: string;
    readonly lessons: ReadonlyArray<LessonName>;
    readonly icon: Parameters<typeof Icon>[1];
    /** The Tip this list is the anchor of, if any. */
    readonly tip?: TipId;
  },
) =>
  options.lessons.length > 0 &&
  h.section
    .class("summary-section")
    .attr("aria-labelledby", options.id)
    .attrs(options.tip === undefined ? {} : tipAnchor(options.tip))
    .children(
      h.h2.class("section-heading").attr("id", options.id).children(options.heading),
      h.ul
        .class("concept-list")
        .children(
          ...options.lessons.map((lesson) =>
            h.li
              .key(lesson.lessonId)
              .class("concept")
              .children(Icon(h, options.icon), lesson.title),
          ),
        ),
    );

/** Lolo at the end of a Session: confetti for a perfect one, proud of any other. */
const SummaryLolo = <M>(h: Html.H<M>, summary: SessionSummary) =>
  summary.firstTry.accuracy === 100
    ? LoloScene(h, { scene: "perfect-session" })
    : Lolo(h, { expression: "proud" });

/** How each Rumble outcome reads in the summary: its title, and the line under its count. */
const rumbleCopy: Record<RumbleOutcome, { readonly title: string; readonly detail: string }> = {
  PerfectClear: {
    title: "Rumble parfait !",
    detail: "Rumble bouclé sans perdre une seule vie.",
  },
  Clear: {
    title: "Rumble bouclé !",
    detail: "Rumble bouclé avec au moins une vie en réserve.",
  },
  OutOfLives: {
    title: "Plus de vies !",
    detail:
      "Tu as perdu toutes tes vies avant la fin : ce Rumble ne compte pas pour ton objectif du jour.",
  },
  Quit: {
    title: "Rumble abandonné",
    detail:
      "Tu as quitté le Rumble avant la fin : tes bonnes réponses te rapportent leurs XP, mais il ne compte pas pour ton objectif du jour.",
  },
};

/** The summary's title: how a Rumble ended, or a Session finished. */
const titleOf = (rumble: RumbleResult | undefined) =>
  rumble === undefined ? "Session terminée" : rumbleCopy[rumble.outcome].title;

/**
 * How a Rumble went: the right answers out of its length, and whether it was
 * Cleared, perfectly or not. One that ran out of Lives or was quit says why it doesn't
 * count toward the Daily goal; one that set the Course's best says so.
 */
const RumbleResultView = <M>(h: Html.H<M>, rumble: RumbleResult) =>
  h.section
    .class("summary-accuracy")
    .attr("aria-labelledby", "summary-rumble-heading")
    .children(
      h.h2
        .class("section-heading")
        .attr("id", "summary-rumble-heading")
        .children("Bonnes réponses"),
      h.p
        .class("summary-accuracy-value")
        .children(`${rumble.correct}\u202f/\u202f${rumble.length}`),
      h.p.class("summary-accuracy-detail").children(rumbleCopy[rumble.outcome].detail),
      rumble.newBest &&
        h.p.class("summary-rumble-best").children(Icon(h, "star"), "Nouveau record !"),
    );

/**
 * The end of a Session: the Daily goal (celebrated when this Session met it),
 * first-try accuracy (for a Rumble, how it went), the XP earned, the League place, the Achievements unlocked, the Lessons
 * Completed and opened, the Concepts introduced, the Concepts newly Mastered
 * and how far the Learner is in the Course.
 */
export const SummaryView = <M>(
  h: Html.H<M>,
  summary: SessionSummary,
  title: ReturnType<typeof Html.ref<"h1">>,
) => {
  const { correct, total, accuracy } = summary.firstTry;
  return h.div.class("summary-body").children(
    SummaryLolo(h, summary),
    h.h1.ref(title).class("title").attr("tabindex", "-1").children(titleOf(summary.rumble)),
    summary.dailyGoalJustMet
      ? DailyGoalMetView(h, summary.courseProgress.dailyGoal).attrs(tipAnchor("streak"))
      : DailyGoalView(h, summary.courseProgress.dailyGoal),
    summary.rumble !== undefined
      ? RumbleResultView(h, summary.rumble)
      : h.section
          .class("summary-accuracy")
          .attr("aria-labelledby", "summary-accuracy-heading")
          .children(
            h.h2
              .class("section-heading")
              .attr("id", "summary-accuracy-heading")
              .children("Réussite du premier coup"),
            h.p.class("summary-accuracy-value").children(percent.format(accuracy / 100)),
            h.p
              .class("summary-accuracy-detail")
              .children(
                `${correct} ${plural(correct, "bonne réponse", "bonnes réponses")} sur ${total}`,
              ),
          ),
    XpEarnedView(h, summary).attrs(tipAnchor("xp")),
    LeagueClimbView(h, summary),
    AchievementsUnlockedView(h, summary.achievementsUnlocked),
    LessonList(h, {
      id: "summary-completed-heading",
      heading: plural(summary.lessonsCompleted.length, "Leçon terminée", "Leçons terminées"),
      lessons: summary.lessonsCompleted,
      icon: "check",
      tip: "account",
    }),
    LessonList(h, {
      id: "summary-opened-heading",
      heading: plural(summary.lessonsOpened.length, "Leçon débloquée", "Leçons débloquées"),
      lessons: summary.lessonsOpened,
      icon: "arrow-right",
    }),
    ConceptList(h, {
      id: "summary-mastered-heading",
      heading: "Maîtrisés dans cette session",
      concepts: summary.newlyMastered,
      empty: "Aucun pour cette fois. Continue à t’entraîner : la maîtrise vient avec les sessions.",
      mastered: true,
    }),
    ConceptList(h, {
      id: "summary-introduced-heading",
      heading: "Découverts dans cette session",
      concepts: summary.introduced,
      empty: "Rien de nouveau : cette session a servi à t’entraîner sur ce que tu as déjà vu.",
    }),
    CourseMeterView(h, summary.courseProgress),
  );
};
