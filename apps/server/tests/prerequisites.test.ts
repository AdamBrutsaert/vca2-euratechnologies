import type { LessonProgress } from "@vca2/contracts";
import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import { countriesOfTheWorldInCatalogue } from "../src/Course.ts";
import { elementsInCatalogue } from "../src/elements.ts";
import { historyInCatalogue } from "../src/history.ts";
import {
  fixtureCatalogueCourse,
  answerExercise,
  conceptOf,
  daysAgo,
  descriptionOf,
  fixtureCourseId,
  flagOf,
  playSession,
  runScenario,
  signInAs,
} from "./harness.ts";

const startIn = (client: Parameters<Parameters<typeof runScenario>[0]>[0], lessonId: string) =>
  client.sessions.start({
    payload: { learnerId: "learner", courseId: fixtureCourseId, lessonId },
  });

test("starting a Session in a Locked Lesson fails with LessonLocked, and succeeds once its Prerequisites are Completed", async () => {
  const locked = await runScenario((client) => Effect.flip(startIn(client, "south")));
  expect(locked).toMatchObject({
    _tag: "LessonLocked",
    courseId: fixtureCourseId,
    lessonId: "south",
  });

  const started = await runScenario((client) => startIn(client, "south"), {
    completed: { learner: ["west"] },
  });
  expect(started.sessionId).toBeTypeOf("string");
});

const progressOf = (client: Parameters<Parameters<typeof runScenario>[0]>[0]) =>
  client.progress.course({
    params: { learnerId: "learner", courseId: fixtureCourseId },
    query: {},
  });

/** Each Lesson's Prerequisites and state, in Course order. */
const lessonStatesOf = (progress: { readonly lessons: ReadonlyArray<LessonProgress> }) =>
  progress.lessons.map(({ lessonId, prerequisites, locked, completed }) => ({
    lessonId,
    prerequisites,
    locked,
    completed,
  }));

test("a Lesson with two Prerequisites stays Locked while only one is Completed", async () => {
  const { progress, error } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        return {
          progress: yield* progressOf(client),
          error: yield* Effect.flip(startIn(client, "americas")),
        };
      }),
    { completed: { learner: ["west"] } },
  );

  expect(lessonStatesOf(progress)).toEqual([
    { lessonId: "west", prerequisites: [], locked: false, completed: true },
    { lessonId: "south", prerequisites: ["west"], locked: false, completed: false },
    { lessonId: "americas", prerequisites: ["west", "south"], locked: true, completed: false },
  ]);
  expect(error).toMatchObject({ _tag: "LessonLocked", lessonId: "americas" });
});

/** Every Concept of a fixture Lesson. */
const conceptsOf = (lessonId: string) =>
  fixtureCatalogueCourse.lessons.find(({ id }) => id === lessonId)!.conceptIds;

test("the answer that Masters a Lesson's last Concept Completes it, and its dependants open during that Session, as the summary says", async () => {
  const { turns, started } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const turns = yield* playSession(client, "learner", undefined, { lessonId: "west" });
        return { turns, started: yield* startIn(client, "south") };
      }),
    {
      // Every Concept of West is Mastered but France's flag, one right answer away.
      mastery: {
        learner: conceptsOf("west").map((conceptId) => ({
          conceptId,
          mastery: conceptId === "FR/flag" ? 4 : 5,
        })),
      },
    },
  );

  const last = turns[turns.length - 1]!.answered.next;
  if (last._tag !== "Finished") throw new Error("The Session did not finish");
  expect(last.summary.lessonsCompleted).toEqual([{ lessonId: "west", title: "Ouest" }]);
  // Americas also needs South: it stays Locked.
  expect(last.summary.lessonsOpened).toEqual([{ lessonId: "south", title: "Sud" }]);
  expect(lessonStatesOf(last.summary.courseProgress).slice(0, 2)).toEqual([
    { lessonId: "west", prerequisites: [], locked: false, completed: true },
    { lessonId: "south", prerequisites: ["west"], locked: false, completed: false },
  ]);
  expect(started.sessionId).toBeTypeOf("string");
});

test("a wrong answer on a Concept of a Completed Lesson leaves it Completed and its dependants open", async () => {
  const progress = await runScenario(
    (client) =>
      Effect.gen(function* () {
        // Every Concept of West is Mastered: the Session is made of Reviews.
        const { sessionId, exercise } = yield* startIn(client, "west");
        yield* answerExercise(client, sessionId, exercise, false);
        return yield* progressOf(client);
      }),
    {
      mastery: { learner: conceptsOf("west").map((conceptId) => ({ conceptId, mastery: 5 })) },
      completed: { learner: ["west"] },
    },
  );

  expect(progress.lessons[0]).toMatchObject({ lessonId: "west", inProgress: 1, completed: true });
  expect(progress.lessons[1]).toMatchObject({ lessonId: "south", locked: false });
});

test("the Review from another Lesson is never about a Concept of a Locked Lesson, even a Mastered one", async () => {
  const turns = await runScenario((client) => playSession(client, "learner"), {
    tuning: { sessionLength: 3, reviewsPerSession: { min: 0, max: 0 }, newConceptsPerSession: 1 },
    mastery: {
      learner: [
        // South is open, Americas is Locked: its flag, answered longest ago, would come first.
        { conceptId: "ES/flag", mastery: 5, lastAnsweredAt: daysAgo(5) },
        { conceptId: "US/flag", mastery: 5, lastAnsweredAt: daysAgo(30) },
      ],
    },
    completed: { learner: ["west"] },
  });

  const reviews = turns
    .filter(({ exercise }) => exercise.review)
    .map(({ exercise }) => conceptOf(exercise));
  expect(reviews).toEqual(["ES/flag"]);
});

test("a Weak spots Session never includes a Concept of a Locked Lesson", async () => {
  const turns = await runScenario(
    (client) => playSession(client, "learner", undefined, { kind: "WeakSpots" }),
    {
      // Match pairs on whenever possible, to check it pairs no Locked Concept in.
      tuning: { matchPairsShare: 1 },
      mastery: {
        learner: [
          { conceptId: "FR/flag", mastery: 2 },
          { conceptId: "DE/flag", mastery: 2 },
          // In progress, and the weakest, but in Americas, which is Locked.
          { conceptId: "US/flag", mastery: 0 },
          { conceptId: "BO/flag", mastery: 0 },
        ],
      },
    },
  );

  const asked = new Set(
    turns.flatMap(({ exercise }) =>
      exercise.game._tag === "MatchPairs"
        ? exercise.game.left.map(({ face }) => `${flagOf(face)}/flag`)
        : [conceptOf(exercise)],
    ),
  );
  expect([...asked].sort()).toEqual(["DE/flag", "FR/flag"]);
});

test("a Weak spots Session whose only In progress Concepts are in Locked Lessons fails with NothingInProgress", async () => {
  const error = await runScenario(
    (client) =>
      Effect.flip(
        client.sessions.start({
          payload: { learnerId: "learner", courseId: fixtureCourseId, kind: "WeakSpots" },
        }),
      ),
    {
      mastery: {
        learner: [
          { conceptId: "ES/flag", mastery: 1 },
          { conceptId: "US/flag", mastery: 1 },
        ],
      },
    },
  );

  expect(error).toMatchObject({ _tag: "NothingInProgress" });
});

/** The Account's Lesson states, after signing in on the laptop then on the phone. */
const lessonStatesAfterSigningInOnBoth = (scenario: Parameters<typeof runScenario>[1]) =>
  runScenario(
    (client) =>
      Effect.gen(function* () {
        yield* signInAs("ada");
        const read = (learnerId: string) =>
          client.progress.course({ params: { learnerId, courseId: fixtureCourseId }, query: {} });
        yield* read("laptop"); // The Account takes over the laptop's progress.
        const merged = yield* read("phone");
        const again = yield* read("phone");
        return { merged: lessonStatesOf(merged), again: lessonStatesOf(again) };
      }),
    scenario,
  );

test("signing in on a second device keeps the Lessons Completed on either device", async () => {
  const { merged, again } = await lessonStatesAfterSigningInOnBoth({
    mastery: {
      laptop: [{ conceptId: "FR/flag", mastery: 1 }],
      phone: [{ conceptId: "FR/flag", mastery: 1 }],
    },
    // Seeded as is: Completed records are kept, whatever the Mastery says now.
    completed: { laptop: ["west"], phone: ["south"] },
  });

  expect(merged).toEqual([
    { lessonId: "west", prerequisites: [], locked: false, completed: true },
    { lessonId: "south", prerequisites: ["west"], locked: false, completed: true },
    { lessonId: "americas", prerequisites: ["west", "south"], locked: false, completed: false },
  ]);
  expect(again).toEqual(merged);
});

test("signing in records as Completed a Lesson that only the merged Mastery fully Masters", async () => {
  const [firstHalf, secondHalf] = [conceptsOf("west").slice(0, 4), conceptsOf("west").slice(4)];
  const { merged } = await lessonStatesAfterSigningInOnBoth({
    mastery: {
      laptop: conceptsOf("west").map((conceptId) => ({
        conceptId,
        mastery: firstHalf.includes(conceptId) ? 5 : 1,
      })),
      phone: secondHalf.map((conceptId) => ({ conceptId, mastery: 5 })),
    },
  });

  expect(merged.slice(0, 2)).toEqual([
    { lessonId: "west", prerequisites: [], locked: false, completed: true },
    { lessonId: "south", prerequisites: ["west"], locked: false, completed: false },
  ]);
});

test("a Learner who fully Mastered a Lesson before Prerequisites existed finds it Completed, and keeps their progress on a now Locked Lesson", async () => {
  const progress = await runScenario(progressOf, {
    // Played before Lessons had Prerequisites: no Completed record yet.
    mastery: {
      learner: [
        ...conceptsOf("west").map((conceptId) => ({ conceptId, mastery: 5 })),
        { conceptId: "US/flag", mastery: 2 },
      ],
    },
  });

  expect(lessonStatesOf(progress)).toEqual([
    { lessonId: "west", prerequisites: [], locked: false, completed: true },
    { lessonId: "south", prerequisites: ["west"], locked: false, completed: false },
    { lessonId: "americas", prerequisites: ["west", "south"], locked: true, completed: false },
  ]);
  expect(progress.lessons[2]).toMatchObject({ inProgress: 1 });
});

/** The fixture Course, with West's Prerequisites replaced. */
const withWestNeeding = (prerequisites: ReadonlyArray<string>) => ({
  ...fixtureCatalogueCourse,
  lessons: fixtureCatalogueCourse.lessons.map((lesson) =>
    lesson.id === "west" ? { ...lesson, prerequisites } : lesson,
  ),
});

test("Courses whose Prerequisites form a cycle or name an unknown Lesson are refused when they load", async () => {
  const load = (prerequisites: ReadonlyArray<string>) =>
    runScenario(() => Effect.void, { courses: [withWestNeeding(prerequisites)] });

  // West → Americas → West.
  await expect(load(["americas"])).rejects.toThrow(/cycle/);
  await expect(load(["west"])).rejects.toThrow(/cycle/);
  await expect(load(["atlantis"])).rejects.toThrow(/unknown Lesson atlantis/);
});

test("a new Learner finds only the starting Lessons of the real Courses open, Éléments chimiques is a chain, and each History Course opens on its own", async () => {
  const real = [countriesOfTheWorldInCatalogue, elementsInCatalogue, ...historyInCatalogue];
  const [flags, elements, ...history] = await runScenario(
    (client) =>
      Effect.forEach(real, ({ id }) =>
        client.progress.course({ params: { learnerId: "learner", courseId: id }, query: {} }),
      ),
    { courses: real },
  );

  const openIn = (progress: typeof flags) =>
    progress.lessons.filter(({ locked }) => !locked).map(({ lessonId }) => lessonId);
  expect(openIn(flags)).toHaveLength(5);
  expect(openIn(elements)).toEqual([elements.lessons[0]?.lessonId]);
  expect(elements.lessons.slice(1).map(({ prerequisites }) => prerequisites)).toEqual(
    elements.lessons.slice(0, -1).map(({ lessonId }) => [lessonId]),
  );
  expect(history.map(openIn)).toEqual([
    ["egypt-and-mesopotamia", "ancient-greece"],
    ["franks-and-carolingians", "byzantium-and-islam"],
    ["age-of-discovery", "renaissance-and-reformation"],
    ["revolutions"],
  ]);
});

test("Course progress gives each introduced Concept its name, Fact and Description, and an Unseen one only its status, in a Locked Lesson too", async () => {
  const progress = await runScenario(progressOf, {
    mastery: {
      learner: [
        // South is Locked: West isn't Completed.
        { conceptId: "ES/flag", mastery: 5 },
        { conceptId: "ES/capital", mastery: 1 },
      ],
    },
  });

  const south = progress.lessons.find((lesson) => lesson.lessonId === "south")!;
  expect(south.locked).toBe(true);
  expect(south.concepts.filter(({ conceptId }) => conceptId.startsWith("ES/"))).toEqual([
    {
      conceptId: "ES/flag",
      status: "Mastered",
      name: "Espagne (drapeau)",
      fact: { _tag: "Flag", countryCode: "ES" },
      description: descriptionOf("ES/flag"),
    },
    {
      conceptId: "ES/capital",
      status: "InProgress",
      name: "Espagne (capitale)",
      fact: { _tag: "Text", text: "Madrid" },
      description: descriptionOf("ES/capital"),
    },
    { conceptId: "ES/location", status: "Unseen" },
  ]);
});
