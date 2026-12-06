import { Command, Component, Subscription, UiSchema, UiStruct } from "@effect/ui";
import { Html, HtmlCommand, HtmlSubscription } from "@effect/ui/html";
import {
  AchievementListing,
  AchievementState,
  Api,
  CourseListing,
  CourseProgress,
  DailyGoal,
  Division,
  LeagueStatus,
  MetConcept,
  SessionKind,
  SessionSummary,
  TipId,
} from "@vca2/contracts";
import { Effect, Schema, Stream } from "effect";
import { HttpApiClient } from "effect/http-api";
import { AchievementCard } from "./achievements/AchievementCard.ts";
import { AchievementsView, unlockedCount } from "./achievements/AchievementsView.ts";
import { Account, AccountState, loadAccount, ResetLink } from "./account/Account.ts";
import { courseTags, filterCourses } from "./courses/courseFilter.ts";
import { type ConceptResults, CourseGridView } from "./courses/CourseGridView.ts";
import { CourseBadge, courseTheme } from "./courses/courseLook.ts";
import { Icon } from "./components/Icon.ts";
import { Lolo, type LoloExpression } from "./components/Lolo.ts";
import { greetingScene, LoloScene } from "./components/LoloScene.ts";
import { RewardBar } from "./components/RewardBar.ts";
import { RewardIcon } from "./components/RewardIcon.ts";
import { LoloPopup, loloPopupDuration, LoloPopupState } from "./components/LoloPopup.ts";
import { LoloCue, LoloLine, pickLines } from "./lolo/lines.ts";
import { divisionNames, LeagueView } from "./league/LeagueView.ts";
import { browserTimeZone, forgetLearnerId } from "./learner.ts";
import { bestRumbleText } from "./session/bestRumble.ts";
import { CourseProgressView } from "./progress/CourseProgressView.ts";
import { LessonGraph } from "./progress/LessonGraph.ts";
import { LessonOpening, lessonOpeningSequence } from "./progress/lessonOpening.ts";
import { LessonPageView } from "./progress/LessonPageView.ts";
import { plural, playLabel, stateOf } from "./progress/lessons.ts";
import { LessonsView, SaveLessonsView } from "./progress/lessonsView.ts";
import { searchConcepts } from "./search/conceptSearch.ts";
import { Session } from "./session/Session.ts";
import { MuteToggle, PlaySound, playSound, SaveMuted } from "./sound.ts";
import { SummaryView } from "./summary/SummaryView.ts";
import { enteredPromotion } from "./summary/LeagueClimbView.ts";
import { TipOverlay } from "./tips/TipOverlay.ts";
import {
  initialTips,
  loadedSeen,
  LoadTipsSeen,
  MarkAllTipsSeen,
  markedAllSeen,
  markedSeen,
  MarkTipSeen,
  measuredAnchor,
  measureTipAnchors,
  openingTips,
  popupsWait,
  requestTips,
  ResetTips,
  resetSeen,
  ShownTip,
  shownTip,
  tipAnchor,
  tipsToFind,
  TipsState,
} from "./tips/tips.ts";
import { back, forward, sessionIn } from "./screenTransitions.ts";

export const AppProps = Schema.Struct({
  learnerId: Schema.String,
  /** Whether sounds were muted on this device when the app opened. */
  muted: Schema.Boolean,
  /** How Lessons were last shown on this device. */
  lessonsView: LessonsView,
  /** The password reset link the page was opened from: it opens the Account screen. */
  resetLink: Schema.NullOr(ResetLink),
});

/** The Course list as the Courses screen knows it. */
const CoursesState = Schema.TaggedUnion({
  Loading: {},
  Loaded: { courses: Schema.Array(CourseListing) },
  FailedToLoad: {},
});

/** The Learner's progress in the chosen Course as the Home screen knows it. */
const CourseProgressState = Schema.TaggedUnion({
  Loading: {},
  Loaded: { progress: CourseProgress },
  FailedToLoad: {},
});

/** The Achievements as the Achievements screen knows them. */
const AchievementsState = Schema.TaggedUnion({
  Loading: {},
  Loaded: { achievements: Schema.Array(AchievementState) },
  FailedToLoad: {},
});

/** The Learner's League this week as the League screen knows it. */
const LeagueState = Schema.TaggedUnion({
  Loading: {},
  Loaded: { league: LeagueStatus },
  FailedToLoad: {},
});

/**
 * Every Concept the Learner has met, as the home page's search knows them:
 * loaded once the Learner types, and again after Concepts may have changed.
 */
const SearchState = Schema.TaggedUnion({
  NotLoaded: {},
  Loading: {},
  Loaded: { concepts: Schema.Array(MetConcept) },
  FailedToLoad: {},
});

/** The Lessons a Session just changed, as the Course page plays and announces them. */
const LessonOpeningState = Schema.Struct({
  lessons: LessonOpening,
  /** False once the Learner switched views: the Lessons don't play again, the news still comes. */
  playing: Schema.Boolean,
  /** What the Course page announces once the Lessons just opened have opened. */
  news: Schema.NullOr(Schema.String),
});

export const AppModel = Schema.Struct({
  /**
   * `courses` lists the Courses; `home` is the chosen Course's page; `account`
   * signs in and out; `achievements` lists every Achievement; `league` ranks
   * the Account's League this week; `lesson` is a Lesson page, which lists
   * one Lesson's Concepts.
   */
  screen: Schema.Literals([
    "courses",
    "home",
    "session",
    "summary",
    "account",
    "achievements",
    "league",
    "lesson",
  ]),
  account: AccountState,
  /** Until the Learner leaves the Account screen it opened. */
  resetLink: Schema.NullOr(ResetLink),
  /** The screen the Achievements and League screens go back to: the one they were opened from. */
  backFromPage: Schema.Literals(["courses", "home"]),
  achievements: AchievementsState,
  courses: CoursesState,
  /** The Course picked last; set on every screen but `courses` at first. */
  course: Schema.NullOr(CourseListing),
  /** Sessions started so far: keys the Session so each one mounts fresh. */
  sessions: Schema.Int,
  /** The kind of the Session started last. */
  sessionKind: SessionKind,
  /** The Lesson of the Session started last; null for Weak spots and Rumbles, which span the Course. */
  lessonId: Schema.NullOr(Schema.String),
  /** The Lesson whose page shows, or showed last; a Lesson of `course`. */
  lessonPageId: Schema.NullOr(Schema.String),
  /** The screen the Lesson page goes back to: its Course's Lessons, or the Courses it was found from. */
  lessonPageFrom: Schema.Literals(["home", "courses"]),
  search: SearchState,
  /** What the Learner typed in the home page's search field; kept while they look elsewhere. */
  searchQuery: Schema.String,
  /** The titles of the Tags the Learner picked to filter the Courses by. */
  pickedTags: Schema.Array(Schema.String),
  courseProgress: CourseProgressState,
  /**
   * The Learner's Daily goal and Streak, across Courses, shown in the main
   * screens' toolbar; null until first loaded.
   */
  dailyGoal: Schema.NullOr(DailyGoal),
  /**
   * The Lessons the Session just ended Completed and opened, from leaving its
   * summary until the Course page has played them, once, or the Learner left it.
   */
  lessonOpening: Schema.NullOr(LessonOpeningState),
  /** The Locked Lesson touched last: the Locked Tip points at it. */
  lockedLessonTouched: Schema.NullOr(Schema.String),
  /**
   * The Learner's League this week. Loaded at start for the toolbar's trophy,
   * so a last week's result the API tells only once is kept until the League
   * screen has shown it.
   */
  league: LeagueState,
  /**
   * The XP total heard at start, from the first Course's progress, for the
   * toolbar until a Course's progress is loaded (it then carries the total).
   */
  startingXp: Schema.NullOr(Schema.Int),
  /** The summary of the Session that just ended. */
  summary: Schema.NullOr(SessionSummary),
  /**
   * The Achievements the Session just unlocked still to show, one full-screen
   * card each, in catalogue order, before the summary.
   */
  achievementCards: Schema.Array(AchievementListing),
  /**
   * The Session that just ended made the Streak go up (it met the Daily goal),
   * so the Streak flame celebrates on the summary, then once in the toolbar.
   */
  streakWentUp: Schema.Boolean,
  muted: Schema.Boolean,
  lessonsView: LessonsView,
  /** Lolo's Tips: the first one requested is on screen, the rest wait their turn. */
  tips: TipsState,
  /** Lolo's popups: the first is on screen once no Tip is, the rest wait their turn. */
  loloPopups: Schema.Array(LoloPopupState),
  /** Popups made so far: gives each one its ID. */
  loloPopupsMade: Schema.Int,
});

export const AppMessage = UiSchema.TaggedEnum({
  SucceededLoadCourses: { courses: Schema.Array(CourseListing) },
  FailedLoadCourses: {},
  ClickedRetryLoadCourses: {},
  PickedCourse: { course: CourseListing },
  ClickedAllCourses: {},
  SucceededLoadCourseProgress: { progress: CourseProgress },
  /** The XP total for the toolbar at start: null when it couldn't be read. */
  LoadedStartingXp: { xp: Schema.NullOr(Schema.Int) },
  FailedLoadCourseProgress: {},
  ClickedRetryLoadCourseProgress: {},
  SucceededLoadDailyGoal: { dailyGoal: DailyGoal },
  /** The Daily goal stays as last loaded, or hidden. */
  FailedLoadDailyGoal: {},
  ClickedPlayLesson: { lessonId: Schema.String },
  RequestedPlayLessonGraph: { lessonId: Schema.String },
  PickedLessonsView: { view: LessonsView },
  /** Opens the page of a Lesson of any Course: its Concepts, without starting a Session. */
  RequestedOpenLessonPage: { course: CourseListing, lessonId: Schema.String },
  /** The Lesson page goes back to its Course's Lessons, or to the Courses it was found from. */
  ClickedBackFromLessonPage: {},
  SucceededLoadSearch: { concepts: Schema.Array(MetConcept) },
  FailedLoadSearch: {},
  ClickedRetryLoadSearch: {},
  ChangedSearchQuery: { query: Schema.String },
  ToggledTag: { tag: Schema.String },
  ClickedClearFilters: {},
  ClickedWeakSpots: {},
  ClickedRumble: {},
  /** A Locked Lesson can't be played: touching it only explains why. */
  TouchedLockedLesson: { lessonId: Schema.String },
  ClickedPlayAgain: {},
  FinishedSession: { summary: SessionSummary },
  DismissedAchievementCard: { achievementId: Schema.String },
  RequestedLeaveSession: {},
  ClickedBackHome: {},
  /** The first lock of the Lessons just opened breaks. */
  ReachedLessonUnlock: {},
  /** The Course page has played the Lessons just changed; and said so. */
  FinishedLessonOpening: {},
  ToggledMute: {},
  LoadedAccount: { account: AccountState },
  ClickedAccount: {},
  LeftAccount: {},
  /** The device's Learner ID belongs to an Account the app is no longer signed in to. */
  LostDeviceToAccount: {},
  ClickedLeague: {},
  SucceededLoadLeague: { league: LeagueStatus },
  FailedLoadLeague: {},
  ClickedRetryLoadLeague: {},
  ReachedLoloMoments: { cues: Schema.Array(LoloCue) },
  PickedLoloLines: { lines: Schema.Array(LoloLine) },
  DismissedLoloPopup: { id: Schema.Int },
  ClickedAchievements: {},
  SucceededLoadAchievements: { achievements: Schema.Array(AchievementState) },
  FailedLoadAchievements: {},
  ClickedRetryLoadAchievements: {},
  ClickedBackFromPage: {},
  SucceededLoadTipsSeen: { seen: Schema.Array(TipId) },
  FailedLoadTipsSeen: {},
  /** The moment these Tips explain has come: each shows unless seen already. */
  RequestedTips: { tips: Schema.Array(TipId) },
  MeasuredTipAnchor: { shown: Schema.NullOr(ShownTip) },
  ClickedTipGotIt: { tip: TipId },
  ClickedTurnOffTips: {},
  RequestedSeeTipsAgain: {},
});

export class LoadCourses extends Command.Service<LoadCourses>()("app/LoadCourses", {
  args: {},
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return () =>
        client.courses.list().pipe(
          Effect.match({
            onSuccess: (courses) => AppMessage.SucceededLoadCourses({ courses }),
            onFailure: () => AppMessage.FailedLoadCourses(),
          }),
        );
    }),
  );
}

export class LoadAccount extends Command.Service<LoadAccount>()("app/LoadAccount", {
  args: {},
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(() =>
    Effect.map(loadAccount, (account) => AppMessage.LoadedAccount({ account })),
  );
}

export class LoadLeague extends Command.Service<LoadLeague>()("app/LoadLeague", {
  args: {},
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return () =>
        client.leagues.current().pipe(
          Effect.match({
            onSuccess: (league) => AppMessage.SucceededLoadLeague({ league }),
            onFailure: () => AppMessage.FailedLoadLeague(),
          }),
        );
    }),
  );
}

/** Loads every Concept the Learner has met, in one request, for search to look in. */
export class LoadSearch extends Command.Service<LoadSearch>()("app/LoadSearch", {
  args: { learnerId: Schema.String },
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ learnerId }) =>
        client.progress.concepts({ params: { learnerId } }).pipe(
          Effect.match({
            onSuccess: (concepts) => AppMessage.SucceededLoadSearch({ concepts }),
            onFailure: (error) =>
              error._tag === "LearnerBelongsToAccount"
                ? AppMessage.LostDeviceToAccount()
                : AppMessage.FailedLoadSearch(),
          }),
        );
    }),
  );
}

/** Starts the device over as a new anonymous Learner. */
export class StartAsNewDevice extends Command.Service<StartAsNewDevice>()("app/StartAsNewDevice", {
  args: {},
}) {
  static readonly layer = this.toLayer(() =>
    Effect.sync(() => {
      forgetLearnerId();
      location.reload();
    }),
  );
}

export class LoadCourseProgress extends Command.Service<LoadCourseProgress>()(
  "app/LoadCourseProgress",
  { args: { learnerId: Schema.String, courseId: Schema.String }, success: AppMessage },
) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ learnerId, courseId }) =>
        client.progress
          .course({
            params: { learnerId, courseId },
            query: { timeZone: browserTimeZone() },
          })
          .pipe(
            Effect.match({
              onSuccess: (progress) => AppMessage.SucceededLoadCourseProgress({ progress }),
              onFailure: (error) =>
                error._tag === "LearnerBelongsToAccount"
                  ? AppMessage.LostDeviceToAccount()
                  : AppMessage.FailedLoadCourseProgress(),
            }),
          );
    }),
  );
}

/**
 * Reads the XP total from a Course's progress (every Course's carries the
 * total), for the toolbar before any Course page is opened.
 */
export class LoadStartingXp extends Command.Service<LoadStartingXp>()("app/LoadStartingXp", {
  args: { learnerId: Schema.String, courseId: Schema.String },
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ learnerId, courseId }) =>
        client.progress
          .course({
            params: { learnerId, courseId },
            query: { timeZone: browserTimeZone() },
          })
          .pipe(
            Effect.match({
              onSuccess: ({ xp }) => AppMessage.LoadedStartingXp({ xp }),
              onFailure: () => AppMessage.LoadedStartingXp({ xp: null }),
            }),
          );
    }),
  );
}

export class LoadDailyGoal extends Command.Service<LoadDailyGoal>()("app/LoadDailyGoal", {
  args: { learnerId: Schema.String },
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ learnerId }) =>
        client.progress
          .dailyGoal({ params: { learnerId }, query: { timeZone: browserTimeZone() } })
          .pipe(
            Effect.match({
              onSuccess: (dailyGoal) => AppMessage.SucceededLoadDailyGoal({ dailyGoal }),
              onFailure: (error) =>
                error._tag === "LearnerBelongsToAccount"
                  ? AppMessage.LostDeviceToAccount()
                  : AppMessage.FailedLoadDailyGoal(),
            }),
          );
    }),
  );
}

export class LoadAchievements extends Command.Service<LoadAchievements>()("app/LoadAchievements", {
  args: { learnerId: Schema.String },
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return ({ learnerId }) =>
        client.achievements.list({ params: { learnerId } }).pipe(
          Effect.match({
            onSuccess: (achievements) => AppMessage.SucceededLoadAchievements({ achievements }),
            onFailure: () => AppMessage.FailedLoadAchievements(),
          }),
        );
    }),
  );
}

/** Picks what Lolo says at each moment, at random among its lines. */
export class PickLoloLines extends Command.Service<PickLoloLines>()("app/PickLoloLines", {
  args: { cues: Schema.Array(LoloCue) },
  success: AppMessage,
}) {
  static readonly layer = this.toLayer(({ cues }) =>
    pickLines(cues).pipe(Effect.map((lines) => AppMessage.PickedLoloLines({ lines }))),
  );
}

/** The moments the end of a Session gives Lolo, in the order they pop up. */
const summaryCues = (summary: typeof SessionSummary.Type): Array<LoloCue> => {
  const { streak } = summary.courseProgress.dailyGoal;
  return [
    // Every Exercise right the first time, as the server counts it: accuracy is rounded.
    ...(summary.firstTry.total > 0 && summary.firstTry.correct === summary.firstTry.total
      ? [{ moment: "perfectSession" as const, count: 0 }]
      : []),
    // Meeting the Daily goal is what makes the Streak go up: past day one, the Streak is the news.
    ...(summary.dailyGoalJustMet
      ? [
          streak > 1
            ? { moment: "streakUp" as const, count: streak }
            : { moment: "dailyGoalMet" as const, count: 0 },
        ]
      : []),
    // Lolo celebrates each Achievement unlocked, one popup each.
    ...summary.achievementsUnlocked.map(({ title }) => ({
      moment: "achievement" as const,
      count: 0,
      title,
    })),
  ];
};

/**
 * The Tips the end of a Session brings, in the order they show, before Lolo's
 * celebration popups: XP on the first summary, the Streak the first time it
 * goes up, Achievements when the first is unlocked.
 */
const summaryTips = (
  summary: typeof SessionSummary.Type,
  account: typeof AccountState.Type,
): Array<TipId> => [
  "xp",
  // Meeting the Daily goal is what makes the Streak go up.
  ...(summary.dailyGoalJustMet ? (["streak"] as const) : []),
  ...(summary.achievementsUnlocked.length > 0 ? (["achievements"] as const) : []),
  // A Lesson Completed is progress worth keeping, on this device only.
  ...(summary.lessonsCompleted.length > 0 && account._tag === "SignedOut"
    ? (["account"] as const)
    : []),
];

/**
 * What happens as the summary comes on screen, once any Achievement card is
 * dismissed: its title takes focus, a sound plays and Lolo reacts.
 */
const summaryArrived = (muted: boolean, summary: typeof SessionSummary.Type) => [
  focusTitle,
  ...playSound(muted, summary.dailyGoalJustMet ? "dailyGoal" : "finished"),
  ...(enteredPromotion(summary) ? playSound(muted, "promotion") : []),
  PickLoloLines.make({ cues: summaryCues(summary) }),
];

/** The Lessons a summary changed, to play on the Course page; none if it changed none. */
const lessonOpeningOf = (
  summary: typeof SessionSummary.Type | null,
): typeof LessonOpeningState.Type | null =>
  summary === null || (summary.lessonsCompleted.length === 0 && summary.lessonsOpened.length === 0)
    ? null
    : {
        lessons: {
          completed: summary.lessonsCompleted.map(({ lessonId }) => lessonId),
          opened: summary.lessonsOpened.map(({ lessonId }) => lessonId),
        },
        playing: true,
        news: null,
      };

/** Leaving the Course page: the Lessons just changed won't play again on coming back. */
const leaveCoursePage = {
  lessonOpening: () => null,
  // The toolbar's flame has celebrated on the screen the Learner leaves.
  streakWentUp: () => false,
} satisfies UiStruct.EvolveFields<typeof AppModel.Type>;

const titles = new Intl.ListFormat("fr-FR", { type: "conjunction" });

/** "Leçons débloquées : Sud et Nord", as the Course page announces them. */
const lessonsOpenedNews = (opened: ReadonlyArray<{ readonly title: string }>) =>
  opened.length === 0
    ? null
    : `${plural(opened.length, "Leçon débloquée", "Leçons débloquées")} : ${titles.format(
        opened.map(({ title }) => title),
      )}`;

/** How long the news of the Lessons just opened stays, after they have opened, to be read out. */
const lessonOpeningNewsLinger = 4000;

const ScreenTitle = Html.ref("App.screenTitle", "h1");
const focusTitle = HtmlCommand.focus(ScreenTitle, () => Component.noop);

const loading = CourseProgressState.cases.Loading.make({});
const loadingCourses = CoursesState.cases.Loading.make({});
const loadingAchievements = AchievementsState.cases.Loading.make({});
const loadingLeague = LeagueState.cases.Loading.make({});
const loadingSearch = SearchState.cases.Loading.make({});
const notLoadedSearch = SearchState.cases.NotLoaded.make({});

/** The Concepts the home page's search finds, in the Courses the Tags picked leave. */
const conceptResults = (model: typeof AppModel.Type): ConceptResults => {
  const { search } = model;
  if (model.searchQuery.trim() === "") return { _tag: "Hidden" };
  if (search._tag === "Loaded")
    return {
      _tag: "Found",
      found: searchConcepts(
        model.courses._tag === "Loaded" ? model.courses.courses : [],
        search.concepts,
        model.searchQuery,
        model.pickedTags,
      ),
    };
  return search._tag === "FailedToLoad" ? { _tag: "FailedToLoad" } : { _tag: "Loading" };
};

/**
 * The search after Concepts may have changed: read again at once while the
 * Learner has a query, else once they type one.
 */
const searchAgain = (model: typeof AppModel.Type, learnerId: string) =>
  model.searchQuery.trim() === ""
    ? { search: notLoadedSearch, commands: [] }
    : { search: loadingSearch, commands: [LoadSearch.make({ learnerId })] };

/** The Division of the Account's League, once known: none without an Account. */
const divisionOf = (league: typeof LeagueState.Type): Division | null =>
  league._tag === "Loaded" && league.league._tag !== "NoAccount" ? league.league.division : null;

/**
 * A fresh League, still carrying the last week's result an earlier load was
 * told (the API tells it once) until the League screen has shown it.
 */
const keepingLastWeek = (known: typeof LeagueState.Type, fresh: LeagueStatus): LeagueStatus =>
  fresh._tag === "NoAccount" ||
  fresh.lastWeek !== undefined ||
  known._tag !== "Loaded" ||
  known.league._tag === "NoAccount" ||
  known.league.lastWeek === undefined
    ? fresh
    : { ...fresh, lastWeek: known.league.lastWeek };

/** The League once the League screen has shown its last week's result. */
const withoutLastWeek = (league: typeof LeagueState.Type): typeof LeagueState.Type => {
  if (league._tag !== "Loaded" || league.league._tag === "NoAccount") return league;
  const { lastWeek: _shown, ...rest } = league.league;
  return LeagueState.cases.Loaded.make({ league: rest });
};

/** Lolo's face over a screen's data: thinking while it loads, shocked if it failed. */
const loloWhileLoading = (
  state: { readonly _tag: "Loading" | "Loaded" | "FailedToLoad" },
  loaded: LoloExpression,
): LoloExpression =>
  state._tag === "Loading" ? "thinking" : state._tag === "FailedToLoad" ? "shocked" : loaded;

/** Whether any Achievement is unlocked yet. */
const anyUnlocked = (achievements: ReadonlyArray<{ readonly unlocked: boolean }>) =>
  achievements.some(({ unlocked }) => unlocked);

/** The Weak spots button is offered when the Course has Concepts In progress to drill. */
const offersWeakSpots = (progress: typeof CourseProgressState.Type) =>
  progress._tag === "Loaded" && progress.progress.inProgress > 0;

/**
 * The Tips a screen brings as it shows: on the Course's page the Lessons, and
 * Weak spots once its button is there; on the League's page, the League.
 */
const screenTips = (
  screen: typeof AppModel.Type.screen,
  progress: typeof CourseProgressState.Type,
): Array<TipId> =>
  screen === "home"
    ? ["lessons", ...(offersWeakSpots(progress) ? (["weak-spots"] as const) : [])]
    : screen === "league"
      ? ["league"]
      : [];

/** Lolo's popup on screen: none while a Tip is, or may be about to be. */
const loloPopupOf = (model: typeof AppModel.Type) =>
  popupsWait(model.tips) ? undefined : model.loloPopups[0];

/** The id of the line under the Rumble entry point: why it is locked, or the best Rumble. */
const rumbleCaptionId = "rumble-caption";

/**
 * The Rumble entry point on the Course page, with the Course's best Rumble
 * under it once one was played. Until a Lesson is Completed it stays in
 * place, disabled but focusable, with the reason read along with it.
 */
const RumbleButton = (h: Html.H<typeof AppMessage.Type>, progress: CourseProgress) => {
  const { rumbleAvailable, bestRumble } = progress;
  const caption = (text: string) =>
    h.p.class("rumble-caption").attr("id", rumbleCaptionId).children(text);
  return rumbleAvailable
    ? h.div.class("rumble-entry").children(
        h.button
          .class("button button-secondary")
          .attr("type", "button")
          .attrs(bestRumble === undefined ? {} : { "aria-describedby": rumbleCaptionId })
          .on("click", AppMessage.ClickedRumble())
          .children(Icon(h, "heart"), "Rumble"),
        bestRumble !== undefined && caption(bestRumbleText(bestRumble)),
      )
    : h.div.class("rumble-entry rumble-locked").children(
        h.button
          .class("button button-secondary")
          .attrs({
            type: "button",
            "aria-disabled": "true",
            "aria-describedby": rumbleCaptionId,
          })
          .children(Icon(h, "lock"), "Rumble"),
        caption("Termine une leçon pour débloquer le Rumble."),
      );
};

/** The Account entry point: who is signed in, or an invitation to sign in. */
const AccountButton = <M>(h: Html.H<M>, account: AccountState, onClick: M) =>
  account._tag !== "Loading" &&
  h.button
    .class("account-button")
    .attr("type", "button")
    .on("click", onClick)
    .children(Icon(h, "user"), account._tag === "SignedIn" ? account.name : "Se connecter");

/** The Streak, Daily goal and XP total, as far as they are known, for a main screen's toolbar. */
const PageRewards = (h: Html.H<typeof AppMessage.Type>, model: typeof AppModel.Type) =>
  RewardBar(h, {
    dailyGoal: model.dailyGoal,
    streakWentUp: model.streakWentUp,
    xp:
      model.courseProgress._tag === "Loaded" ? model.courseProgress.progress.xp : model.startingXp,
  });

/**
 * What every main screen's toolbar ends with, in the same order: Achievements,
 * League (its trophy coloured by Division), sound.
 */
const PageButtons = (h: Html.H<typeof AppMessage.Type>, model: typeof AppModel.Type) => {
  const division = divisionOf(model.league);
  return [
    h.button
      .class("icon-button")
      .attrs({ type: "button", "aria-label": "Mes succès" })
      .on("click", AppMessage.ClickedAchievements())
      .children(Icon(h, "award")),
    h.button
      .class("league-button")
      .attr("type", "button")
      .on("click", AppMessage.ClickedLeague())
      .children(
        RewardIcon(h, "trophy", { division: division ?? undefined }),
        division !== null && h.span.class("visually-hidden").children("Ligue "),
        division === null ? "Ligue" : divisionNames[division],
      ),
    MuteToggle(h, model.muted, AppMessage.ToggledMute()),
  ];
};

/** The Course progress on the Course page: each Lesson playable, as a graph or a list. */
const HomeCourseProgress = (
  h: Html.H<typeof AppMessage.Type>,
  course: CourseListing,
  progress: CourseProgress,
  model: typeof AppModel.Type,
) => {
  const { lessonOpening } = model;
  const playingOpening = lessonOpening?.playing === true ? lessonOpening.lessons : null;
  return CourseProgressView(h, progress, {
    onPlay: (lessonId) => AppMessage.ClickedPlayLesson({ lessonId }),
    onOpenLessonPage: (lessonId) => AppMessage.RequestedOpenLessonPage({ course, lessonId }),
    view: model.lessonsView,
    onPickView: (view) => AppMessage.PickedLessonsView({ view }),
    locked: {
      touchedId: model.lockedLessonTouched,
      onTouch: (lessonId) => AppMessage.TouchedLockedLesson({ lessonId }),
    },
    opening: playingOpening,
    graph: () =>
      LessonGraph(h, {
        props: { progress, opening: playingOpening, courseIcon: model.course?.icon ?? null },
        onEmit: {
          RequestedPlay: ({ lessonId }) => AppMessage.RequestedPlayLessonGraph({ lessonId }),
          RequestedOpenLessonPage: ({ lessonId }) =>
            AppMessage.RequestedOpenLessonPage({ course, lessonId }),
          TouchedLocked: ({ lessonId }) => AppMessage.TouchedLockedLesson({ lessonId }),
        },
      }),
  });
};

/** The fields that start a regular Session in a Lesson. */
const playLesson = (lessonId: string) =>
  ({
    screen: () => "session" as const,
    sessions: (n: number) => n + 1,
    sessionKind: () => "Regular" as const,
    lessonId: () => lessonId,
    ...leaveCoursePage,
  }) satisfies UiStruct.EvolveFields<typeof AppModel.Type>;

/** The screen a page opened from the toolbar goes back to: the one it was opened from. */
const backFrom =
  (model: typeof AppModel.Type) =>
  (back: "courses" | "home"): "courses" | "home" =>
    model.screen === "home" || model.screen === "courses" ? model.screen : back;

/** Back to the screen the page was opened from, named after it. */
const BackLink = (h: Html.H<typeof AppMessage.Type>, model: typeof AppModel.Type) =>
  h.button
    .class("back-link")
    .attr("type", "button")
    .on("click", AppMessage.ClickedBackFromPage())
    .children(
      Icon(h, "arrow-left"),
      model.backFromPage === "home" && model.course !== null
        ? model.course.title
        : "Tous les cours",
    );

export const AppNoDeps = Html.component({
  name: "App",
  props: AppProps,
  model: AppModel,
  message: AppMessage,
}).make({
  init: ($) =>
    $.set({
      screen: $.props.resetLink === null ? ("courses" as const) : ("account" as const),
      account: AccountState.cases.Loading.make({}),
      resetLink: $.props.resetLink,
      backFromPage: "courses" as const,
      achievements: loadingAchievements,
      courses: loadingCourses,
      course: null,
      sessions: 0,
      sessionKind: "Regular" as const,
      lessonId: null,
      lessonPageId: null,
      lessonPageFrom: "home" as const,
      search: notLoadedSearch,
      searchQuery: "",
      pickedTags: [],
      courseProgress: loading,
      dailyGoal: null,
      lessonOpening: null,
      lockedLessonTouched: null,
      league: loadingLeague,
      startingXp: null,
      summary: null,
      achievementCards: [],
      streakWentUp: false,
      muted: $.props.muted,
      lessonsView: $.props.lessonsView,
      tips: initialTips($.props.resetLink === null ? openingTips : []),
      loloPopups: [],
      loloPopupsMade: 0,
    }).run(
      LoadCourses.make({}),
      LoadDailyGoal.make({ learnerId: $.props.learnerId }),
      LoadAccount.make({}),
      LoadLeague.make({}),
      LoadTipsSeen.make({ learnerId: $.props.learnerId }).pipe(
        Command.map((seen) =>
          seen === null
            ? AppMessage.FailedLoadTipsSeen()
            : AppMessage.SucceededLoadTipsSeen({ seen }),
        ),
      ),
    ),
  update: {
    SucceededLoadCourses: ($, { courses }) => {
      const [first] = courses;
      return $.evolve({ courses: () => CoursesState.cases.Loaded.make({ courses }) }).run(
        ...(first === undefined || $.model.courseProgress._tag === "Loaded"
          ? []
          : [LoadStartingXp.make({ learnerId: $.props.learnerId, courseId: first.courseId })]),
      );
    },
    LoadedStartingXp: ($, { xp }) => $.evolve({ startingXp: () => xp }),
    FailedLoadCourses: ($) => $.evolve({ courses: () => CoursesState.cases.FailedToLoad.make({}) }),
    ClickedRetryLoadCourses: ($) =>
      $.evolve({ courses: () => loadingCourses }).run(LoadCourses.make({})),
    PickedCourse: ($, { course }) =>
      $.evolve({
        screen: () => "home" as const,
        course: () => course,
        ...leaveCoursePage,
        courseProgress: () => loading,
        tips: (tips) => requestTips(tips, screenTips("home", loading)),
      })
        .run(
          focusTitle,
          LoadCourseProgress.make({ learnerId: $.props.learnerId, courseId: course.courseId }),
        )
        .viewTransition(forward),
    // Reloaded each time: a new day may have started since.
    ClickedAllCourses: ($) =>
      $.evolve({ screen: () => "courses" as const, ...leaveCoursePage })
        .run(focusTitle, LoadDailyGoal.make({ learnerId: $.props.learnerId }))
        .viewTransition(back),
    SucceededLoadDailyGoal: ($, { dailyGoal }) => $.evolve({ dailyGoal: () => dailyGoal }),
    FailedLoadDailyGoal: ($) => $.model,
    SucceededLoadCourseProgress: ($, { progress }) => {
      const courseProgress = CourseProgressState.cases.Loaded.make({ progress });
      return $.evolve({
        courseProgress: () => courseProgress,
        dailyGoal: () => progress.dailyGoal,
        tips: (tips) => requestTips(tips, screenTips($.model.screen, courseProgress)),
      });
    },
    FailedLoadCourseProgress: ($) =>
      $.evolve({ courseProgress: () => CourseProgressState.cases.FailedToLoad.make({}) }),
    ClickedRetryLoadCourseProgress: ($) => {
      const { course } = $.model;
      if (course === null) return $.model;
      return $.evolve({ courseProgress: () => loading }).run(
        LoadCourseProgress.make({ learnerId: $.props.learnerId, courseId: course.courseId }),
      );
    },
    ClickedPlayLesson: ($, { lessonId }) =>
      $.evolve(playLesson(lessonId)).viewTransition(sessionIn),
    RequestedPlayLessonGraph: ($, { lessonId }) =>
      $.evolve(playLesson(lessonId)).viewTransition(sessionIn),
    // From the Course page, its progress is loaded already; from elsewhere, it may be another Course's.
    RequestedOpenLessonPage: ($, { course, lessonId }) => {
      const loaded =
        $.model.course?.courseId === course.courseId &&
        $.model.courseProgress._tag !== "FailedToLoad";
      return $.evolve({
        screen: () => "lesson" as const,
        course: () => course,
        lessonPageId: () => lessonId,
        lessonPageFrom: () =>
          $.model.screen === "courses" ? ("courses" as const) : ("home" as const),
        ...leaveCoursePage,
        courseProgress: (progress) => (loaded ? progress : loading),
      })
        .run(
          focusTitle,
          ...(loaded
            ? []
            : [
                LoadCourseProgress.make({
                  learnerId: $.props.learnerId,
                  courseId: course.courseId,
                }),
              ]),
        )
        .viewTransition(forward);
    },
    // Back to the Courses as they were left: same query, same Tags, same results.
    ClickedBackFromLessonPage: ($) =>
      $.model.lessonPageFrom === "courses"
        ? $.evolve({ screen: () => "courses" as const })
            .run(focusTitle)
            .viewTransition(back)
        : $.evolve({
            screen: () => "home" as const,
            tips: (tips) => requestTips(tips, screenTips("home", $.model.courseProgress)),
          })
            .run(focusTitle)
            .viewTransition(back),
    // The other view shows the Lessons as they are now; the news still comes.
    PickedLessonsView: ($, { view }) =>
      $.evolve({
        lessonsView: () => view,
        lessonOpening: (state) => state && { ...state, playing: false },
      }).run(SaveLessonsView.make({ view })),
    ClickedWeakSpots: ($) =>
      $.evolve({
        screen: () => "session" as const,
        sessions: (n) => n + 1,
        sessionKind: () => "WeakSpots" as const,
        lessonId: () => null,
        ...leaveCoursePage,
      }).viewTransition(sessionIn),
    ClickedRumble: ($) =>
      $.evolve({
        screen: () => "session" as const,
        sessions: (n) => n + 1,
        sessionKind: () => "Rumble" as const,
        lessonId: () => null,
        ...leaveCoursePage,
      }).viewTransition(sessionIn),
    TouchedLockedLesson: ($, { lessonId }) =>
      $.evolve({
        lockedLessonTouched: () => lessonId,
        tips: (tips) => requestTips(tips, ["locked"]),
      }),
    // Another Session of the same kind, in the same Lesson.
    ClickedPlayAgain: ($) =>
      $.evolve({
        screen: () => "session" as const,
        sessions: (n) => n + 1,
        streakWentUp: () => false,
      }).viewTransition(sessionIn),
    // The summary carries the Course progress as the Session left it. Any
    // Achievement unlocked gets its card first; the summary waits behind them.
    FinishedSession: ($, { summary }) => {
      const cards = summary.achievementsUnlocked;
      // The Session met and moved Concepts: search reads them again.
      const search = searchAgain($.model, $.props.learnerId);
      return $.evolve({
        screen: () => "summary" as const,
        summary: () => summary,
        achievementCards: () => cards,
        streakWentUp: () => summary.dailyGoalJustMet,
        dailyGoal: () => summary.courseProgress.dailyGoal,
        search: () => search.search,
        courseProgress: () =>
          CourseProgressState.cases.Loaded.make({ progress: summary.courseProgress }),
        tips: (tips) =>
          cards.length > 0 ? tips : requestTips(tips, summaryTips(summary, $.model.account)),
      })
        .run(
          ...(cards.length > 0
            ? playSound($.model.muted, "achievement")
            : summaryArrived($.model.muted, summary)),
          ...search.commands,
        )
        .viewTransition(forward);
    },
    // A click and the dialog's cancel may both report one dismissal: only the card on screen goes.
    DismissedAchievementCard: ($, { achievementId }) => {
      const [card, ...rest] = $.model.achievementCards;
      const { summary } = $.model;
      if (card === undefined || card.achievementId !== achievementId) return $.model;
      if (rest.length > 0)
        return $.evolve({ achievementCards: () => rest }).run(
          ...playSound($.model.muted, "achievement"),
        );
      if (summary === null) return $.evolve({ achievementCards: () => rest });
      return $.evolve({
        achievementCards: () => rest,
        tips: (tips) => requestTips(tips, summaryTips(summary, $.model.account)),
      }).run(...summaryArrived($.model.muted, summary));
    },
    // The answers given so far moved Mastery, so the progress shown is stale.
    RequestedLeaveSession: ($) => {
      const { course } = $.model;
      if (course === null) return $.model;
      // Back on the Course's page after a Session: the Daily goal it counts towards.
      return $.evolve({
        screen: () => "home" as const,
        courseProgress: () => loading,
        tips: (tips) => requestTips(tips, ["daily-goal"]),
      })
        .run(
          focusTitle,
          LoadCourseProgress.make({ learnerId: $.props.learnerId, courseId: course.courseId }),
        )
        .viewTransition(back);
    },
    // Back on the Course's page after a Session: the Daily goal it counts towards, and
    // the Lessons the Session Completed and opened, played on the graph or list once.
    ClickedBackHome: ($) =>
      $.evolve({
        screen: () => "home" as const,
        tips: (tips) =>
          requestTips(tips, ["daily-goal", ...screenTips("home", $.model.courseProgress)]),
        lessonOpening: () => lessonOpeningOf($.model.summary),
      })
        .run(focusTitle)
        .viewTransition(back),
    ReachedLessonUnlock: ($) => {
      const opened = $.model.summary?.lessonsOpened ?? [];
      return $.evolve({
        lessonOpening: (state) => state && { ...state, news: lessonsOpenedNews(opened) },
      }).run(...(opened.length > 0 ? playSound($.model.muted, "lessonOpened") : []));
    },
    FinishedLessonOpening: ($) => $.evolve({ lessonOpening: () => null }),
    LoadedAccount: ($, { account }) => $.evolve({ account: () => account }),
    ClickedAccount: ($) =>
      $.evolve({ screen: () => "account" as const, ...leaveCoursePage }).viewTransition(forward),
    // Signing in or out may change whose Daily goal it is.
    LeftAccount: ($) => {
      const search = searchAgain($.model, $.props.learnerId);
      return $.evolve({
        screen: () => "courses" as const,
        resetLink: () => null,
        league: () => loadingLeague,
        search: () => search.search,
      })
        .run(
          focusTitle,
          LoadDailyGoal.make({ learnerId: $.props.learnerId }),
          LoadLeague.make({}),
          ...search.commands,
        )
        .viewTransition(back);
    },
    LostDeviceToAccount: ($) => $.set($.model).run(StartAsNewDevice.make({})),
    ClickedLeague: ($) =>
      $.evolve({
        screen: () => "league" as const,
        backFromPage: backFrom($.model),
        ...leaveCoursePage,
        // What is known shows at once, a last week's result with it, while it refreshes.
        league: (league) => (league._tag === "Loaded" ? league : loadingLeague),
        tips: (tips) => requestTips(tips, screenTips("league", $.model.courseProgress)),
      })
        .run(focusTitle, LoadLeague.make({}))
        .viewTransition(forward),
    SucceededLoadLeague: ($, { league }) =>
      $.evolve({
        league: (known) =>
          LeagueState.cases.Loaded.make({ league: keepingLastWeek(known, league) }),
      }),
    FailedLoadLeague: ($) => $.evolve({ league: () => LeagueState.cases.FailedToLoad.make({}) }),
    ClickedRetryLoadLeague: ($) =>
      $.evolve({ league: () => loadingLeague }).run(LoadLeague.make({})),
    SucceededLoadSearch: ($, { concepts }) =>
      $.evolve({ search: () => SearchState.cases.Loaded.make({ concepts }) }),
    FailedLoadSearch: ($) => $.evolve({ search: () => SearchState.cases.FailedToLoad.make({}) }),
    ClickedRetryLoadSearch: ($) =>
      $.evolve({ search: () => loadingSearch }).run(
        LoadSearch.make({ learnerId: $.props.learnerId }),
      ),
    // Concepts are loaded once the Learner types, and kept until they may have changed.
    ChangedSearchQuery: ($, { query }) => {
      const load = query.trim() !== "" && $.model.search._tag === "NotLoaded";
      return $.evolve({
        searchQuery: () => query,
        search: (search) => (load ? loadingSearch : search),
      }).run(...(load ? [LoadSearch.make({ learnerId: $.props.learnerId })] : []));
    },
    ToggledTag: ($, { tag }) =>
      $.evolve({
        pickedTags: (picked) =>
          picked.includes(tag) ? picked.filter((title) => title !== tag) : [...picked, tag],
      }),
    ClickedClearFilters: ($) => $.evolve({ searchQuery: () => "", pickedTags: () => [] }),
    ToggledMute: ($) => {
      const muted = !$.model.muted;
      return $.evolve({ muted: () => muted }).run(SaveMuted.make({ muted }));
    },
    ReachedLoloMoments: ($, { cues }) => $.run(PickLoloLines.make({ cues })),
    // The newest moments replace any popup still up, so popups never pile up.
    PickedLoloLines: ($, { lines }) =>
      lines.length === 0
        ? $.model
        : $.evolve({
            loloPopups: () =>
              lines.map((line, index) => ({ id: $.model.loloPopupsMade + index, ...line })),
            loloPopupsMade: (made) => made + lines.length,
          }),
    DismissedLoloPopup: ($, { id }) =>
      $.evolve({ loloPopups: (popups) => (popups[0]?.id === id ? popups.slice(1) : popups) }),
    // Reloaded each time, so Achievements unlocked since show up.
    ClickedAchievements: ($) =>
      $.evolve({
        screen: () => "achievements" as const,
        backFromPage: backFrom($.model),
        ...leaveCoursePage,
        achievements: () => loadingAchievements,
      })
        .run(focusTitle, LoadAchievements.make({ learnerId: $.props.learnerId }))
        .viewTransition(forward),
    SucceededLoadAchievements: ($, { achievements }) =>
      $.evolve({ achievements: () => AchievementsState.cases.Loaded.make({ achievements }) }),
    FailedLoadAchievements: ($) =>
      $.evolve({ achievements: () => AchievementsState.cases.FailedToLoad.make({}) }),
    ClickedRetryLoadAchievements: ($) =>
      $.evolve({ achievements: () => loadingAchievements }).run(
        LoadAchievements.make({ learnerId: $.props.learnerId }),
      ),
    ClickedBackFromPage: ($) =>
      $.evolve({
        screen: () => $.model.backFromPage,
        // The League screen has told last week's result: it isn't told again.
        league: (league) => ($.model.screen === "league" ? withoutLastWeek(league) : league),
        tips: (tips) => requestTips(tips, screenTips($.model.backFromPage, $.model.courseProgress)),
      })
        .run(focusTitle)
        .viewTransition(back),
    SucceededLoadTipsSeen: ($, { seen }) => $.evolve({ tips: (tips) => loadedSeen(tips, seen) }),
    // Tips stay off: better none than every one again.
    FailedLoadTipsSeen: ($) => $.model,
    RequestedTips: ($, { tips }) => $.evolve({ tips: (state) => requestTips(state, tips) }),
    MeasuredTipAnchor: ($, { shown }) => $.evolve({ tips: (tips) => measuredAnchor(tips, shown) }),
    ClickedTipGotIt: ($, { tip }) =>
      $.evolve({ tips: (tips) => markedSeen(tips, tip) }).run(
        MarkTipSeen.make({ learnerId: $.props.learnerId, tip }),
      ),
    ClickedTurnOffTips: ($) =>
      $.evolve({ tips: () => markedAllSeen() }).run(
        MarkAllTipsSeen.make({ learnerId: $.props.learnerId }),
      ),
    RequestedSeeTipsAgain: ($) =>
      $.evolve({ tips: () => resetSeen() }).run(ResetTips.make({ learnerId: $.props.learnerId })),
  },
  subscriptions: ({ model }) => {
    const tips = tipsToFind(model.tips);
    // Lolo's popups wait, their clock stopped, while a Tip is up.
    const popup = loloPopupOf(model);
    const opening =
      model.lessonOpening !== null && model.courseProgress._tag === "Loaded"
        ? lessonOpeningSequence(model.courseProgress.progress.lessons, model.lessonOpening.lessons)
        : null;
    const firstUnlockAt = opening?.unlocks[0]?.at ?? 0;
    return [
      // Keyed by Session: each one's changes play once.
      opening !== null &&
        Subscription.make("lessonOpening", model.sessions, () =>
          Stream.concat(
            Stream.fromEffect(
              Effect.sleep(firstUnlockAt).pipe(Effect.as(AppMessage.ReachedLessonUnlock())),
            ),
            // Long enough after the last lock breaks for its news to be read out.
            Stream.fromEffect(
              Effect.sleep(lessonOpeningNewsLinger + opening.end - firstUnlockAt).pipe(
                Effect.as(AppMessage.FinishedLessonOpening()),
              ),
            ),
          ),
        ),
      tips.length > 0 &&
        measureTipAnchors(tips, (shown) => AppMessage.MeasuredTipAnchor({ shown })),
      popup !== undefined &&
        Subscription.make("loloPopupTimeout", popup.id, (id) =>
          Stream.fromEffect(
            Effect.sleep(loloPopupDuration).pipe(Effect.as(AppMessage.DismissedLoloPopup({ id }))),
          ),
        ),
      popup !== undefined &&
        HtmlSubscription.shortcuts([
          {
            key: "Escape",
            message: AppMessage.DismissedLoloPopup({ id: popup.id }),
            whileTyping: true,
          },
        ]),
    ];
  },
  view: (h, model) =>
    h.main.class("shell").children(
      model.screen === "courses" &&
        h.div.class("screen screen-page").children(
          h.div.class("page-body").children(
            h.div
              .class("page-toolbar")
              .children(
                AccountButton(h, model.account, AppMessage.ClickedAccount()),
                PageRewards(h, model),
                ...PageButtons(h, model),
              ),
            h.div.class("page-intro").children(
              model.courses._tag === "Loaded"
                ? LoloScene(h, { scene: greetingScene(model.dailyGoal), size: "large" })
                : Lolo(h, { expression: loloWhileLoading(model.courses, "happy") }),
              h.h1.ref(ScreenTitle).class("title").attr("tabindex", "-1").children("Curio"),
              h.p
                .class("lead")
                .children(
                  "Qu’as‑tu envie d’apprendre ? Choisis un cours et apprends avec Lolo, quelques notions à la fois.",
                ),
              h.div
                .class("course-progress-status")
                .attrs({ role: "status" })
                .children(
                  model.courses._tag === "Loading" &&
                    h.p.class("summary-empty").children("Chargement des cours…"),
                  model.courses._tag === "FailedToLoad" &&
                    h.p
                      .class("summary-empty")
                      .children("Les cours n’ont pas pu être chargés. Vérifie ta connexion."),
                ),
            ),
            model.courses._tag === "Loaded" && CoursesGrid(h, model, model.courses.courses),
          ),
          model.courses._tag === "FailedToLoad" &&
            h.div
              .class("page-footer")
              .children(
                h.button
                  .class("button button-secondary")
                  .attr("type", "button")
                  .on("click", AppMessage.ClickedRetryLoadCourses())
                  .children("Recharger les cours"),
              ),
        ),
      model.screen === "home" &&
        model.course !== null &&
        h.div.attrs({ class: "screen screen-page", ...courseTheme(model.course.color) }).children(
          h.div.class("page-body page-body-course").children(
            h.div
              .class("page-toolbar")
              .children(
                h.button
                  .class("back-link")
                  .attr("type", "button")
                  .on("click", AppMessage.ClickedAllCourses())
                  .children(Icon(h, "arrow-left"), "Tous les cours"),
                PageRewards(h, model),
                ...PageButtons(h, model),
              ),
            h.div.class("page-intro").children(
              Lolo(h, {
                expression: loloWhileLoading(model.courseProgress, "happy"),
                prop: model.course.icon,
              }),
              h.h1
                .ref(ScreenTitle)
                .class("title course-title")
                .attr("tabindex", "-1")
                .children(CourseBadge(h, model.course.icon), model.course.title),
              // Rendered before it has text, so screen readers announce what lands in it.
              h.div
                .class("course-progress-status")
                .attrs({ role: "status" })
                .children(
                  model.courseProgress._tag === "Loading" &&
                    h.p.class("summary-empty").children("Chargement de ta progression…"),
                  model.lessonOpening !== null &&
                    model.lessonOpening.news !== null &&
                    h.p.class("visually-hidden").children(model.lessonOpening.news),
                  model.courseProgress._tag === "FailedToLoad" &&
                    h.p
                      .class("summary-empty")
                      .children("Ta progression n’a pas pu être chargée. Vérifie ta connexion."),
                ),
            ),
            model.courseProgress._tag === "Loaded" &&
              HomeCourseProgress(h, model.course, model.courseProgress.progress, model),
          ),
          // Each Lesson has its own play button; Weak spots and the Rumble span the whole Course,
          // so they sit here: Weak spots offered only when there is something In progress to drill.
          model.courseProgress._tag === "Loaded" &&
            h.div
              .class("page-footer")
              .children(
                offersWeakSpots(model.courseProgress) &&
                  h.button
                    .class("button button-secondary")
                    .attr("type", "button")
                    .attrs(tipAnchor("weak-spots"))
                    .on("click", AppMessage.ClickedWeakSpots())
                    .children("Points faibles"),
                RumbleButton(h, model.courseProgress.progress),
              ),
          model.courseProgress._tag === "FailedToLoad" &&
            h.div
              .class("page-footer")
              .children(
                h.button
                  .class("button button-secondary")
                  .attr("type", "button")
                  .on("click", AppMessage.ClickedRetryLoadCourseProgress())
                  .children("Recharger ma progression"),
              ),
        ),
      model.screen === "achievements" &&
        h.div.class("screen screen-page").children(
          h.div.class("page-body").children(
            h.div
              .class("page-toolbar")
              .children(
                BackLink(h, model),
                PageRewards(h, model),
                MuteToggle(h, model.muted, AppMessage.ToggledMute()),
              ),
            h.div.class("page-intro").children(
              model.achievements._tag === "Loaded" && !anyUnlocked(model.achievements.achievements)
                ? LoloScene(h, { scene: "no-achievements" })
                : Lolo(h, { expression: loloWhileLoading(model.achievements, "celebrating") }),
              h.h1.ref(ScreenTitle).class("title").attr("tabindex", "-1").children("Mes succès"),
              h.div
                .class("course-progress-status")
                .attrs({ role: "status" })
                .children(
                  model.achievements._tag === "Loading" &&
                    h.p.class("summary-empty").children("Chargement de tes succès…"),
                  model.achievements._tag === "FailedToLoad" &&
                    h.p
                      .class("summary-empty")
                      .children("Tes succès n’ont pas pu être chargés. Vérifie ta connexion."),
                  model.achievements._tag === "Loaded" &&
                    h.p.class("lead").children(unlockedCount(model.achievements.achievements)),
                  model.achievements._tag === "Loaded" &&
                    !anyUnlocked(model.achievements.achievements) &&
                    h.p.children(
                      "Termine une session pour décrocher ton premier succès. Lolo a déjà préparé le socle.",
                    ),
                ),
            ),
            model.achievements._tag === "Loaded" &&
              AchievementsView(h, model.achievements.achievements),
          ),
          model.achievements._tag === "FailedToLoad" &&
            h.div
              .class("page-footer")
              .children(
                h.button
                  .class("button button-secondary")
                  .attr("type", "button")
                  .on("click", AppMessage.ClickedRetryLoadAchievements())
                  .children("Recharger mes succès"),
              ),
        ),
      model.screen === "session" &&
        model.course !== null &&
        Session(h, {
          key: String(model.sessions),
          props: {
            learnerId: h.props.learnerId,
            courseId: model.course.courseId,
            color: model.course.color,
            lessonId: model.lessonId,
            kind: model.sessionKind,
            muted: model.muted,
            tipShown: shownTip(model.tips) !== undefined,
          },
          onEmit: {
            ToggledMute: () => AppMessage.ToggledMute(),
            Finished: ({ summary }) => AppMessage.FinishedSession({ summary }),
            ReachedLoloMoment: ({ cue }) => AppMessage.ReachedLoloMoments({ cues: [cue] }),
            ReachedTip: ({ tip }) => AppMessage.RequestedTips({ tips: [tip] }),
            RequestedLeave: () => AppMessage.RequestedLeaveSession(),
          },
        }),
      model.screen === "account" &&
        Account(h, {
          key: model.account._tag,
          props: { account: model.account, resetLink: model.resetLink },
          onEmit: {
            RequestedBack: () => AppMessage.LeftAccount(),
            RequestedSeeTipsAgain: () => AppMessage.RequestedSeeTipsAgain(),
          },
        }),
      model.screen === "league" &&
        h.div.class("screen screen-page screen-narrow").children(
          h.div.class("page-body").children(
            h.div
              .class("page-toolbar")
              .children(
                BackLink(h, model),
                PageRewards(h, model),
                MuteToggle(h, model.muted, AppMessage.ToggledMute()),
              ),
            h.h1
              .ref(ScreenTitle)
              .class("title")
              .attr("tabindex", "-1")
              .attrs(tipAnchor("league"))
              .children("Ta ligue de la semaine"),
            h.div
              .class("course-progress-status")
              .attrs({ role: "status" })
              .children(
                model.league._tag === "Loading" &&
                  h.p.class("summary-empty").children("Chargement de ta ligue…"),
                model.league._tag === "FailedToLoad" &&
                  h.p
                    .class("summary-empty")
                    .children("Ta ligue n’a pas pu être chargée. Vérifie ta connexion."),
              ),
            model.league._tag === "Loaded" &&
              LeagueView(h, model.league.league, {
                onCreateAccount: AppMessage.ClickedAccount(),
              }),
          ),
          model.league._tag === "FailedToLoad" &&
            h.div
              .class("page-footer")
              .children(
                h.button
                  .class("button button-secondary")
                  .attr("type", "button")
                  .on("click", AppMessage.ClickedRetryLoadLeague())
                  .children("Recharger ma ligue"),
              ),
        ),
      model.screen === "lesson" && model.course !== null && LessonScreen(h, model, model.course),
      model.screen === "summary" &&
        model.summary !== null &&
        model.achievementCards.length > 0 &&
        AchievementCardView(h, model.summary, model.achievementCards),
      model.screen === "summary" &&
        model.summary !== null &&
        model.achievementCards.length === 0 &&
        h.div
          .class("screen screen-page screen-narrow")
          .children(
            h.div.class("page-body").children(SummaryView(h, model.summary, ScreenTitle)),
            h.div
              .class("page-footer")
              .children(
                h.button
                  .class("button button-primary")
                  .attr("type", "button")
                  .on("click", AppMessage.ClickedPlayAgain())
                  .children("Nouvelle session"),
                h.button
                  .class("button button-secondary")
                  .attr("type", "button")
                  .on("click", AppMessage.ClickedBackHome())
                  .children("Revenir à l’accueil"),
              ),
          ),
      LoloPopup(h, loloPopupOf(model), (id) => AppMessage.DismissedLoloPopup({ id })),
      TipView(h, model.tips),
    ),
});

/**
 * The Lesson page: the Lesson's Concepts and where the Learner stands on each,
 * with the button that plays it while it isn't Locked, and the way back to
 * the Course's Lessons.
 */
function LessonScreen(
  h: Html.H<typeof AppMessage.Type>,
  model: typeof AppModel.Type,
  course: CourseListing,
) {
  const progress = model.courseProgress;
  const lessons = progress._tag === "Loaded" ? progress.progress.lessons : [];
  const lesson = lessons.find(({ lessonId }) => lessonId === model.lessonPageId);
  const playable = lesson !== undefined && stateOf(lesson) !== "locked";
  return h.div
    .attrs({ class: "screen screen-page screen-narrow", ...courseTheme(course.color) })
    .children(
      h.div.class("page-body").children(
        h.div.class("page-toolbar").children(
          h.button
            .class("back-link")
            .attr("type", "button")
            .on("click", AppMessage.ClickedBackFromLessonPage())
            .children(
              Icon(h, "arrow-left"),
              model.lessonPageFrom === "courses" ? "Tous les cours" : course.title,
            ),
          MuteToggle(h, model.muted, AppMessage.ToggledMute()),
        ),
        h.div.class("page-intro").children(
          h.h1
            .ref(ScreenTitle)
            .class("title")
            .attr("tabindex", "-1")
            .children(lesson?.title ?? "Leçon"),
          h.div
            .class("course-progress-status")
            .attrs({ role: "status" })
            .children(
              progress._tag === "Loading" &&
                h.p.class("summary-empty").children("Chargement de la leçon…"),
              progress._tag === "FailedToLoad" &&
                h.p
                  .class("summary-empty")
                  .children("La leçon n’a pas pu être chargée. Vérifie ta connexion."),
              progress._tag === "Loaded" &&
                lesson === undefined &&
                h.p.class("summary-empty").children("Cette leçon n’existe plus."),
            ),
        ),
        ...(lesson === undefined ? [] : LessonPageView(h, lesson, lessons)),
      ),
      playable &&
        h.div.class("page-footer").children(
          h.button
            .class("button button-primary")
            .attr("type", "button")
            .attr("aria-label", `${playLabel(lesson)} : ${lesson.title}`)
            .on("click", AppMessage.ClickedPlayLesson({ lessonId: lesson.lessonId }))
            .children(playLabel(lesson)),
        ),
      progress._tag === "FailedToLoad" &&
        h.div
          .class("page-footer")
          .children(
            h.button
              .class("button button-secondary")
              .attr("type", "button")
              .on("click", AppMessage.ClickedRetryLoadCourseProgress())
              .children("Recharger la leçon"),
          ),
    );
}

/** The home page's Course grid, filtered by the search field and the Tags picked. */
function CoursesGrid(
  h: Html.H<typeof AppMessage.Type>,
  model: typeof AppModel.Type,
  all: ReadonlyArray<CourseListing>,
) {
  const courses = filterCourses(all, { query: model.searchQuery, tags: model.pickedTags });
  return CourseGridView(h, {
    courses,
    tags: courseTags(all),
    picked: model.pickedTags,
    query: model.searchQuery,
    concepts: conceptResults(model),
    onQuery: (query) => AppMessage.ChangedSearchQuery({ query }),
    onToggleTag: (tag) => AppMessage.ToggledTag({ tag }),
    onClearFilters: AppMessage.ClickedClearFilters(),
    onRetryConcepts: AppMessage.ClickedRetryLoadSearch(),
    onPick: (course) => AppMessage.PickedCourse({ course }),
    onOpenLessonPage: ({ course, lessonId }) =>
      AppMessage.RequestedOpenLessonPage({ course, lessonId }),
  });
}

/** The card of the first Achievement still to show, numbered among those the Session unlocked. */
function AchievementCardView(
  h: Html.H<typeof AppMessage.Type>,
  summary: typeof SessionSummary.Type,
  cards: ReadonlyArray<AchievementListing>,
) {
  const [card] = cards;
  const count = summary.achievementsUnlocked.length;
  return (
    card !== undefined &&
    AchievementCard(h, card, {
      position: count - cards.length + 1,
      count,
      onDismiss: AppMessage.DismissedAchievementCard({ achievementId: card.achievementId }),
    })
  );
}

/** The Tip on screen, over its anchor. */
function TipView(h: Html.H<typeof AppMessage.Type>, tips: TipsState) {
  const shown = shownTip(tips);
  return (
    shown !== undefined &&
    TipOverlay(h, shown.tip, shown.anchor, {
      gotIt: AppMessage.ClickedTipGotIt({ tip: shown.tip }),
      turnOff: AppMessage.ClickedTurnOffTips(),
    })
  );
}

export const App = AppNoDeps.pipe(
  Component.provide([
    LoadCourses.layer,
    LoadDailyGoal.layer,
    LoadCourseProgress.layer,
    LoadAchievements.layer,
    LoadAccount.layer,
    LoadLeague.layer,
    LoadStartingXp.layer,
    LoadSearch.layer,
    StartAsNewDevice.layer,
    PickLoloLines.layer,
    LoadTipsSeen.layer,
    MarkTipSeen.layer,
    MarkAllTipsSeen.layer,
    ResetTips.layer,
    PlaySound.layer,
    SaveMuted.layer,
    SaveLessonsView.layer,
  ]),
);
