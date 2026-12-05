import type { Answer, Exercise, Face, Game } from "@vca2/contracts";
import { Effect, Random } from "effect";
import type { CourseShape, Question } from "./Course.ts";
import type { MasteryRow } from "./ProgressStore.ts";
import type { TuningShape } from "./Tuning.ts";

/** An Exercise as the server keeps it: what the Learner sees, and its answer. */
export interface PlannedExercise {
  readonly exercise: Exercise;
  /** The Concept the Exercise asks about. */
  readonly conceptId: string;
  readonly correctAnswer: Face;
  readonly solution: Answer;
  /** For Games where the Learner types: every name accepted. */
  readonly accepted?: ReadonlyArray<string>;
}

/**
 * Recall Games: the Learner produces the answer with no options shown. Every
 * other Game is a Recognition Game.
 */
const recallGames: ReadonlySet<Game["_tag"]> = new Set([
  "TypeAnswer",
  "PickOnMap",
]);

const pick = <A>(items: ReadonlyArray<A>) =>
  Random.nextIntBetween(0, items.length, { halfOpen: true }).pipe(
    Effect.map((index) => items[index]!),
  );

/** Picks one item, each as likely as its weight. */
const pickWeighted = <A>(items: ReadonlyArray<A>, weight: (item: A) => number) =>
  Effect.map(Random.next, (draw) => {
    let left = draw * items.reduce((sum, item) => sum + weight(item), 0);
    for (const item of items) {
      left -= weight(item);
      if (left < 0) return item;
    }
    return items[items.length - 1]!;
  });

const sameFace = (a: Face, b: Face) => JSON.stringify(a) === JSON.stringify(b);

/** One Exercise to plan: the Concept it asks about, and how. */
interface Slot {
  readonly conceptId: string;
  readonly introduce: boolean;
  readonly review: boolean;
  /** Whether Recall Games may be used: the Concept's Mastery has reached the unlock level. */
  readonly recall: boolean;
}

/**
 * Plans a Session from the Learner's Mastery rows (ADR 0001): Unseen
 * Concepts are introduced in Course order, one every other Exercise, while
 * fewer than the cap are In progress; the other Exercises practice In-progress
 * Concepts, weighted toward the lowest Mastery; and a few Reviews of Mastered Concepts are mixed in.
 * Recall Games are used only for Concepts whose Mastery has reached the unlock level.
 * Wrong options are drawn from introduced Concepts first, then from the same Lesson.
 */
export const buildSession = Effect.fn("buildSession")(function* (
  course: CourseShape,
  rows: ReadonlyArray<MasteryRow>,
  tuning: TuningShape,
) {
  const inCourse = course.lessons.flatMap((lesson) => lesson.conceptIds);
  const masteryOf = new Map(rows.map((row) => [row.conceptId, row.mastery]));
  const seen = inCourse.filter((id) => masteryOf.has(id));
  const mastered = seen.filter((id) => masteryOf.get(id)! >= tuning.masteryThreshold);
  const inProgress = seen.filter((id) => masteryOf.get(id)! < tuning.masteryThreshold);
  const freeSlots = Math.max(0, tuning.inProgressCap - inProgress.length);
  const toIntroduce = inCourse
    .filter((id) => !masteryOf.has(id))
    .slice(0, Math.min(tuning.newConceptsPerSession, freeSlots));

  const reviewCount =
    mastered.length === 0
      ? 0
      : yield* Random.nextIntBetween(tuning.reviewsPerSession.min, tuning.reviewsPerSession.max);
  // The lower a Concept's Mastery, the more often it is practiced.
  const weight = (id: string) => Math.max(1, tuning.masteryThreshold - (masteryOf.get(id) ?? 0));
  const slot = (conceptId: string, introduce: boolean, review: boolean): Slot => ({
    conceptId,
    introduce,
    review,
    recall: (masteryOf.get(conceptId) ?? 0) >= tuning.recallUnlockMastery,
  });
  const slots: Array<Slot> = [];
  const practiced = [...inProgress];
  let previous: string | undefined;
  for (let index = 0; index < tuning.sessionLength - reviewCount; index++) {
    const introduce = toIntroduce.length > 0 && (practiced.length === 0 || index % 2 === 0);
    let conceptId: string;
    if (introduce) {
      conceptId = toIntroduce.shift()!;
      practiced.push(conceptId);
    } else {
      if (practiced.length === 0) break;
      const others = practiced.filter((id) => id !== previous);
      conceptId = yield* pickWeighted(others.length > 0 ? others : practiced, weight);
    }
    slots.push(slot(conceptId, introduce, false));
    previous = conceptId;
  }

  // With nothing left to practice, the whole Session reviews Mastered Concepts.
  const reviews =
    slots.length === 0
      ? Array.from(
          { length: tuning.sessionLength },
          (_, index) => mastered[index % mastered.length]!,
        )
      : (yield* Random.shuffle(mastered)).slice(0, reviewCount);
  for (const conceptId of yield* Random.shuffle(reviews)) {
    const at = yield* Random.nextIntBetween(0, slots.length);
    slots.splice(at, 0, slot(conceptId, false, true));
  }

  const lessonOf = new Map(
    course.lessons.flatMap((lesson) => lesson.conceptIds.map((id) => [id, lesson.id] as const)),
  );
  const introduced = new Set(seen);
  const planned: Array<PlannedExercise> = [];
  for (const [index, slot] of slots.entries()) {
    introduced.add(slot.conceptId);
    // Wrong options come first from introduced Concepts, then from the same Lesson, then from anywhere.
    const tiers = [
      inCourse.filter((id) => introduced.has(id)),
      inCourse.filter(
        (id) => !introduced.has(id) && lessonOf.get(id) === lessonOf.get(slot.conceptId),
      ),
      inCourse.filter(
        (id) => !introduced.has(id) && lessonOf.get(id) !== lessonOf.get(slot.conceptId),
      ),
    ];
    const candidates: Array<string> = [];
    for (const tier of tiers) candidates.push(...(yield* Random.shuffle(tier)));
    planned.push(yield* planExercise(course, candidates, slot, `${index + 1}`));
  }
  return planned;
});

const optionCount = 4;

const planExercise = Effect.fn("planExercise")(function* (
  course: CourseShape,
  /** Concepts whose answers may be wrong options, most wanted first. */
  candidates: ReadonlyArray<string>,
  slot: Slot,
  exerciseId: string,
) {
  const question = yield* pick(
    course
      .questions(slot.conceptId)
      .filter((candidate) => slot.recall || !recallGames.has(candidate.game)),
  );
  const exercise = {
    id: exerciseId,
    review: slot.review,
    introductions: slot.introduce ? [course.introduction(slot.conceptId)] : [],
  };
  switch (question.game) {
    case "MultipleChoice":
      return yield* planMultipleChoice(course, candidates, slot, question, exercise);
    case "TypeAnswer":
      return planTypeAnswer(slot, question, exercise);
    case "PickOnMap":
      return planPickOnMap(slot, question, exercise);
  }
});

/** What every Exercise carries, whatever its Game. */
type ExerciseBase = Omit<Exercise, "game">;

const planMultipleChoice = Effect.fn("planMultipleChoice")(function* (
  course: CourseShape,
  candidates: ReadonlyArray<string>,
  { conceptId }: Slot,
  question: Question,
  exercise: ExerciseBase,
) {
  const wrongAnswers: Array<Face> = [];
  for (const otherId of candidates) {
    if (wrongAnswers.length === optionCount - 1) break;
    if (otherId === conceptId) continue;
    const other = course.questions(otherId).find((candidate) => candidate.key === question.key);
    if (other === undefined || sameFace(other.answer, question.answer)) continue;
    if (wrongAnswers.some((face) => sameFace(face, other.answer))) continue;
    wrongAnswers.push(other.answer);
  }
  const faces = yield* Random.shuffle([question.answer, ...wrongAnswers]);
  const options = faces.map((face, index) => ({ id: `${index + 1}`, face }));
  const correct = options.find((option) => option.face === question.answer)!;

  return {
    exercise: {
      ...exercise,
      game: { _tag: "MultipleChoice", question: question.text, prompt: question.prompt, options },
    },
    conceptId,
    correctAnswer: question.answer,
    solution: { _tag: "MultipleChoice", optionId: correct.id },
  } satisfies PlannedExercise;
});

const planTypeAnswer = (
  { conceptId }: Slot,
  question: Question,
  exercise: ExerciseBase,
): PlannedExercise => {
  const shown = question.answer._tag === "Text" ? question.answer.text : "";
  return {
    exercise: {
      ...exercise,
      game: { _tag: "TypeAnswer", question: question.text, prompt: question.prompt },
    },
    conceptId,
    correctAnswer: question.answer,
    solution: { _tag: "TypeAnswer", text: shown },
    accepted: question.accepted ?? [shown],
  };
};

const planPickOnMap = (
  { conceptId }: Slot,
  question: Question,
  exercise: ExerciseBase,
): PlannedExercise => {
  const countryCode = question.answer._tag === "Map" ? question.answer.countryCode : "";
  return {
    exercise: {
      ...exercise,
      game: { _tag: "PickOnMap", question: question.text, prompt: question.prompt },
    },
    conceptId,
    correctAnswer: question.answer,
    solution: { _tag: "PickOnMap", countryCode },
  };
};
