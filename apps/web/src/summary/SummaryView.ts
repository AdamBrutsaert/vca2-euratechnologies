import { Html } from "@effect/ui/html";
import { AchievementsUnlockedView } from "../achievements/AchievementsView.ts";
import type { ConceptName, LessonName, SessionSummary, TipId } from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import { Lolo, type LoloExpression } from "../components/Lolo.ts";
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

/** How Lolo takes the Session: the better the first tries, the happier. */
const loloFor = (summary: SessionSummary): LoloExpression => {
  const { accuracy } = summary.firstTry;
  if (accuracy === 100 || summary.dailyGoalJustMet) return "celebrating";
  if (accuracy >= 70) return "happy";
  if (accuracy >= 40) return "thinking";
  return "sad";
};

/**
 * The end of a Session: the Daily goal (celebrated when this Session met it),
 * first-try accuracy, the XP earned, the League place, the Achievements unlocked, the Lessons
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
    Lolo(h, { expression: loloFor(summary) }),
    h.h1.ref(title).class("title").attr("tabindex", "-1").children("Session terminée"),
    summary.dailyGoalJustMet
      ? DailyGoalMetView(h, summary.courseProgress.dailyGoal).attrs(tipAnchor("streak"))
      : DailyGoalView(h, summary.courseProgress.dailyGoal),
    h.section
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
