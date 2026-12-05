import { Schema } from "effect";
import { HttpApi, HttpApiEndpoint, HttpApiGroup } from "effect/http-api";

export const HealthStatus = Schema.Struct({ status: Schema.Literal("ok") });

export const HealthGroup = HttpApiGroup.make("health").add(
  HttpApiEndpoint.get("check", "/health", { success: HealthStatus }),
);

// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------

/** Something the web app shows the Learner: a piece of text or a flag. */
export const Face = Schema.TaggedUnion({
  Text: { text: Schema.String },
  Flag: { countryCode: Schema.String },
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
});
export type Introduction = typeof Introduction.Type;

export const Option = Schema.Struct({ id: Schema.String, face: Face });
export type Option = typeof Option.Type;

/** The Game an Exercise uses, with its Game-specific data. */
export const Game = Schema.TaggedUnion({
  MultipleChoice: {
    /** The instruction, e.g. "À quel pays appartient ce drapeau ?". */
    question: Schema.String,
    prompt: Face,
    options: Schema.Array(Option),
  },
  MatchPairs: {
    /** The instruction, e.g. "Associe chaque drapeau à son pays". */
    question: Schema.String,
    /** The prompt side of each pair, e.g. the flags. */
    left: Schema.Array(Option),
    /** The answer side of each pair, e.g. the country names, in another order. */
    right: Schema.Array(Option),
    /** The correct pairing, so the client can lock pairs in or flag them instantly. */
    pairs: Schema.Array(Schema.Struct({ left: Schema.String, right: Schema.String })),
  },
});
export type Game = typeof Game.Type;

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

export const Feedback = Schema.Struct({
  verdict: Verdict,
  /** The correct answer, as the Learner should read it. In match pairs, the answer side of the Exercise's main Concept: the pairing itself is in `solution`. */
  correctAnswer: Face,
  /** The correct answer, shaped like the Learner's answer. */
  solution: Answer,
  /** One entry per Concept the answer scored. */
  masteryChanges: Schema.Array(MasteryChange),
});
export type Feedback = typeof Feedback.Type;

/** How far through the Session the Learner is. */
export const Progress = Schema.Struct({
  answered: Schema.Int,
  remaining: Schema.Int,
});
export type Progress = typeof Progress.Type;

export const StartSessionRequest = Schema.Struct({ learnerId: Schema.String });

export const StartedSession = Schema.Struct({
  sessionId: Schema.String,
  exercise: Exercise,
  progress: Progress,
});
export type StartedSession = typeof StartedSession.Type;

export const AnswerRequest = Schema.Struct({
  exerciseId: Schema.String,
  answer: Answer,
});
export type AnswerRequest = typeof AnswerRequest.Type;

/** What comes after an answer: another Exercise, or the end of the Session. */
export const Next = Schema.TaggedUnion({
  NextExercise: { exercise: Exercise, progress: Progress },
  Finished: { progress: Progress },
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

export const SessionsGroup = HttpApiGroup.make("sessions")
  .add(
    HttpApiEndpoint.post("start", "/", {
      payload: StartSessionRequest,
      success: StartedSession,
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
  .prefix("/sessions");

// Single source of truth: the server implements it, the web app derives a client from it.
export const Api = HttpApi.make("api").add(HealthGroup).add(SessionsGroup).prefix("/api");
