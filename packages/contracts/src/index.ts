import { Schema } from "effect";
import { courseColors, courseIcons } from "@vca2/course/look";
import { HttpApi, HttpApiEndpoint, HttpApiGroup } from "effect/http-api";

export const HealthStatus = Schema.Struct({ status: Schema.Literal("ok") });

export const HealthGroup = HttpApiGroup.make("health").add(
  HttpApiEndpoint.get("check", "/health", { success: HealthStatus }),
);

// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------

/**
 * Something the web app shows the Learner: a piece of text, a flag, a Place
 * highlighted on one of the Course package's maps, an element's cell
 * highlighted in the periodic table, or one part of a diagram highlighted.
 */
export const Face = Schema.TaggedUnion({
  Text: { text: Schema.String },
  Flag: { countryCode: Schema.String },
  /** The map's ID, such as `"world"` or `"fr-departements"`, and the Place's code on it. */
  Map: { map: Schema.String, place: Schema.String },
  /** The periodic table, which comes from the Course package, with one element's cell highlighted: its atomic number. */
  PeriodicTable: { number: Schema.Int },
  /** A diagram, which comes from the Course package, such as the human body, with one of its parts highlighted. */
  Diagram: { diagram: Schema.String, part: Schema.String },
});
export type Face = typeof Face.Type;

/** The card that presents a new Concept right before its first Exercise. */
export const Introduction = Schema.Struct({
  conceptId: Schema.String,
  /** Names what kind of Fact is being taught, e.g. "Nouveau drapeau". */
  heading: Schema.String,
  /** The Fact itself, e.g. the flag. */
  fact: Face,
  /** What the Fact belongs to, e.g. the country's name. */
  subject: Face,
  /**
   * A small picture beside the subject that helps place it, e.g. the country's
   * flag beside its capital. Absent when the Fact is that picture already.
   */
  context: Schema.optionalKey(Face),
  /** A sentence or two that gives the Concept meaning, shown under the Fact. */
  description: Schema.String,
});
export type Introduction = typeof Introduction.Type;

export const Option = Schema.Struct({ id: Schema.String, face: Face });
export type Option = typeof Option.Type;

/** An event shown on a timeline, with its date. */
export const TimelineEvent = Schema.Struct({ face: Face, date: Face });
export type TimelineEvent = typeof TimelineEvent.Type;

/** The Game an Exercise uses, with its Game-specific data. */
export const Game = Schema.TaggedUnion({
  MultipleChoice: {
    /** What the Learner is asked to do, e.g. "À quel pays appartient ce drapeau ?". */
    instruction: Schema.String,
    prompt: Face,
    options: Schema.Array(Option),
  },
  MatchPairs: {
    /** What the Learner is asked to do, e.g. "Associe chaque drapeau à son pays". */
    instruction: Schema.String,
    /** The prompt side of each pair, e.g. the flags. */
    left: Schema.Array(Option),
    /** The answer side of each pair, e.g. the country names, in another order. */
    right: Schema.Array(Option),
    /** The correct pairing, so the client can lock pairs in or flag them instantly. */
    pairs: Schema.Array(Schema.Struct({ left: Schema.String, right: Schema.String })),
  },
  /** A Recall Game: the Learner types the answer, a country or capital name. */
  TypeAnswer: {
    /** What the Learner is asked to do, e.g. "Quelle est la capitale de ce pays ?". */
    instruction: Schema.String,
    prompt: Face,
  },
  /**
   * A Recall Game: the Learner taps the Place named in the prompt on a map,
   * which comes from the Course package.
   */
  PickOnMap: {
    /** What the Learner is asked to do, e.g. "Où se trouve ce pays ?". */
    instruction: Schema.String,
    prompt: Face,
    /** The ID of the map to pick on, such as `"world"`. */
    map: Schema.String,
  },
  /**
   * A Recall Game: the Learner places the event named in the prompt, whose
   * date is not shown, among other events shown with their dates.
   */
  PlaceOnTimeline: {
    /** What the Learner is asked to do, e.g. "Place cet événement sur la frise". */
    instruction: Schema.String,
    prompt: Face,
    /** The other events, oldest first. */
    timeline: Schema.Array(TimelineEvent),
  },
  /**
   * A Recall Game: the Learner taps the cell of the element named in the
   * prompt in an empty periodic table, which comes from the Course package.
   */
  PlaceInPeriodicTable: {
    /** What the Learner is asked to do, e.g. "Où se trouve cet élément dans le tableau périodique ?". */
    instruction: Schema.String,
    prompt: Face,
  },
  /**
   * A Recall Game: the Learner taps the part of a diagram, which comes from
   * the Course package, that the prompt names, such as an organ on the human body.
   */
  PlaceOnDiagram: {
    /** What the Learner is asked to do, e.g. "Où se trouve cet organe ?". */
    instruction: Schema.String,
    prompt: Face,
    /** The diagram to tap a part of, e.g. "organs". */
    diagram: Schema.String,
  },
});
export type Game = typeof Game.Type;

/**
 * Recall Games: the Learner produces the answer with no options shown. Every
 * other Game is a Recognition Game.
 */
export const recallGames: ReadonlySet<Game["_tag"]> = new Set([
  "TypeAnswer",
  "PickOnMap",
  "PlaceOnTimeline",
  "PlaceInPeriodicTable",
  "PlaceOnDiagram",
]);

export const Exercise = Schema.Struct({
  id: Schema.String,
  /** Whether the Exercise is a Review: it asks about a Concept the Learner has Mastered. */
  review: Schema.Boolean,
  /** Shown, in order, before the Exercise itself. */
  introductions: Schema.Array(Introduction),
  game: Game,
});
export type Exercise = typeof Exercise.Type;

/** One pairing tried in match pairs: the item tapped first (the prompt side), then the one tapped second. */
export const PairingAttempt = Schema.Struct({ first: Schema.String, second: Schema.String });
export type PairingAttempt = typeof PairingAttempt.Type;

/** What the Learner did, shaped by the Game. */
export const Answer = Schema.TaggedUnion({
  MultipleChoice: { optionId: Schema.String },
  /** Every pairing tried, in order. */
  MatchPairs: { attempts: Schema.Array(PairingAttempt) },
  TypeAnswer: { text: Schema.String },
  /** The code of the Place tapped on the map, such as `"FR"` or `"FR-59"`. */
  PickOnMap: { place: Schema.String },
  /** How many of the timeline's events come before the prompt's: 0 places it first. */
  PlaceOnTimeline: { position: Schema.Int },
  /** The cell tapped in the periodic table: the atomic number of the element that belongs there. */
  PlaceInPeriodicTable: { number: Schema.Int },
  /** The part of the diagram tapped. */
  PlaceOnDiagram: { part: Schema.String },
});
export type Answer = typeof Answer.Type;

export const Verdict = Schema.Literals(["correct", "wrong"]);
export type Verdict = typeof Verdict.Type;

/** Where a Concept the Learner has had an Introduction to stands. */
export const ConceptStatus = Schema.Literals(["InProgress", "Mastered"]);
export type ConceptStatus = typeof ConceptStatus.Type;

/** How an answer moved the Mastery of one Concept. */
export const MasteryChange = Schema.Struct({
  conceptId: Schema.String,
  /** The Concept as the Learner reads it, e.g. "France (drapeau)". */
  name: Schema.String,
  previous: Schema.Int,
  mastery: Schema.Int,
  /** The Concept's new status, when the answer changed it; null otherwise. */
  became: Schema.NullOr(ConceptStatus),
});
export type MasteryChange = typeof MasteryChange.Type;

/** How an answer was graded, before its Mastery, Run and XP are worked out. */
export const Grading = Schema.Struct({
  verdict: Verdict,
  /** The correct answer, as the Learner should read it. In match pairs, the answer side of the Exercise's main Concept: the pairing itself is in `solution`. */
  correctAnswer: Face,
  /** The correct answer, shaped like the Learner's answer. */
  solution: Answer,
  /**
   * Set when a typed answer was accepted despite a typo: the name the Learner
   * meant, spelled right.
   */
  watchSpelling: Schema.optionalKey(Schema.String),
});
export type Grading = typeof Grading.Type;

/** A Run milestone reached, e.g. a Run of 5, with the bonus XP it earns. */
export const RunMilestone = Schema.Struct({ run: Schema.Int, bonus: Schema.Int });
export type RunMilestone = typeof RunMilestone.Type;

/** A Concept's Description, shown in the Feedback when the answer got that Concept wrong. */
export const ConceptDescription = Schema.Struct({
  conceptId: Schema.String,
  description: Schema.String,
});
export type ConceptDescription = typeof ConceptDescription.Type;

export const Feedback = Schema.Struct({
  ...Grading.fields,
  /** One entry per Concept the answer scored. */
  masteryChanges: Schema.Array(MasteryChange),
  /** The Run after this answer: Exercises answered right in a row in this Session, Retries included. */
  run: Schema.Int,
  /** The XP this answer earned: first-try XP, plus the bonus of a Run milestone it reached. */
  xpEarned: Schema.Int,
  /** The Run milestone this answer reached, e.g. 5, with the bonus XP it earned; null when it reached none. */
  runMilestone: Schema.NullOr(RunMilestone),
  /**
   * The Descriptions of the Concepts the answer got wrong, in the order they
   * were scored: the Exercise's own Concept, or in match pairs those whose
   * pairs were wrong. Empty after a right answer.
   */
  descriptions: Schema.Array(ConceptDescription),
});
export type Feedback = typeof Feedback.Type;

/** How far through the Session the Learner is. */
export const Progress = Schema.Struct({
  answered: Schema.Int,
  /** Exercises still to answer; in a Rumble, what is left of its fixed length. */
  remaining: Schema.Int,
  /** The Lives left: only in a Rumble. */
  lives: Schema.optionalKey(Schema.Int),
});
export type Progress = typeof Progress.Type;

/**
 * The Learner's IANA time zone, e.g. "Europe/Paris", which decides their local
 * day. The server falls back to UTC when it is missing or unknown.
 */
export const TimeZone = Schema.String;

/**
 * What a Session is built from: `Regular` introduces, practises and reviews;
 * `WeakSpots` practises only In progress Concepts, the weakest first;
 * `Rumble` asks every Concept of the Course's Completed Lessons, with a few Lives.
 */
export const SessionKind = Schema.Literals(["Regular", "WeakSpots", "Rumble"]);
export type SessionKind = typeof SessionKind.Type;

export const StartSessionRequest = Schema.Struct({
  /**
   * The device's Learner ID. Whose progress is played is the signed-in
   * Account's, if any (see {@link LearnerBelongsToAccount}); else this one's.
   */
  learnerId: Schema.String,
  /** The Course to play: a Course ID from the Course list. */
  courseId: Schema.String,
  /**
   * The Lesson of the Course to play (ADR 0004): required for a `Regular`
   * Session. `WeakSpots` and `Rumble` Sessions draw from the whole Course, whatever it says.
   */
  lessonId: Schema.optionalKey(Schema.String),
  /** `Regular` when missing. */
  kind: Schema.optionalKey(SessionKind),
  timeZone: Schema.optionalKey(TimeZone),
});

export const StartedSession = Schema.Struct({
  sessionId: Schema.String,
  exercise: Exercise,
  progress: Progress,
});
export type StartedSession = typeof StartedSession.Type;

export const AnswerRequest = Schema.Struct({
  exerciseId: Schema.String,
  answer: Answer,
  timeZone: Schema.optionalKey(TimeZone),
});
export type AnswerRequest = typeof AnswerRequest.Type;

/** Quitting a Rumble: the Learner's time zone decides their local day, as for an answer. */
export const QuitRequest = Schema.Struct({
  timeZone: Schema.optionalKey(TimeZone),
});
export type QuitRequest = typeof QuitRequest.Type;

/** How many Concepts of a group are Mastered, In progress and Unseen. */
export const ConceptCounts = Schema.Struct({
  mastered: Schema.Int,
  inProgress: Schema.Int,
  unseen: Schema.Int,
});
export type ConceptCounts = typeof ConceptCounts.Type;

/** Where the Learner stands on one Concept: a {@link ConceptStatus}, or Unseen before its Introduction. */
export const ConceptProgressStatus = Schema.Literals(["Unseen", ...ConceptStatus.literals]);
export type ConceptProgressStatus = typeof ConceptProgressStatus.Type;

/** A Concept the Learner hasn't had an Introduction to: only its ID, so nothing spoils it. */
export const UnseenConceptProgress = Schema.Struct({
  conceptId: Schema.String,
  status: Schema.Literal("Unseen"),
});
export type UnseenConceptProgress = typeof UnseenConceptProgress.Type;

/**
 * A Concept the Learner has had an Introduction to, with what they can read
 * about it again: its name, Fact and Description.
 */
export const IntroducedConceptProgress = Schema.Struct({
  conceptId: Schema.String,
  status: ConceptStatus,
  /** The Concept as the Learner reads it, e.g. "France (drapeau)". */
  name: Schema.String,
  /** The Fact its Introduction shows, e.g. the flag. */
  fact: Face,
  /** A sentence or two that gives the Concept meaning. */
  description: Schema.String,
});
export type IntroducedConceptProgress = typeof IntroducedConceptProgress.Type;

/** Where the Learner stands on one Concept; only an introduced one carries its name, Fact and Description. */
export const ConceptProgress = Schema.Union([UnseenConceptProgress, IntroducedConceptProgress]);
export type ConceptProgress = typeof ConceptProgress.Type;

export const LessonProgress = Schema.Struct({
  ...ConceptCounts.fields,
  lessonId: Schema.String,
  title: Schema.String,
  /** The Lesson IDs of its Prerequisites; none means open from the start. */
  prerequisites: Schema.Array(Schema.String),
  /** Whether a Prerequisite isn't Completed yet: it can't be played. */
  locked: Schema.Boolean,
  /** Whether its Concepts have all been Mastered at once; it stays so when Mastery drops. */
  completed: Schema.Boolean,
  /** The Lesson's Concepts, in Lesson order, with their status; Locked or not. */
  concepts: Schema.Array(ConceptProgress),
});
export type LessonProgress = typeof LessonProgress.Type;

/** How the Learner is doing on their Daily goal today, and their Streak. */
export const DailyGoal = Schema.Struct({
  /** Sessions finished today, on the Learner's local calendar; may go past the goal. */
  finishedToday: Schema.Int,
  /** Sessions to finish each day. */
  goal: Schema.Int,
  /** Consecutive days, up to today, on which the goal was met; today counts once met. */
  streak: Schema.Int,
});
export type DailyGoal = typeof DailyGoal.Type;

/**
 * A Course's best Rumble: the most Exercises answered right in one, and
 * whether it was a Clear. A Clear always beats a Rumble that isn't one, and
 * between two of the same kind the higher count wins.
 */
export const BestRumble = Schema.Struct({
  /** Exercises answered right. */
  correct: Schema.Int,
  /** Whether it was a Clear. */
  cleared: Schema.Boolean,
  /** The fixed number of Exercises of that Rumble. */
  length: Schema.Int,
});
export type BestRumble = typeof BestRumble.Type;

/**
 * Where a Learner stands in the whole Course, and in each Lesson; and, across
 * Courses, on their Daily goal and XP.
 */
export const CourseProgress = Schema.Struct({
  ...ConceptCounts.fields,
  /** In Course order. */
  lessons: Schema.Array(LessonProgress),
  dailyGoal: DailyGoal,
  /** Every XP the Learner has earned, in every Course; never decreases. */
  xp: Schema.Int,
  /** Whether a Rumble can be started: a Lesson of the Course is Completed. */
  rumbleAvailable: Schema.Boolean,
  /** The Learner's best Rumble in the Course: missing when they have never played one. */
  bestRumble: Schema.optionalKey(BestRumble),
});
export type CourseProgress = typeof CourseProgress.Type;

/** A Concept as the Learner reads it. */
export const ConceptName = Schema.Struct({
  conceptId: Schema.String,
  /** E.g. "France (drapeau)". */
  name: Schema.String,
});
export type ConceptName = typeof ConceptName.Type;

/** A Lesson, as the Learner reads it. */
export const LessonName = Schema.Struct({
  lessonId: Schema.String,
  /** E.g. "Europe de l'Ouest". */
  title: Schema.String,
});
export type LessonName = typeof LessonName.Type;

// ---------------------------------------------------------------------------
// Leagues
// ---------------------------------------------------------------------------

/** The Divisions of Leagues, lowest first: every Account starts in Bronze. */
export const divisions = [
  "Bronze",
  "Silver",
  "Gold",
  "Sapphire",
  "Ruby",
  "Emerald",
  "Amethyst",
  "Pearl",
  "Obsidian",
  "Diamond",
] as const;
export const Division = Schema.Literals(divisions);
export type Division = typeof Division.Type;

/**
 * Where a place in the League leads at the end of the week: up a Division,
 * down one, or staying.
 */
export const LeagueZone = Schema.Literals(["promotion", "stay", "demotion"]);
export type LeagueZone = typeof LeagueZone.Type;

// ---------------------------------------------------------------------------
// Achievements
// ---------------------------------------------------------------------------

/** An Achievement of the catalogue, as the Learner reads it. */
export const AchievementListing = Schema.Struct({
  /** Stable, e.g. "streak-7". */
  achievementId: Schema.String,
  /** E.g. "Une semaine sans couler". */
  title: Schema.String,
  /** What earns it, e.g. "Atteins ton objectif du jour 7 jours de suite.". */
  description: Schema.String,
});
export type AchievementListing = typeof AchievementListing.Type;

/** An Achievement with where the Learner stands on it. */
export const AchievementState = Schema.Struct({
  ...AchievementListing.fields,
  /** Whether the Learner has unlocked it; once unlocked, it stays so. */
  unlocked: Schema.Boolean,
});
export type AchievementState = typeof AchievementState.Type;

/** A place in this week's League and where it leads. */
export const LeaguePlace = Schema.Struct({
  /** From 1, for the most XP this week. */
  place: Schema.Int,
  zone: LeagueZone,
});
export type LeaguePlace = typeof LeaguePlace.Type;

/** The Account's League place before and after a Session's XP is credited. */
export const SessionLeagueChange = Schema.Struct({
  division: Division,
  /** Null when this Session is what made the Account join this week's League. */
  before: Schema.NullOr(LeaguePlace),
  after: LeaguePlace,
});
export type SessionLeagueChange = typeof SessionLeagueChange.Type;

/**
 * How a Rumble ended: a Clear with no Life lost (`PerfectClear`), a `Clear`
 * with some lost, its last Life lost (`OutOfLives`), or the Learner quit it
 * with a Life left (`Quit`). Only a Clear, perfect or not, finishes a Rumble.
 */
export const RumbleOutcome = Schema.Literals(["PerfectClear", "Clear", "OutOfLives", "Quit"]);
export type RumbleOutcome = typeof RumbleOutcome.Type;

/** How a Rumble went, shown in its summary. */
export const RumbleResult = Schema.Struct({
  outcome: RumbleOutcome,
  /** Exercises answered right. */
  correct: Schema.Int,
  /** Its fixed number of Exercises. */
  length: Schema.Int,
  /** The Course's best Rumble before this one: missing when it was the first. */
  bestBefore: Schema.optionalKey(BestRumble),
  /** The Course's best Rumble after this one. */
  bestAfter: BestRumble,
  /** Whether this Rumble set the Course's best: it beat `bestBefore`, or was the first. */
  newBest: Schema.Boolean,
});
export type RumbleResult = typeof RumbleResult.Type;

/** How the Session went, shown when it ends. */
export const SessionSummary = Schema.Struct({
  /** Exercises answered right the first time they were asked; Retries don't count. */
  firstTry: Schema.Struct({
    correct: Schema.Int,
    total: Schema.Int,
    /** `correct` out of `total`, as a whole percentage. */
    accuracy: Schema.Int,
  }),
  /** The Concepts given an Introduction in this Session, in the order they were shown. */
  introduced: Schema.Array(ConceptName),
  /** The Concepts that were not Mastered when the Session started and are now. */
  newlyMastered: Schema.Array(ConceptName),
  /** The Lessons of the Course that became Completed during this Session, in Course order. */
  lessonsCompleted: Schema.Array(LessonName),
  /** The Lessons of the Course that were Locked when the Session started and no longer are, in Course order. */
  lessonsOpened: Schema.Array(LessonName),
  /** Course progress, the Daily goal and the XP total, this Session included. */
  courseProgress: CourseProgress,
  /** Whether finishing this Session is what met today's Daily goal; a Rumble that isn't a Clear never does. */
  dailyGoalJustMet: Schema.Boolean,
  /**
   * XP this Session earned: per Exercise right the first time and Run
   * milestones, plus the finishing and perfect bonuses when it was finished.
   */
  xpEarned: Schema.Int,
  /** The Achievements this Session unlocked, in catalogue order; each unlocks only once. */
  achievementsUnlocked: Schema.Array(AchievementListing),
  /** Where the Session moved the Account in this week's League; null when anonymous. */
  league: Schema.NullOr(SessionLeagueChange),
  /** How the Rumble went: only for a Rumble. */
  rumble: Schema.optionalKey(RumbleResult),
});
export type SessionSummary = typeof SessionSummary.Type;

/**
 * What comes after an answer: another Exercise, or the end of the Session.
 * `Finished` comes at any end, a Rumble's last Life lost included: its summary
 * says whether the Rumble was Cleared.
 */
export const Next = Schema.TaggedUnion({
  NextExercise: { exercise: Exercise, progress: Progress },
  Finished: { progress: Progress, summary: SessionSummary },
});
export type Next = typeof Next.Type;

export const AnsweredExercise = Schema.Struct({
  feedback: Feedback,
  next: Next,
});
export type AnsweredExercise = typeof AnsweredExercise.Type;

export class SessionNotFound extends Schema.TaggedError<SessionNotFound>()(
  "SessionNotFound",
  { sessionId: Schema.String },
  { httpApiStatus: 404 },
) {}

export class ExerciseNotCurrent extends Schema.TaggedError<ExerciseNotCurrent>()(
  "ExerciseNotCurrent",
  { exerciseId: Schema.String },
  { httpApiStatus: 409 },
) {}

/** A Weak spots Session was asked for, but the Learner has no In progress Concept. */
export class NothingInProgress extends Schema.TaggedError<NothingInProgress>()(
  "NothingInProgress",
  { learnerId: Schema.String },
  { httpApiStatus: 409 },
) {}

/** A Rumble was asked for, but the Learner has no Completed Lesson in the Course. */
export class NoLessonCompleted extends Schema.TaggedError<NoLessonCompleted>()(
  "NoLessonCompleted",
  { courseId: Schema.String },
  { httpApiStatus: 409 },
) {}

/** Only a Rumble can be quit: other kinds of Session are played to their end. */
export class NotARumble extends Schema.TaggedError<NotARumble>()(
  "NotARumble",
  { sessionId: Schema.String },
  { httpApiStatus: 409 },
) {}

/** No Course has this Course ID. */
export class CourseNotFound extends Schema.TaggedError<CourseNotFound>()(
  "CourseNotFound",
  { courseId: Schema.String },
  { httpApiStatus: 404 },
) {}

/**
 * The Course has no Lesson with this Lesson ID, or a Regular Session was asked
 * for without one (`lessonId` missing).
 */
export class LessonNotFound extends Schema.TaggedError<LessonNotFound>()(
  "LessonNotFound",
  { courseId: Schema.String, lessonId: Schema.optionalKey(Schema.String) },
  { httpApiStatus: 404 },
) {}

/** The Lesson is Locked for this Learner: a Prerequisite isn't Completed yet. */
export class LessonLocked extends Schema.TaggedError<LessonLocked>()(
  "LessonLocked",
  { courseId: Schema.String, lessonId: Schema.String },
  { httpApiStatus: 403 },
) {}

/**
 * This Learner ID's progress belongs to an Account: it can only be reached by
 * signing in to that Account. The device should make itself a new Learner ID.
 */
export class LearnerBelongsToAccount extends Schema.TaggedError<LearnerBelongsToAccount>()(
  "LearnerBelongsToAccount",
  { learnerId: Schema.String },
  { httpApiStatus: 403 },
) {}

export const SessionsGroup = HttpApiGroup.make("sessions")
  .add(
    HttpApiEndpoint.post("start", "/", {
      payload: StartSessionRequest,
      success: StartedSession,
      error: [
        CourseNotFound,
        LessonNotFound,
        LessonLocked,
        NothingInProgress,
        NoLessonCompleted,
        LearnerBelongsToAccount,
      ],
    }),
  )
  .add(
    HttpApiEndpoint.post("answer", "/:sessionId/answers", {
      params: { sessionId: Schema.String },
      payload: AnswerRequest,
      success: AnsweredExercise,
      error: [SessionNotFound, ExerciseNotCurrent],
    }),
  )
  .add(
    /**
     * Quits a Rumble in play. It ends just like losing its last Life: the
     * answers given keep their Mastery changes and XP, but it isn't finished.
     * A Session already over is gone: `SessionNotFound`.
     */
    HttpApiEndpoint.post("quit", "/:sessionId/quit", {
      params: { sessionId: Schema.String },
      payload: QuitRequest,
      success: SessionSummary,
      error: [SessionNotFound, NotARumble],
    }),
  )
  .prefix("/sessions");

/** A Concept the Learner has had an Introduction to, with the Course and Lesson it sits in. */
export const MetConcept = Schema.Struct({
  courseId: Schema.String,
  lessonId: Schema.String,
  lessonTitle: Schema.String,
  concept: IntroducedConceptProgress,
});
export type MetConcept = typeof MetConcept.Type;

export const ProgressGroup = HttpApiGroup.make("progress")
  .add(
    /**
     * `learnerId` is the device's Learner ID: when signed in, the progress read
     * is the Account's, whichever device asks.
     */
    HttpApiEndpoint.get("course", "/learners/:learnerId/courses/:courseId/progress", {
      params: { learnerId: Schema.String, courseId: Schema.String },
      query: { timeZone: Schema.optionalKey(TimeZone) },
      success: CourseProgress,
      error: [CourseNotFound, LearnerBelongsToAccount],
    }),
  )
  .add(
    /**
     * The Learner's Daily goal and Streak, across Courses. `learnerId` is the
     * device's Learner ID: when signed in, it is the Account's.
     */
    HttpApiEndpoint.get("dailyGoal", "/learners/:learnerId/daily-goal", {
      params: { learnerId: Schema.String },
      query: { timeZone: Schema.optionalKey(TimeZone) },
      success: DailyGoal,
      error: LearnerBelongsToAccount,
    }),
  )
  .add(
    /**
     * Every Concept the Learner has met, across the Courses, in Course then
     * Lesson order: what search looks in, read in one request. `learnerId` is
     * the device's Learner ID: when signed in, it is the Account's.
     */
    HttpApiEndpoint.get("concepts", "/learners/:learnerId/concepts", {
      params: { learnerId: Schema.String },
      success: Schema.Array(MetConcept),
      error: LearnerBelongsToAccount,
    }),
  );

// ---------------------------------------------------------------------------
// Courses
// ---------------------------------------------------------------------------

/**
 * A Course's or a Tag's colour, from a fixed set: the web app maps it to
 * theme tokens (`data-course-color`).
 */
export const CourseColor = Schema.Literals(courseColors);
export type CourseColor = typeof CourseColor.Type;

/** A Course's icon, from a fixed set the web app knows how to draw. */
export const CourseIcon = Schema.Literals(courseIcons);
export type CourseIcon = typeof CourseIcon.Type;

/** A label grouping Courses across the catalogue, which the Learner filters the Course list by. */
export const CourseTag = Schema.Struct({
  /** As the Learner reads it, e.g. "Histoire"; unique among Tags. */
  title: Schema.String,
  color: CourseColor,
});
export type CourseTag = typeof CourseTag.Type;

/** A Course as the Course list shows it. */
export const CourseListing = Schema.Struct({
  /** Stable, e.g. "flags-and-capitals": what starting a Session and reading progress take. */
  courseId: Schema.String,
  /** As the Learner reads it, e.g. "Pays du monde". */
  title: Schema.String,
  /** Its Tags, its main Tag first: what the Course list filters by. */
  tags: Schema.NonEmptyArray(CourseTag),
  /** The colour every screen of the Course is themed with: its main Tag's. */
  color: CourseColor,
  /** The icon the Course is recognised by. */
  icon: CourseIcon,
});
export type CourseListing = typeof CourseListing.Type;

export const CoursesGroup = HttpApiGroup.make("courses").add(
  /** Every Course, in the order the home page shows them. */
  HttpApiEndpoint.get("list", "/courses", { success: Schema.Array(CourseListing) }),
);

export const AchievementsGroup = HttpApiGroup.make("achievements").add(
  /**
   * Every Achievement of the catalogue, in catalogue order, with the Learner's
   * state on each. `learnerId` is the device's Learner ID: when signed in, the
   * Achievements read are the Account's, whichever device asks.
   */
  HttpApiEndpoint.get("list", "/learners/:learnerId/achievements", {
    params: { learnerId: Schema.String },
    success: Schema.Array(AchievementState),
    error: LearnerBelongsToAccount,
  }),
);

/** One Account in its League's ranking. */
export const LeagueStanding = Schema.Struct({
  /** 1 for the most XP this week. */
  place: Schema.Int,
  /** The Account's name, as its owner gave it. */
  name: Schema.String,
  /** XP earned this week. */
  xp: Schema.Int,
  /** Whether this is the Account that asked. */
  you: Schema.Boolean,
  zone: LeagueZone,
});
export type LeagueStanding = typeof LeagueStanding.Type;

/** How a League ended for an Account: up a Division, the same one, or down. */
export const LeagueOutcome = Schema.Literals(["promoted", "stayed", "demoted"]);
export type LeagueOutcome = typeof LeagueOutcome.Type;

/** How the Account's last League ended, told once on the League page. */
export const LeagueWeekResult = Schema.Struct({
  /** Final place in that League, from 1. */
  place: Schema.Int,
  outcome: LeagueOutcome,
  /** That League's Division. */
  from: Division,
  /** The Division the Account is in now. */
  to: Division,
});
export type LeagueWeekResult = typeof LeagueWeekResult.Type;

/**
 * The signed-in Account's League this week: none when anonymous (Leagues need
 * an Account), not joined until it earns XP this week, else its ranking.
 */
export const LeagueStatus = Schema.TaggedUnion({
  NoAccount: {},
  NotJoined: {
    division: Division,
    /** When this week ends, in epoch milliseconds (server clock, UTC weeks from Monday). */
    weekEndsAt: Schema.Number,
    /** How the Account's last League ended: only the first time the page asks after it ended. */
    lastWeek: Schema.optionalKey(LeagueWeekResult),
  },
  Ranked: {
    division: Division,
    weekEndsAt: Schema.Number,
    lastWeek: Schema.optionalKey(LeagueWeekResult),
    /** The Account's own place in `standings`. */
    place: Schema.Int,
    /** Every Account of the League, by XP earned this week, most first. */
    standings: Schema.Array(LeagueStanding),
  },
});
export type LeagueStatus = typeof LeagueStatus.Type;

export const LeaguesGroup = HttpApiGroup.make("leagues").add(
  /** The League of the Account the request is signed in to. */
  HttpApiEndpoint.get("current", "/league", { success: LeagueStatus }),
);

// ---------------------------------------------------------------------------
// Tips
// ---------------------------------------------------------------------------

/** Every Tip Lolo can give, each once ever, whatever the Course. */
export const tipIds = [
  "courses",
  "lessons",
  "locked",
  "weak-spots",
  "rumble",
  "introduction",
  "retry",
  "recall-game",
  "xp",
  "daily-goal",
  "streak",
  "achievements",
  "league",
  "account",
] as const;
export const TipId = Schema.Literals(tipIds);
export type TipId = typeof TipId.Type;

export const TipsGroup = HttpApiGroup.make("tips")
  .add(
    /**
     * The Tips the Learner has seen, in catalogue order. `learnerId` is the
     * device's Learner ID: when signed in, the Tips read are the Account's.
     */
    HttpApiEndpoint.get("seen", "/learners/:learnerId/tips", {
      params: { learnerId: Schema.String },
      success: Schema.Array(TipId),
      error: LearnerBelongsToAccount,
    }),
  )
  .add(
    /** Marks one Tip seen: it never shows again. Marking it again changes nothing. */
    HttpApiEndpoint.post("markSeen", "/learners/:learnerId/tips/:tipId/seen", {
      params: { learnerId: Schema.String, tipId: TipId },
      error: LearnerBelongsToAccount,
    }),
  )
  .add(
    /** Marks every Tip seen: "Ne plus afficher de Tips". */
    HttpApiEndpoint.post("markAllSeen", "/learners/:learnerId/tips/seen", {
      params: { learnerId: Schema.String },
      error: LearnerBelongsToAccount,
    }),
  )
  .add(
    /** Marks every Tip unseen, so each shows again at its moment: "Revoir les Tips". */
    HttpApiEndpoint.delete("reset", "/learners/:learnerId/tips/seen", {
      params: { learnerId: Schema.String },
      error: LearnerBelongsToAccount,
    }),
  );

// Single source of truth: the server implements it, the web app derives a client from it.
export const Api = HttpApi.make("api")
  .add(HealthGroup)
  .add(SessionsGroup)
  .add(ProgressGroup)
  .add(CoursesGroup)
  .add(AchievementsGroup)
  .add(LeaguesGroup)
  .add(TipsGroup)
  .prefix("/api");
