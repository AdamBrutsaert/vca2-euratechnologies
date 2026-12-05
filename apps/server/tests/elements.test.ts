import type { Answer, AnsweredExercise, Exercise } from "@vca2/contracts";
import { type Element, elements, familyNames } from "@vca2/course/elements";
import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import type { Course } from "../src/Course.ts";
import { elementsCourse, elementsInCatalogue } from "../src/elements.ts";
import { type Client, fixtureCatalogueCourse, runScenario, textOf } from "./harness.ts";

const realElements = elements.lessons.flatMap((lesson) => lesson.elements);
const element = (symbol: string): Element => realElements.find((e) => e.symbol === symbol)!;

/** A small Science Course: two Lessons of real elements, tungsten with an alternative name. */
const fixtureElements: ReadonlyArray<{ id: string; title: string; symbols: Array<string> }> = [
  { id: "light", title: "Légers", symbols: ["H", "He", "Li", "C"] },
  { id: "heavy", title: "Lourds", symbols: ["Fe", "W", "Au"] },
];
const science: Course = {
  id: "science",
  title: "Science",
  look: { icon: "flask", tags: [{ title: "Sciences", color: "violet" }] },
  ...elementsCourse({
    lessons: fixtureElements.map(({ id, title, symbols }) => ({
      id,
      title,
      elements: symbols.map(element),
    })),
  }),
};
const inFixture = fixtureElements.flatMap(({ symbols }) => symbols.map(element));

const withoutAccents = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "");

/** The fixture element a prompt names, by its symbol or its name. */
const elementOf = (text: string) => {
  const found = inFixture.find(({ symbol, name }) => symbol === text || name === text);
  if (found === undefined) throw new Error(`No element shows as ${text}`);
  return found;
};

/**
 * Answers right as a Learner who knows the fixture would: symbols typed in
 * lower case, names without accents or by their alternative name.
 */
const answerRight = (exercise: Exercise): Answer => {
  const { game } = exercise;
  if (game._tag === "TypeAnswer") {
    const prompt = textOf(game.prompt);
    const asked = elementOf(prompt);
    const text =
      prompt === asked.symbol
        ? (asked.alternativeNames[0] ?? withoutAccents(asked.name))
        : asked.symbol.toLowerCase();
    return { _tag: "TypeAnswer", text };
  }
  if (game._tag === "PlaceInPeriodicTable") {
    return { _tag: "PlaceInPeriodicTable", number: elementOf(textOf(game.prompt)).number };
  }
  if (game._tag !== "MultipleChoice") throw new Error(`Unexpected ${game._tag}`);
  const prompt = textOf(game.prompt);
  const asked = elementOf(prompt);
  const right = [asked.symbol, asked.name, familyNames[asked.family]].filter((t) => t !== prompt);
  const options = game.options.filter((option) => right.includes(textOf(option.face)));
  if (options.length !== 1) throw new Error(`${options.length} right options for ${prompt}`);
  return { _tag: "MultipleChoice", optionId: options[0]!.id };
};

/**
 * Plays one Session of the Science fixture to its end, in a Lesson ("light"
 * by default), answering everything right unless `answer` says otherwise.
 */
const playScience = (
  client: Client,
  learnerId: string,
  answer: (exercise: Exercise) => Answer = answerRight,
  lessonId = "light",
) =>
  Effect.gen(function* () {
    const started = yield* client.sessions.start({
      payload: { learnerId, courseId: science.id, lessonId },
    });
    const turns: Array<{ exercise: Exercise; answered: AnsweredExercise }> = [];
    let exercise = started.exercise;
    while (turns.length < 100) {
      const answered = yield* client.sessions.answer({
        params: { sessionId: started.sessionId },
        payload: { exerciseId: exercise.id, answer: answer(exercise) },
      });
      turns.push({ exercise, answered });
      if (answered.next._tag === "Finished") return { turns, summary: answered.next.summary };
      exercise = answered.next.exercise;
    }
    throw new Error("The Session never finished");
  });

test("the Science Course is listed, its Lessons the rows of the periodic table", async () => {
  const { courses, progress } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        return {
          courses: yield* client.courses.list(),
          progress: yield* client.progress.course({
            params: { learnerId: "learner", courseId: elementsInCatalogue.id },
            query: {},
          }),
        };
      }),
    { courses: [fixtureCatalogueCourse, elementsInCatalogue] },
  );

  expect(courses).toContainEqual({
    courseId: "elements",
    title: "Éléments chimiques",
    tags: [
      { title: "Sciences", color: "violet" },
      { title: "Chimie", color: "magenta" },
    ],
    color: "violet",
    icon: "flask",
  });
  expect(progress.lessons.map(({ title }) => title)).toEqual([
    "Périodes 1 et 2",
    "Période 3",
    "Période 4",
    "Période 5",
    "Période 6",
    "Lanthanides",
    "Actinides",
    "Période 7",
  ]);
  expect(progress.unseen).toBe(118);
});

test("a Science Session introduces elements in Course order, by symbol, name, family and Description, each shown in its cell of the periodic table", async () => {
  const { turns } = await runScenario((client) => playScience(client, "learner"), {
    courses: [science],
  });

  const introductions = turns.flatMap(({ exercise }) => exercise.introductions);
  expect(introductions).toEqual([
    {
      conceptId: "element/H",
      heading: "Nouveau non-métal",
      fact: { _tag: "Text", text: "H" },
      subject: { _tag: "Text", text: "Hydrogène" },
      context: { _tag: "PeriodicTable", number: 1 },
      description: element("H").description,
    },
    {
      conceptId: "element/He",
      heading: "Nouveau gaz noble",
      fact: { _tag: "Text", text: "He" },
      subject: { _tag: "Text", text: "Hélium" },
      context: { _tag: "PeriodicTable", number: 2 },
      description: element("He").description,
    },
    {
      conceptId: "element/Li",
      heading: "Nouveau métal alcalin",
      fact: { _tag: "Text", text: "Li" },
      subject: { _tag: "Text", text: "Lithium" },
      context: { _tag: "PeriodicTable", number: 3 },
      description: element("Li").description,
    },
  ]);
  const names = turns.flatMap(({ answered }) =>
    answered.feedback.masteryChanges.map(({ name }) => name),
  );
  expect(new Set(names)).toEqual(new Set(["Hydrogène (H)", "Hélium (He)", "Lithium (Li)"]));
});

test("symbols typed in any case and names typed without accents or by another name are right, and the Session counts toward the Daily goal", async () => {
  const seeded = inFixture.map(({ symbol }) => ({ conceptId: `element/${symbol}`, mastery: 3 }));
  const { turns, summary } = await runScenario((client) => playScience(client, "learner"), {
    courses: [science],
    mastery: { learner: seeded },
  });

  const typed = turns.filter(({ exercise }) => exercise.game._tag === "TypeAnswer");
  expect(typed.length).toBeGreaterThan(0);
  for (const { answered } of turns) expect(answered.feedback.verdict).toBe("correct");
  expect(summary.courseProgress.dailyGoal.finishedToday).toBe(1);
});

test("an Exercise asking for a family offers other families as its wrong options", async () => {
  const seeded = inFixture.map(({ symbol }) => ({ conceptId: `element/${symbol}`, mastery: 1 }));
  const { turns } = await runScenario((client) => playScience(client, "learner"), {
    courses: [science],
    mastery: { learner: seeded },
    seed: "families",
  });

  const families = new Set(Object.values(familyNames));
  const asked = turns
    .map(({ exercise }) => exercise.game)
    .filter((game) => game._tag === "MultipleChoice")
    .filter((game) => families.has(textOf(game.options[0]!.face)));
  expect(asked.length).toBeGreaterThan(0);
  for (const game of asked) {
    const options = game.options.map(({ face }) => textOf(face));
    expect(new Set(options).size).toBe(options.length);
    expect(options.every((option) => families.has(option))).toBe(true);
  }
});

test("at Recall level, an element is placed in the periodic table: its own cell is right, any other is wrong", async () => {
  const seeded = inFixture.map(({ symbol }) => ({ conceptId: `element/${symbol}`, mastery: 3 }));
  let placements = 0;
  const { turns } = await runScenario(
    (client) =>
      playScience(client, "learner", (exercise) => {
        const right = answerRight(exercise);
        if (right._tag !== "PlaceInPeriodicTable") return right;
        // Every other placement taps the next cell along.
        placements++;
        return placements % 2 === 1 ? { ...right, number: right.number + 1 } : right;
      }),
    { courses: [science], mastery: { learner: seeded } },
  );

  const placed = turns.filter(({ exercise }) => exercise.game._tag === "PlaceInPeriodicTable");
  expect(placed.length).toBeGreaterThanOrEqual(2);
  for (const [index, { exercise, answered }] of placed.entries()) {
    if (exercise.game._tag !== "PlaceInPeriodicTable") continue;
    const { number } = elementOf(textOf(exercise.game.prompt));
    expect(exercise.game.instruction).toBe("Où se trouve cet élément dans le tableau périodique ?");
    expect(answered.feedback).toMatchObject({
      verdict: index % 2 === 0 ? "wrong" : "correct",
      correctAnswer: { _tag: "PeriodicTable", number },
      solution: { _tag: "PlaceInPeriodicTable", number },
    });
  }
});
