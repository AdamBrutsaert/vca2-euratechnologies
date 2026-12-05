import type { Answer, Exercise, Face } from "@vca2/contracts";
import { Effect, Random } from "effect";
import type { CourseShape } from "./Course.ts";
import type { MasteryRow } from "./ProgressStore.ts";
import type { TuningShape } from "./Tuning.ts";

/** An Exercise as the server keeps it: what the Learner sees, and its answer. */
export interface PlannedExercise {
  readonly exercise: Exercise;
  /** The Concept the Exercise asks about. */
  readonly conceptId: string;
  readonly correctAnswer: Face;
  readonly solution: Answer;
}

const pick = <A>(items: ReadonlyArray<A>) =>
  Random.nextIntBetween(0, items.length, { halfOpen: true }).pipe(
    Effect.map((index) => items[index]!),
  );

const sameFace = (a: Face, b: Face) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Plans a Session from the Learner's Mastery rows: Unseen Concepts are
 * introduced in Course order, one every other Exercise, and the other
 * Exercises practice Concepts the Learner has already been introduced to.
 */
export const buildSession = Effect.fn("buildSession")(function* (
  course: CourseShape,
  rows: ReadonlyArray<MasteryRow>,
  tuning: TuningShape,
) {
  const inCourse = course.lessons.flatMap((lesson) => lesson.conceptIds);
  const seen = new Set(rows.map((row) => row.conceptId));
  const introduced = inCourse.filter((id) => seen.has(id));
  const inProgress = rows.filter((row) => row.mastery < tuning.masteryThreshold).length;
  const freeSlots = Math.max(0, tuning.inProgressCap - inProgress);
  const toIntroduce = inCourse
    .filter((id) => !seen.has(id))
    .slice(0, Math.min(tuning.newConceptsPerSession, freeSlots));

  const planned: Array<PlannedExercise> = [];
  let previous: string | undefined;
  for (let index = 0; index < tuning.sessionLength; index++) {
    const introduceNow = toIntroduce.length > 0 && (introduced.length === 0 || index % 2 === 0);
    let conceptId: string;
    if (introduceNow) {
      conceptId = toIntroduce.shift()!;
      introduced.push(conceptId);
    } else {
      if (introduced.length === 0) break;
      const others = introduced.filter((id) => id !== previous);
      conceptId = yield* pick(others.length > 0 ? others : introduced);
    }
    planned.push(yield* planExercise(course, inCourse, conceptId, `${index + 1}`, introduceNow));
    previous = conceptId;
  }
  return planned;
});

const optionCount = 4;

const planExercise = Effect.fn("planExercise")(function* (
  course: CourseShape,
  inCourse: ReadonlyArray<string>,
  conceptId: string,
  exerciseId: string,
  introduce: boolean,
) {
  const question = yield* pick(
    course.questions(conceptId).filter((candidate) => candidate.game === "MultipleChoice"),
  );
  const wrongAnswers: Array<Face> = [];
  for (const otherId of yield* Random.shuffle(inCourse)) {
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
      id: exerciseId,
      introductions: introduce ? [course.introduction(conceptId)] : [],
      game: { _tag: "MultipleChoice", question: question.text, prompt: question.prompt, options },
    },
    conceptId,
    correctAnswer: question.answer,
    solution: { _tag: "MultipleChoice", optionId: correct.id },
  } satisfies PlannedExercise;
});
