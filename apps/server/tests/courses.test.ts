import type { CountriesOfTheWorld } from "@vca2/course";
import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import type { Course } from "../src/Course.ts";
import { countriesOfTheWorldCourse } from "../src/countriesOfTheWorld.ts";
import { fixtureCatalogueCourse, fixtureCourseId, runScenario } from "./harness.ts";

/** A second, tiny Course, with Concepts no other Course has. */
const islands: CountriesOfTheWorld = {
  lessons: [
    {
      id: "islands",
      title: "Îles",
      countries: [
        {
          code: "IS",
          name: "Islande",
          alternativeNames: [],
          capitals: [{ name: "Reykjavik", alternativeNames: [] }],
          descriptions: {
            flag: "Une croix nordique rouge bordée de blanc sur fond bleu.",
            capital: "La capitale la plus au nord du monde.",
            location: "Une île volcanique de l’Atlantique Nord, sous le cercle polaire.",
          },
        },
        {
          code: "MT",
          name: "Malte",
          alternativeNames: [],
          capitals: [{ name: "La Valette", alternativeNames: [] }],
          descriptions: {
            flag: "Blanc et rouge, avec la croix de George dans un coin.",
            capital: "Une ville fortifiée bâtie par les chevaliers de Saint-Jean.",
            location: "Un archipel au milieu de la Méditerranée, au sud de la Sicile.",
          },
        },
      ],
    },
  ],
};

const catalogue: ReadonlyArray<Course> = [
  fixtureCatalogueCourse,
  {
    id: "islands",
    title: "Îles",
    look: {
      icon: "planet",
      tags: [
        { title: "Espace", color: "sky" },
        { title: "Sciences", color: "violet" },
      ],
    },
    ...countriesOfTheWorldCourse(islands),
  },
];

test("the Course list gives each Course's ID, title, Tags, icon and its main Tag's colour, in catalogue order", async () => {
  const courses = await runScenario((client) => client.courses.list(), { courses: catalogue });

  expect(courses).toEqual([
    {
      courseId: fixtureCourseId,
      title: "Pays du monde",
      tags: [{ title: "Géographie", color: "sky" }],
      color: "sky",
      icon: "globe",
    },
    {
      courseId: "islands",
      title: "Îles",
      tags: [
        { title: "Espace", color: "sky" },
        { title: "Sciences", color: "violet" },
      ],
      color: "sky",
      icon: "planet",
    },
  ]);
});

test("starting a Session in an unknown Course is a CourseNotFound error", async () => {
  const error = await runScenario((client) =>
    Effect.flip(
      client.sessions.start({ payload: { learnerId: "learner", courseId: "astronomy" } }),
    ),
  );

  expect(error).toMatchObject({ _tag: "CourseNotFound", courseId: "astronomy" });
});

test("reading progress in an unknown Course is a CourseNotFound error", async () => {
  const error = await runScenario((client) =>
    Effect.flip(
      client.progress.course({
        params: { learnerId: "learner", courseId: "astronomy" },
        query: {},
      }),
    ),
  );

  expect(error).toMatchObject({ _tag: "CourseNotFound", courseId: "astronomy" });
});

test("a Session in the chosen Course asks only about that Course, and its progress counts only that Course", async () => {
  const { introduced, feedback, islandsProgress, fixtureProgress } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const started = yield* client.sessions.start({
          payload: { learnerId: "learner", courseId: "islands", lessonId: "islands" },
        });
        const { game } = started.exercise;
        if (game._tag !== "MultipleChoice") throw new Error("Expected multiple choice");
        const { feedback } = yield* client.sessions.answer({
          params: { sessionId: started.sessionId },
          payload: {
            exerciseId: started.exercise.id,
            answer: { _tag: "MultipleChoice", optionId: game.options[0]!.id },
          },
        });
        const progressIn = (courseId: string) =>
          client.progress.course({ params: { learnerId: "learner", courseId }, query: {} });
        return {
          introduced: started.exercise.introductions.map(({ conceptId }) => conceptId),
          feedback,
          islandsProgress: yield* progressIn("islands"),
          fixtureProgress: yield* progressIn(fixtureCourseId),
        };
      }),
    { courses: catalogue },
  );

  expect(introduced).toEqual(["IS/flag"]);
  expect(feedback.masteryChanges.map(({ name }) => name)).toEqual(["Islande (drapeau)"]);
  expect(islandsProgress.lessons.map(({ lessonId }) => lessonId)).toEqual(["islands"]);
  expect(islandsProgress.inProgress).toBe(1);
  expect(fixtureProgress.inProgress + fixtureProgress.mastered).toBe(0);
});
