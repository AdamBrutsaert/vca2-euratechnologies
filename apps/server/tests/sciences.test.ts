import type { Answer, AnsweredExercise, Exercise } from "@vca2/contracts";
import { humanBody, bodySystemNames } from "@vca2/course/humanBody";
import { animalGroupNames, dietNames, livingWorld } from "@vca2/course/livingWorld";
import { earthCategoryNames, planetEarth } from "@vca2/course/planetEarth";
import { discoveryYearLabel, scientists } from "@vca2/course/scientists";
import { bodyKindNames, solarSystem } from "@vca2/course/solarSystem";
import { Effect } from "effect";
import { describe, expect, test } from "vite-plus/test";
import type { Course } from "../src/Course.ts";
import { humanBodyInCatalogue } from "../src/humanBody.ts";
import { livingWorldInCatalogue } from "../src/livingWorld.ts";
import { planetEarthInCatalogue } from "../src/planetEarth.ts";
import { scientistsInCatalogue } from "../src/scientists.ts";
import { solarSystemInCatalogue } from "../src/solarSystem.ts";
import { type Client, runScenario, textOf } from "./harness.ts";

/** What a Learner who knows a Concept knows about it, read from the Course content. */
interface Known {
  readonly conceptId: string;
  /** Every text shown about it: its name, its clue, its category… */
  readonly texts: ReadonlyArray<string>;
  /** What to type when asked for it. */
  readonly typed: string;
  readonly description: string;
  readonly place?: { readonly diagram: string; readonly part: string };
  readonly year?: number;
}

interface Case {
  readonly course: Course;
  readonly lessons: ReadonlyArray<{ readonly id: string; readonly known: ReadonlyArray<Known> }>;
}

const cases: ReadonlyArray<Case> = [
  {
    course: solarSystemInCatalogue,
    lessons: solarSystem.lessons.map((lesson) => ({
      id: lesson.id,
      known: lesson.bodies.map((body) => ({
        conceptId: `space/${body.id}`,
        texts: [body.name, body.clue, bodyKindNames[body.kind]],
        typed: body.name,
        description: body.description,
        ...(body.part === undefined ? {} : { place: { diagram: "solar-system", part: body.part } }),
      })),
    })),
  },
  {
    course: humanBodyInCatalogue,
    lessons: humanBody.lessons.map((lesson) => ({
      id: lesson.id,
      known: lesson.parts.map((part) => ({
        conceptId: `body/${part.id}`,
        texts: [part.name, part.role, bodySystemNames[part.system]],
        typed: part.name,
        description: part.description,
        ...(part.place === undefined ? {} : { place: part.place }),
      })),
    })),
  },
  {
    course: planetEarthInCatalogue,
    lessons: planetEarth.lessons.map((lesson) => ({
      id: lesson.id,
      known: lesson.terms.map((term) => ({
        conceptId: `earth/${term.id}`,
        texts: [term.name, term.definition, earthCategoryNames[term.category]],
        typed: term.name,
        description: term.description,
        ...(term.place === undefined ? {} : { place: term.place }),
      })),
    })),
  },
  {
    course: livingWorldInCatalogue,
    lessons: livingWorld.lessons.map((lesson) => ({
      id: lesson.id,
      known: lesson.animals.map((animal) => ({
        conceptId: `animal/${animal.id}`,
        texts: [animal.name, animal.clue, animalGroupNames[animal.group], dietNames[animal.diet]],
        typed: animal.name,
        description: animal.description,
        place: { diagram: "tree-of-life", part: animal.group },
      })),
    })),
  },
  {
    course: scientistsInCatalogue,
    lessons: scientists.lessons.map((lesson) => ({
      id: lesson.id,
      known: lesson.discoveries.map((discovery) => ({
        conceptId: `discovery/${discovery.id}`,
        texts: [discovery.name, discovery.scientist, discoveryYearLabel(discovery)],
        typed: discovery.scientist,
        description: discovery.description,
        year: discovery.year,
      })),
    })),
  },
];

/**
 * Answers right as a Learner who knows the whole Course: the Concept is the
 * one the prompt shows, and the right answer is whatever else is known about it.
 */
const answerer = ({ lessons }: Case) => {
  const known = lessons.flatMap((lesson) => lesson.known);
  const about = (text: string) => {
    const found = known.find((concept) => concept.texts[0] === text || concept.texts[1] === text);
    if (found === undefined) throw new Error(`No Concept is asked as ${text}`);
    return found;
  };
  return (exercise: Exercise): Answer => {
    const { game } = exercise;
    switch (game._tag) {
      case "MultipleChoice": {
        const asked = about(textOf(game.prompt));
        const right = game.options.filter(({ face }) => asked.texts.includes(textOf(face)));
        if (right.length !== 1)
          throw new Error(`${right.length} right options for ${asked.conceptId}`);
        return { _tag: "MultipleChoice", optionId: right[0]!.id };
      }
      case "MatchPairs":
        return {
          _tag: "MatchPairs",
          attempts: game.left.map((item) => {
            const asked = about(textOf(item.face));
            const right = game.right.find(({ face }) => asked.texts.includes(textOf(face)))!;
            return { first: item.id, second: right.id };
          }),
        };
      case "TypeAnswer":
        return { _tag: "TypeAnswer", text: about(textOf(game.prompt)).typed };
      case "PlaceOnDiagram":
        return { _tag: "PlaceOnDiagram", part: about(textOf(game.prompt)).place!.part };
      case "PlaceOnTimeline": {
        const year = about(textOf(game.prompt)).year!;
        const before = game.timeline.filter((event) => about(textOf(event.face)).year! < year);
        return { _tag: "PlaceOnTimeline", position: before.length };
      }
      case "PickOnMap":
      case "PlaceInPeriodicTable":
        throw new Error(`Unexpected ${game._tag}`);
    }
  };
};

/** Plays a Session in a Lesson to its end, answering with `answer`. */
const play = (
  client: Client,
  courseId: string,
  lessonId: string,
  answer: (exercise: Exercise) => Answer,
) =>
  Effect.gen(function* () {
    const started = yield* client.sessions.start({
      payload: { learnerId: "learner", courseId, lessonId },
    });
    const turns: Array<{ exercise: Exercise; answered: AnsweredExercise }> = [];
    let exercise = started.exercise;
    while (turns.length < 100) {
      const answered = yield* client.sessions.answer({
        params: { sessionId: started.sessionId },
        payload: { exerciseId: exercise.id, answer: answer(exercise) },
      });
      turns.push({ exercise, answered });
      if (answered.next._tag === "Finished") return turns;
      exercise = answered.next.exercise;
    }
    throw new Error("The Session never finished");
  });

const courses = cases.map(({ course }) => course);

test("the Système solaire, Corps humain, La Terre, Le vivant and Savants et découvertes Courses are tagged Sciences first, each with its own icon", async () => {
  const listed = await runScenario((client) => client.courses.list(), { courses });

  expect(
    listed.map(({ title, tags, color, icon }) => ({
      title,
      tags: tags.map((tag) => tag.title),
      color,
      icon,
    })),
  ).toEqual([
    { title: "Système solaire", tags: ["Sciences", "Espace"], color: "violet", icon: "planet" },
    { title: "Corps humain", tags: ["Sciences", "Biologie"], color: "violet", icon: "heart" },
    { title: "La Terre", tags: ["Sciences", "Géographie"], color: "violet", icon: "mountain" },
    { title: "Le vivant", tags: ["Sciences", "Biologie"], color: "violet", icon: "leaf" },
    {
      title: "Savants et découvertes",
      tags: ["Sciences", "Histoire", "Dates"],
      color: "violet",
      icon: "bulb",
    },
  ]);
});

describe.each(cases.map((testCase) => [testCase.course.title, testCase] as const))(
  "the %s Course",
  (_, testCase) => {
    const { course, lessons } = testCase;
    const first = lessons[0]!;

    test("introduces the first Lesson's Concepts in Course order, each with its Description and its place on the diagram", async () => {
      const turns = await runScenario(
        (client) => play(client, course.id, first.id, answerer(testCase)),
        { courses: [course] },
      );

      for (const { answered } of turns) expect(answered.feedback.verdict).toBe("correct");
      const introductions = turns.flatMap(({ exercise }) => exercise.introductions);
      expect(introductions.length).toBeGreaterThan(0);
      introductions.forEach((introduction, index) => {
        const known = first.known[index]!;
        expect(introduction.conceptId).toBe(known.conceptId);
        expect(introduction.description).toBe(known.description);
        if (known.place !== undefined) {
          expect(introduction.context).toEqual({ _tag: "Diagram", ...known.place });
        }
      });
    });

    test("at Recall level, plays every Game it asks in, answered right", async () => {
      const seeded = first.known.map(({ conceptId }) => ({ conceptId, mastery: 3 }));
      const turns = await runScenario(
        (client) => play(client, course.id, first.id, answerer(testCase)),
        { courses: [course], mastery: { learner: seeded } },
      );

      for (const { answered } of turns) expect(answered.feedback.verdict).toBe("correct");
      const placed = first.known.some((known) => known.place !== undefined);
      const games = new Set(turns.map(({ exercise }) => exercise.game._tag));
      expect(games.has("PlaceOnDiagram")).toBe(placed);
    });
  },
);

test("a part tapped on the diagram other than the Concept's own is wrong, and the feedback shows the right part", async () => {
  const testCase = cases.find(({ course }) => course.id === humanBodyInCatalogue.id)!;
  const [digestion] = testCase.lessons;
  const right = answerer(testCase);
  const seeded = digestion!.known.map(({ conceptId }) => ({ conceptId, mastery: 3 }));
  let placements = 0;
  const turns = await runScenario(
    (client) =>
      play(client, humanBodyInCatalogue.id, digestion!.id, (exercise) => {
        const answer = right(exercise);
        if (answer._tag !== "PlaceOnDiagram") return answer;
        // Every other placement taps the heart, which no Concept of the Lesson is.
        placements++;
        return placements % 2 === 1 ? { ...answer, part: "heart" } : answer;
      }),
    { courses: [humanBodyInCatalogue], mastery: { learner: seeded } },
  );

  const placed = turns.filter(({ exercise }) => exercise.game._tag === "PlaceOnDiagram");
  expect(placed.length).toBeGreaterThanOrEqual(2);
  for (const [index, { exercise, answered }] of placed.entries()) {
    const { game } = exercise;
    if (game._tag !== "PlaceOnDiagram") continue;
    const organ = digestion!.known.find((known) => known.texts[0] === textOf(game.prompt))!;
    expect(game).toMatchObject({
      instruction: "Où se trouve cet organe ?",
      diagram: "organs",
    });
    expect(answered.feedback).toMatchObject({
      verdict: index % 2 === 0 ? "wrong" : "correct",
      correctAnswer: { _tag: "Diagram", diagram: "organs", part: organ.place!.part },
      solution: { _tag: "PlaceOnDiagram", part: organ.place!.part },
    });
  }
});
