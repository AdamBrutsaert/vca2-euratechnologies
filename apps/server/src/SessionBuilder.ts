import { type Answer, type Exercise, type Face, recallGames } from "@vca2/contracts";
import { Duration, Effect, Random } from "effect";
import type { CourseLesson, CourseShape, ExerciseTemplate, Years } from "./Course.ts";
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
  /** For Games where the Learner types: whether no typo is forgiven. */
  readonly exact?: boolean;
  /** In a match pairs Exercise: each Concept paired, its two items, and the Exercise it comes back as when mismatched. */
  readonly matchPairs?: ReadonlyArray<MatchedConcept>;
}

export interface MatchedConcept {
  readonly conceptId: string;
  readonly left: string;
  readonly right: string;
  readonly retry: PlannedExercise;
}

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
 * Plans a Session in one Lesson from the Learner's Mastery rows (ADR 0004):
 * the Lesson's Unseen Concepts are introduced in Course order, one every other
 * Exercise, while fewer than the cap of the Lesson's Concepts are In progress;
 * the other Exercises practice the Lesson's In-progress Concepts, weighted
 * toward the lowest Mastery; and a few Reviews of the Lesson's Mastered
 * Concepts answered longest ago are mixed in, plus one Review of the Mastered
 * Concept of another Lesson of the Course answered longest ago, when there is one.
 * With nothing left to practice in the Lesson, the whole Session is Reviews.
 * Recall Games are used only for Concepts whose Mastery has reached the unlock level.
 */
export const buildSession = Effect.fn("buildSession")(function* (
  course: CourseShape,
  lesson: CourseLesson,
  rows: ReadonlyArray<MasteryRow>,
  tuning: TuningShape,
) {
  const inCourse = course.lessons.flatMap((other) => other.conceptIds);
  const inLesson = new Set(lesson.conceptIds);
  const masteryOf = new Map(rows.map((row) => [row.conceptId, row.mastery]));
  const lastAnsweredAt = new Map(rows.map((row) => [row.conceptId, row.lastAnsweredAt]));
  const seen = inCourse.filter((id) => masteryOf.has(id));
  const isMastered = (id: string) => masteryOf.get(id)! >= tuning.masteryThreshold;
  const mastered = seen.filter((id) => inLesson.has(id) && isMastered(id));
  const masteredElsewhere = seen.filter((id) => !inLesson.has(id) && isMastered(id));
  const inProgress = seen.filter((id) => inLesson.has(id) && !isMastered(id));
  // The cap counts the Lesson's own In progress Concepts only.
  const freeSlots = Math.max(0, tuning.inProgressCap - inProgress.length);
  const toIntroduce = lesson.conceptIds
    .filter((id) => !masteryOf.has(id))
    .slice(0, Math.min(tuning.newConceptsPerSession, freeSlots));

  const reviewCount =
    mastered.length === 0
      ? 0
      : yield* Random.nextIntBetween(tuning.reviewsPerSession.min, tuning.reviewsPerSession.max);
  const otherReviewCount = masteredElsewhere.length === 0 ? 0 : 1;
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
  const { use, canUse } = exerciseCounter(tuning);
  let previous: string | undefined;
  for (let index = 0; index < tuning.sessionLength - reviewCount - otherReviewCount; index++) {
    const practicable = practiced.filter(canUse);
    const introduce = toIntroduce.length > 0 && (practicable.length === 0 || index % 2 === 0);
    let conceptId: string;
    if (introduce) {
      conceptId = toIntroduce.shift()!;
      practiced.push(conceptId);
    } else {
      // A Session may come out shorter when its few Concepts have all been used up.
      if (practicable.length === 0) break;
      const others = practicable.filter((id) => id !== previous);
      conceptId = yield* pickWeighted(others.length > 0 ? others : practicable, weight);
    }
    slots.push(slot(conceptId, introduce, false));
    use(conceptId);
    previous = conceptId;
  }

  // Reviews take the Mastered Concepts answered longest ago, ties in random order.
  const reviewLine = Effect.fnUntraced(function* (ids: ReadonlyArray<string>) {
    return [...(yield* Random.shuffle(ids))].sort(
      (a, b) => lastAnsweredAt.get(a)! - lastAnsweredAt.get(b)!,
    );
  });
  const lessonLine = yield* reviewLine(mastered);
  const otherLine = yield* reviewLine(masteredElsewhere);
  // With nothing left to practice, the whole Session reviews the Lesson's Mastered Concepts.
  const lessonReviews =
    slots.length === 0 && lessonLine.length > 0
      ? Array.from(
          { length: tuning.sessionLength - otherReviewCount },
          (_, index) => lessonLine[index % lessonLine.length]!,
        )
      : lessonLine.slice(0, reviewCount);
  const reviews = [...lessonReviews, ...otherLine.slice(0, otherReviewCount)];
  for (const conceptId of yield* Random.shuffle(reviews)) {
    const at = yield* Random.nextIntBetween(0, slots.length);
    slots.splice(at, 0, slot(conceptId, false, true));
    use(conceptId);
  }

  return yield* planSlots(course, tuning, seen, slots, { use, canUse }, () => true);
});

/**
 * Plans a Weak spots Session: In progress Concepts only, no Introductions and
 * no Reviews. Each Concept's priority is how far its Mastery is below the
 * threshold, plus `weakSpotsRecencyWeight` times how recently it was answered
 * wrong (1 just now, down to 0 at `weakSpotsRecencyWindow` or never). Concepts
 * are taken highest priority first, ties in random order, each in up to
 * `exercisesPerConcept` Exercises, until `sessionLength` is reached: with few
 * In progress Concepts the Session is shorter. The Exercises go round the
 * chosen Concepts, so the same one is not asked twice in a row.
 * Returns an empty Session when nothing is In progress.
 */
export const buildWeakSpotsSession = Effect.fn("buildWeakSpotsSession")(function* (
  course: CourseShape,
  rows: ReadonlyArray<MasteryRow>,
  tuning: TuningShape,
  /** The current time, in epoch milliseconds. */
  now: number,
) {
  const inCourse = new Set(course.lessons.flatMap((lesson) => lesson.conceptIds));
  const seenRows = rows.filter((row) => inCourse.has(row.conceptId));
  const window = Duration.toMillis(tuning.weakSpotsRecencyWindow);
  const priority = (row: MasteryRow) => {
    const recency =
      row.lastWrongAt === null ? 0 : Math.max(0, 1 - (now - row.lastWrongAt) / window);
    return tuning.masteryThreshold - row.mastery + tuning.weakSpotsRecencyWeight * recency;
  };
  // Shuffled first, so the stable sort leaves ties in random order.
  const ranked = [
    ...(yield* Random.shuffle(seenRows.filter((row) => row.mastery < tuning.masteryThreshold))),
  ].sort((a, b) => priority(b) - priority(a));

  const allotted: Array<{ readonly row: MasteryRow; left: number }> = [];
  let planned = 0;
  for (const row of ranked) {
    if (planned === tuning.sessionLength) break;
    const count = Math.min(tuning.exercisesPerConcept, tuning.sessionLength - planned);
    allotted.push({ row, left: count });
    planned += count;
  }
  const counter = exerciseCounter(tuning);
  const slots: Array<Slot> = [];
  while (slots.length < planned) {
    for (const entry of allotted) {
      if (entry.left === 0) continue;
      entry.left--;
      slots.push({
        conceptId: entry.row.conceptId,
        introduce: false,
        review: false,
        recall: entry.row.mastery >= tuning.recallUnlockMastery,
      });
      counter.use(entry.row.conceptId);
    }
  }
  const weak = new Set(ranked.map((row) => row.conceptId));
  return yield* planSlots(
    course,
    tuning,
    seenRows.map((row) => row.conceptId),
    slots,
    counter,
    (id) => weak.has(id),
  );
});

/** Whether a Rumble can be played in a Course: once any of its Lessons is `completed`. */
export const rumbleAvailable = (completed: ReadonlySet<string>): boolean => completed.size > 0;

/**
 * Plans a Rumble: `rumbleLength` Exercises about the Concepts of the Course's
 * `completed` Lessons, whatever their Mastery now, with no Introductions and no
 * Reviews. The Concepts are shuffled and each is asked once before any comes
 * back: a pool smaller than the length is shuffled again and goes round again.
 * Recall Games are used as usual, from the Concept's Mastery; match pairs pair
 * Concepts of the pool only.
 */
export const buildRumble = Effect.fn("buildRumble")(function* (
  course: CourseShape,
  completed: ReadonlySet<string>,
  rows: ReadonlyArray<MasteryRow>,
  tuning: TuningShape,
) {
  const pool = course.lessons
    .filter(({ id }) => completed.has(id))
    .flatMap(({ conceptIds }) => conceptIds);
  const masteryOf = new Map(rows.map((row) => [row.conceptId, row.mastery]));
  const slots: Array<Slot> = [];
  while (pool.length > 0 && slots.length < tuning.rumbleLength) {
    for (const conceptId of yield* Random.shuffle(pool)) {
      if (slots.length === tuning.rumbleLength) break;
      slots.push({
        conceptId,
        introduce: false,
        review: false,
        recall: (masteryOf.get(conceptId) ?? 0) >= tuning.recallUnlockMastery,
      });
    }
  }
  const inPool = new Set(pool);
  return yield* planSlots(
    course,
    tuning,
    course.lessons.flatMap(({ conceptIds }) => conceptIds).filter((id) => masteryOf.has(id)),
    slots,
    // A Rumble goes round its pool as often as its length takes: no cap per Concept.
    exerciseCounter({ ...tuning, exercisesPerConcept: Number.POSITIVE_INFINITY }),
    (id) => inPool.has(id),
  );
});

/** Counts the Exercises each Concept takes part in, so none goes past `exercisesPerConcept`. */
const exerciseCounter = (tuning: TuningShape) => {
  const uses = new Map<string, number>();
  return {
    use: (id: string) => void uses.set(id, (uses.get(id) ?? 0) + 1),
    canUse: (id: string) => (uses.get(id) ?? 0) < tuning.exercisesPerConcept,
  };
};
type ExerciseCounter = ReturnType<typeof exerciseCounter>;

/**
 * Plans one Exercise per slot. Wrong options are drawn from what is already
 * seen first (a country any of whose Facts is introduced), then from the same
 * Lesson. A share of the practice Exercises are match pairs, which pair
 * introduced Concepts only, among those `pairable` allows.
 */
const planSlots = Effect.fn("planSlots")(function* (
  course: CourseShape,
  tuning: TuningShape,
  /** The Concepts introduced before the Session. */
  seen: ReadonlyArray<string>,
  slots: ReadonlyArray<Slot>,
  { use, canUse }: ExerciseCounter,
  pairable: (conceptId: string) => boolean,
) {
  const inCourse = course.lessons.flatMap((lesson) => lesson.conceptIds);
  const lessonOf = new Map(
    course.lessons.flatMap((lesson) => lesson.conceptIds.map((id) => [id, lesson.id] as const)),
  );
  const introduced = new Set(seen);
  const planned: Array<PlannedExercise> = [];
  for (const [index, slot] of slots.entries()) {
    introduced.add(slot.conceptId);
    // What a Concept is about counts as seen once any Concept about it is introduced, e.g. a country through its flag.
    const seenAbout = new Set(Array.from(introduced, course.about));
    const isAboutSeen = (id: string) => seenAbout.has(course.about(id));
    // Wrong options come first from what is already seen, then from the same Lesson, then from anywhere.
    const tiers = [
      inCourse.filter(isAboutSeen),
      inCourse.filter(
        (id) => !isAboutSeen(id) && lessonOf.get(id) === lessonOf.get(slot.conceptId),
      ),
      inCourse.filter(
        (id) => !isAboutSeen(id) && lessonOf.get(id) !== lessonOf.get(slot.conceptId),
      ),
    ];
    const candidates: Array<string> = [];
    for (const tier of tiers) candidates.push(...(yield* Random.shuffle(tier)));
    const exerciseId = `${index + 1}`;
    const matchPairs =
      slot.introduce || slot.review || tuning.matchPairsShare <= 0
        ? undefined
        : planMatchPairs(
            course,
            tuning,
            candidates,
            // Only introduced Concepts with Exercises to spare may be paired in.
            (id) => introduced.has(id) && canUse(id) && pairable(id),
            slot,
            exerciseId,
          );
    const playMatchPairs =
      matchPairs !== undefined && (yield* Random.next) < tuning.matchPairsShare;
    if (playMatchPairs) {
      const exercise = yield* matchPairs;
      for (const { conceptId } of exercise.matchPairs)
        if (conceptId !== slot.conceptId) use(conceptId);
      planned.push(exercise);
    } else {
      planned.push(yield* planExercise(course, tuning, candidates, slot, exerciseId));
    }
  }
  return planned;
});

const planExercise = Effect.fn("planExercise")(function* (
  course: CourseShape,
  tuning: TuningShape,
  /** Concepts whose answers may be wrong options, most wanted first. */
  candidates: ReadonlyArray<string>,
  slot: Slot,
  exerciseId: string,
) {
  const template = yield* pick(
    course
      .exerciseTemplates(slot.conceptId)
      // Match pairs asks about several Concepts at once: it is chosen apart, in `buildSession`.
      .filter((candidate) => candidate.game !== "MatchPairs")
      .filter((candidate) => slot.recall || !recallGames.has(candidate.game)),
  );
  const exercise = {
    id: exerciseId,
    review: slot.review,
    introductions: slot.introduce ? [course.introduction(slot.conceptId)] : [],
  };
  switch (template.game) {
    case "MultipleChoice":
      return yield* planMultipleChoice(course, tuning, candidates, slot, template, exercise);
    case "TypeAnswer":
      return planTypeAnswer(slot, template, exercise);
    case "PickOnMap":
      return planPickOnMap(slot, template, exercise);
    case "PlaceOnTimeline":
      return planPlaceOnTimeline(course, tuning, candidates, slot, template, exercise);
    case "PlaceInPeriodicTable":
      return planPlaceInPeriodicTable(slot, template, exercise);
    case "PlaceOnDiagram":
      return planPlaceOnDiagram(slot, template, exercise);
  }
});

/** The templates of one Game. */
type Template<G extends ExerciseTemplate["game"]> = Extract<ExerciseTemplate, { readonly game: G }>;

/** What every Exercise carries, whatever its Game. */
type ExerciseBase = Omit<Exercise, "game">;

const planMultipleChoice = Effect.fn("planMultipleChoice")(function* (
  course: CourseShape,
  { optionCount }: TuningShape,
  candidates: ReadonlyArray<string>,
  { conceptId }: Slot,
  template: Template<"MultipleChoice">,
  exercise: ExerciseBase,
) {
  const wrongAnswers: Array<Face> = [];
  for (const otherId of candidates) {
    if (wrongAnswers.length === optionCount - 1) break;
    if (otherId === conceptId) continue;
    const other = course
      .exerciseTemplates(otherId)
      .find((candidate) => candidate.key === template.key);
    if (other === undefined) continue;
    // A wrong option must be wrong, and offered once.
    if ([template.answer, ...wrongAnswers].some((face) => sameFace(face, other.answer))) continue;
    wrongAnswers.push(other.answer);
  }
  const faces = yield* Random.shuffle([template.answer, ...wrongAnswers]);
  const options = faces.map((face, index) => ({ id: `${index + 1}`, face }));
  const correct = options.find((option) => option.face === template.answer)!;

  return {
    exercise: {
      ...exercise,
      game: {
        _tag: "MultipleChoice",
        instruction: template.instruction,
        prompt: template.prompt,
        options,
      },
    },
    conceptId,
    correctAnswer: template.answer,
    solution: { _tag: "MultipleChoice", optionId: correct.id },
  } satisfies PlannedExercise;
});

const planTypeAnswer = (
  { conceptId }: Slot,
  template: Template<"TypeAnswer">,
  exercise: ExerciseBase,
): PlannedExercise => ({
  exercise: {
    ...exercise,
    game: { _tag: "TypeAnswer", instruction: template.instruction, prompt: template.prompt },
  },
  conceptId,
  correctAnswer: template.answer,
  solution: { _tag: "TypeAnswer", text: template.accepted[0] },
  accepted: template.accepted,
  ...(template.exact === true ? { exact: true } : {}),
});

const planPickOnMap = (
  { conceptId }: Slot,
  template: Template<"PickOnMap">,
  exercise: ExerciseBase,
): PlannedExercise => ({
  exercise: {
    ...exercise,
    game: {
      _tag: "PickOnMap",
      instruction: template.instruction,
      prompt: template.prompt,
      map: template.answer.map,
    },
  },
  conceptId,
  correctAnswer: template.answer,
  solution: { _tag: "PickOnMap", place: template.answer.place },
});

const overlapping = (a: Years, b: Years) => a.from <= b.to && b.from <= a.to;

/**
 * Plans a place on a timeline Exercise: other Concepts asked the same way,
 * taken in candidate order, make up the timeline, as long as no two of them,
 * the slot's Concept included, could have happened in the same year.
 */
const planPlaceOnTimeline = (
  course: CourseShape,
  { timelineLength }: TuningShape,
  candidates: ReadonlyArray<string>,
  { conceptId }: Slot,
  template: Template<"PlaceOnTimeline">,
  exercise: ExerciseBase,
): PlannedExercise => {
  const timeline: Array<Template<"PlaceOnTimeline">> = [];
  for (const otherId of candidates) {
    if (timeline.length === timelineLength) break;
    if (otherId === conceptId) continue;
    const other = course
      .exerciseTemplates(otherId)
      .find(
        (candidate): candidate is Template<"PlaceOnTimeline"> =>
          candidate.game === "PlaceOnTimeline" && candidate.key === template.key,
      );
    if (other === undefined) continue;
    if ([template, ...timeline].some((shown) => overlapping(shown.years, other.years))) continue;
    timeline.push(other);
  }
  timeline.sort((a, b) => a.years.from - b.years.from);
  return {
    exercise: {
      ...exercise,
      game: {
        _tag: "PlaceOnTimeline",
        instruction: template.instruction,
        prompt: template.prompt,
        timeline: timeline.map((other) => ({ face: other.prompt, date: other.answer })),
      },
    },
    conceptId,
    correctAnswer: template.answer,
    solution: {
      _tag: "PlaceOnTimeline",
      position: timeline.filter((other) => other.years.to < template.years.from).length,
    },
  };
};

const planPlaceInPeriodicTable = (
  { conceptId }: Slot,
  template: Template<"PlaceInPeriodicTable">,
  exercise: ExerciseBase,
): PlannedExercise => ({
  exercise: {
    ...exercise,
    game: {
      _tag: "PlaceInPeriodicTable",
      instruction: template.instruction,
      prompt: template.prompt,
    },
  },
  conceptId,
  correctAnswer: template.answer,
  solution: { _tag: "PlaceInPeriodicTable", number: template.answer.number },
});

const planPlaceOnDiagram = (
  { conceptId }: Slot,
  template: Template<"PlaceOnDiagram">,
  exercise: ExerciseBase,
): PlannedExercise => ({
  exercise: {
    ...exercise,
    game: {
      _tag: "PlaceOnDiagram",
      instruction: template.instruction,
      prompt: template.prompt,
      diagram: template.answer.diagram,
    },
  },
  conceptId,
  correctAnswer: template.answer,
  solution: { _tag: "PlaceOnDiagram", part: template.answer.part },
});

/**
 * Plans a match pairs Exercise on the slot's Concept and other introduced
 * Concepts asked the same way, as many as `matchPairsSize` allows, or returns
 * undefined when there are too few.
 * Each paired Concept also gets a multiple choice Exercise to come back as.
 */
const planMatchPairs = (
  course: CourseShape,
  tuning: TuningShape,
  /** Concepts whose answers may be wrong options, most wanted first. */
  candidates: ReadonlyArray<string>,
  /** Whether a Concept other than the slot's may be paired in. */
  pairable: (conceptId: string) => boolean,
  slot: Slot,
  exerciseId: string,
) => {
  const template = course
    .exerciseTemplates(slot.conceptId)
    .find((candidate) => candidate.game === "MatchPairs");
  if (template === undefined) return undefined;
  const chosen: Array<{ readonly conceptId: string; readonly template: ExerciseTemplate }> = [
    { conceptId: slot.conceptId, template },
  ];
  for (const otherId of candidates) {
    if (chosen.length === tuning.matchPairsSize.max) break;
    if (otherId === slot.conceptId || !pairable(otherId)) continue;
    const other = course
      .exerciseTemplates(otherId)
      .find((candidate) => candidate.key === template.key);
    if (other === undefined) continue;
    const clash = chosen.some(
      (pair) =>
        sameFace(pair.template.prompt, other.prompt) ||
        sameFace(pair.template.answer, other.answer),
    );
    if (!clash) chosen.push({ conceptId: otherId, template: other });
  }
  if (chosen.length < tuning.matchPairsSize.min) return undefined;

  return Effect.gen(function* () {
    const count = yield* Random.nextIntBetween(tuning.matchPairsSize.min, chosen.length);
    const pairs = chosen.slice(0, count);
    const leftOrder = yield* Random.shuffle(pairs);
    const rightOrder = yield* Random.shuffle(pairs);
    const left = leftOrder.map((pair, index) => ({
      id: `l${index + 1}`,
      face: pair.template.prompt,
    }));
    const right = rightOrder.map((pair, index) => ({
      id: `r${index + 1}`,
      face: pair.template.answer,
    }));
    const matched: Array<MatchedConcept> = [];
    for (const pair of pairs) {
      matched.push({
        conceptId: pair.conceptId,
        left: left[leftOrder.indexOf(pair)]!.id,
        right: right[rightOrder.indexOf(pair)]!.id,
        retry: yield* planExercise(
          course,
          tuning,
          candidates,
          // Comes back as a Recognition Game, like the match pairs it was missed in.
          { conceptId: pair.conceptId, introduce: false, review: false, recall: false },
          exerciseId,
        ),
      });
    }
    return {
      exercise: {
        id: exerciseId,
        review: false,
        introductions: [],
        game: {
          _tag: "MatchPairs",
          instruction: template.instruction,
          left,
          right,
          pairs: matched.map(({ left, right }) => ({ left, right })),
        },
      },
      conceptId: slot.conceptId,
      correctAnswer: template.answer,
      solution: {
        _tag: "MatchPairs",
        attempts: matched.map(({ left, right }) => ({ first: left, second: right })),
      },
      matchPairs: matched,
    } satisfies PlannedExercise;
  });
};
