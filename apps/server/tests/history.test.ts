import type { Answer, Exercise, Face } from "@vca2/contracts";
import { dateLabel, type History } from "@vca2/course/history";
import { Effect } from "effect";
import { expect, test } from "vite-plus/test";
import type { Course } from "../src/Course.ts";
import { historyCourse, historyInCatalogue } from "../src/history.ts";
import { type Client, runScenario } from "./harness.ts";

/** A small History Course: an event dated by a century, one before Christ, and four after. */
const fixtureHistory: History = {
  lessons: [
    {
      id: "ancient",
      title: "Antiquité",
      events: [
        {
          id: "pyramid",
          name: "Construction de la pyramide de Khéops",
          date: { century: -26 },
          description: "Le tombeau du pharaon Khéops, la plus grande des pyramides d’Égypte.",
        },
        {
          id: "alesia",
          name: "Bataille d’Alésia",
          date: { year: -52 },
          description: "César assiège Vercingétorix, qui se rend.",
        },
        {
          id: "vesuvius",
          name: "Éruption du Vésuve",
          date: { year: 79 },
          description: "Le volcan ensevelit Pompéi sous ses cendres.",
        },
      ],
    },
    {
      id: "modern",
      title: "Époque contemporaine",
      events: [
        {
          id: "bastille",
          name: "Prise de la Bastille",
          date: { year: 1789 },
          description: "Le peuple de Paris prend la prison royale.",
        },
        {
          id: "waterloo",
          name: "Bataille de Waterloo",
          date: { year: 1815 },
          description: "La dernière défaite de Napoléon.",
        },
        {
          id: "moon",
          name: "Premiers pas sur la Lune",
          date: { year: 1969 },
          description: "Neil Armstrong marche sur la Lune.",
        },
      ],
    },
  ],
};

const courseId = "history-fixture";
const catalogue: ReadonlyArray<Course> = [
  {
    id: courseId,
    title: "Histoire",
    look: { icon: "column", tags: [{ title: "Histoire", color: "amber" }] },
    ...historyCourse(fixtureHistory),
  },
];
const fixtureEvents = fixtureHistory.lessons.flatMap((lesson) => lesson.events);

const textOf = (face: Face) => {
  if (face._tag !== "Text") throw new Error(`Expected text, got ${face._tag}`);
  return face.text;
};

/** The fixture event a Face names, by its name or its date. */
const eventOf = (face: Face) => {
  const text = textOf(face);
  const event = fixtureEvents.find(
    (candidate) => candidate.name === text || dateLabel(candidate.date) === text,
  );
  if (event === undefined) throw new Error(`No event shows as ${text}`);
  return event;
};

type TimelineGame = Extract<Exercise["game"], { _tag: "PlaceOnTimeline" }>;

/** Where the fixture event goes among the timeline's: fixture events are in date order. */
const rightPosition = (game: TimelineGame) => {
  const rank = (face: Face) => fixtureEvents.indexOf(eventOf(face));
  return game.timeline.filter(({ face }) => rank(face) < rank(game.prompt)).length;
};

/** Answers right, as a Learner who knows the fixture's dates would, whatever the Game. */
const answerRight = (exercise: Exercise): Answer => {
  const { game } = exercise;
  switch (game._tag) {
    case "MultipleChoice": {
      const event = eventOf(game.prompt);
      const option = game.options.find(({ face }) => eventOf(face) === event)!;
      return { _tag: "MultipleChoice", optionId: option.id };
    }
    case "TypeAnswer":
      return { _tag: "TypeAnswer", text: dateLabel(eventOf(game.prompt).date) };
    case "MatchPairs":
      return {
        _tag: "MatchPairs",
        attempts: game.left.map((item) => ({
          first: item.id,
          second: game.right.find(({ face }) => eventOf(face) === eventOf(item.face))!.id,
        })),
      };
    case "PlaceOnTimeline":
      return { _tag: "PlaceOnTimeline", position: rightPosition(game) };
    case "PickOnMap":
      throw new Error("History has no map");
    case "PlaceInPeriodicTable":
      throw new Error("History has no periodic table");
    case "PlaceOnDiagram":
      throw new Error("History has no diagram");
  }
};

/** Plays a Session in the fixture's "ancient" Lesson, answering with `pick` (right by default). */
const play = (client: Client, pick: (exercise: Exercise) => Answer = answerRight) =>
  Effect.gen(function* () {
    const started = yield* client.sessions.start({
      payload: { learnerId: "learner", courseId, lessonId: "ancient" },
    });
    const exercises: Array<Exercise> = [];
    let exercise = started.exercise;
    for (;;) {
      exercises.push(exercise);
      const answered = yield* client.sessions.answer({
        params: { sessionId: started.sessionId },
        payload: { exerciseId: exercise.id, answer: pick(exercise) },
      });
      if (answered.next._tag === "Finished") return { exercises, summary: answered.next.summary };
      exercise = answered.next.exercise;
    }
  });

const allEventsAt = (mastery: number) => ({
  learner: fixtureEvents.map(({ id }) => ({ conceptId: `history/${id}`, mastery })),
});

test("History is four Courses, one per period, tagged Histoire and Dates, and the Antiquité's first Session introduces the oldest event with its date", async () => {
  const { courses, introduction, lessons } = await runScenario(
    (client) =>
      Effect.gen(function* () {
        const started = yield* client.sessions.start({
          payload: {
            learnerId: "learner",
            courseId: "antiquity",
            lessonId: "egypt-and-mesopotamia",
          },
        });
        const progress = yield* client.progress.course({
          params: { learnerId: "learner", courseId: "antiquity" },
          query: {},
        });
        return {
          courses: yield* client.courses.list(),
          introduction: started.exercise.introductions[0],
          lessons: progress.lessons.map(({ title }) => title),
        };
      }),
    { courses: historyInCatalogue },
  );

  expect(courses).toEqual(
    [
      ["antiquity", "Antiquité", "column"],
      ["middle-ages", "Moyen Âge", "castle"],
      ["early-modern", "Temps modernes", "ship"],
      ["contemporary", "Époque contemporaine", "factory"],
    ].map(([courseId, title, icon]) => ({
      courseId,
      title,
      tags: [
        { title: "Histoire", color: "amber" },
        { title: "Dates", color: "brown" },
      ],
      color: "amber",
      icon,
    })),
  );
  expect(lessons).toEqual([
    "Égypte et Mésopotamie",
    "Grèce antique",
    "Rome, de la Ville à l’Empire",
    "Empire romain et fin de l’Antiquité",
  ]);
  expect(introduction).toEqual({
    conceptId: "history/invention-of-cuneiform",
    heading: "Nouvel événement",
    fact: { _tag: "Text", text: "XXXIIe siècle av. J.-C." },
    subject: { _tag: "Text", text: "Invention de l’écriture cunéiforme" },
    description: expect.stringContaining("Sumer"),
  });
});

test("a History Session asks events and dates in multiple choice, match pairs, type the answer and place on a timeline, and counts toward the Daily goal", async () => {
  const { exercises, summary } = await runScenario((client) => play(client), {
    courses: catalogue,
    mastery: allEventsAt(2),
    tuning: { newConceptsPerSession: 0, matchPairsShare: 0.4, sessionLength: 16 },
  });

  expect(new Set(exercises.map(({ game }) => game._tag))).toEqual(
    new Set(["MultipleChoice", "MatchPairs", "TypeAnswer", "PlaceOnTimeline"]),
  );
  expect(summary.firstTry.accuracy).toBe(100);
  expect(summary.courseProgress.dailyGoal.finishedToday).toBe(1);
});

/**
 * Types each text into the first type the answer Exercise about `eventId`, in
 * a Session of the "ancient" Lesson, and gives the verdicts.
 */
const typeDates = (eventId: string, texts: ReadonlyArray<string>) =>
  Promise.all(
    texts.map((text) =>
      runScenario(
        (client) =>
          Effect.gen(function* () {
            const started = yield* client.sessions.start({
              payload: { learnerId: "learner", courseId, lessonId: "ancient" },
            });
            let exercise = started.exercise;
            for (;;) {
              const { game } = exercise;
              const typing = game._tag === "TypeAnswer" && eventOf(game.prompt).id === eventId;
              const answered = yield* client.sessions.answer({
                params: { sessionId: started.sessionId },
                payload: {
                  exerciseId: exercise.id,
                  answer: typing ? { _tag: "TypeAnswer", text } : answerRight(exercise),
                },
              });
              if (typing) return { text, verdict: answered.feedback.verdict };
              if (answered.next._tag === "Finished") throw new Error("Nothing to type in");
              exercise = answered.next.exercise;
            }
          }),
        {
          courses: catalogue,
          mastery: { learner: [{ conceptId: `history/${eventId}`, mastery: 3 }] },
          tuning: { newConceptsPerSession: 0, sessionLength: 30, exercisesPerConcept: 20 },
        },
      ),
    ),
  );

test("a typed year before Christ must say so, and a year one digit off is wrong", async () => {
  expect(
    await typeDates("alesia", ["52 av. J.-C.", "52 avant Jésus-Christ", "52", "53 av. J.-C."]),
  ).toEqual([
    { text: "52 av. J.-C.", verdict: "correct" },
    { text: "52 avant Jésus-Christ", verdict: "correct" },
    { text: "52", verdict: "wrong" },
    { text: "53 av. J.-C.", verdict: "wrong" },
  ]);
});

test("a typed century may use Arabic or Roman numerals, and a century one letter off is wrong", async () => {
  expect(
    await typeDates("pyramid", [
      "XXVIe siècle av. J.-C.",
      "26e siecle avant J.-C.",
      "XXVe siècle av. J.-C.",
    ]),
  ).toEqual([
    { text: "XXVIe siècle av. J.-C.", verdict: "correct" },
    { text: "26e siecle avant J.-C.", verdict: "correct" },
    { text: "XXVe siècle av. J.-C.", verdict: "wrong" },
  ]);
});

/** Answers the first place on a timeline Exercise with `position`, everything before it right. */
const placeOnTimeline = (position: (game: TimelineGame) => number) =>
  runScenario(
    (client) =>
      Effect.gen(function* () {
        const started = yield* client.sessions.start({
          payload: { learnerId: "learner", courseId, lessonId: "ancient" },
        });
        let exercise = started.exercise;
        for (;;) {
          const { game } = exercise;
          const answered = yield* client.sessions.answer({
            params: { sessionId: started.sessionId },
            payload: {
              exerciseId: exercise.id,
              answer:
                game._tag === "PlaceOnTimeline"
                  ? { _tag: "PlaceOnTimeline", position: position(game) }
                  : answerRight(exercise),
            },
          });
          if (game._tag === "PlaceOnTimeline") return { game, feedback: answered.feedback };
          if (answered.next._tag === "Finished") throw new Error("Nothing to place");
          exercise = answered.next.exercise;
        }
      }),
    {
      courses: catalogue,
      mastery: allEventsAt(3),
      tuning: { newConceptsPerSession: 0, sessionLength: 30, exercisesPerConcept: 20 },
    },
  );

test("a timeline shows other events in date order with their dates, and placing the event among them is graded", async () => {
  const right = await placeOnTimeline(rightPosition);
  const wrong = await placeOnTimeline((game) => (rightPosition(game) + 1) % 4);

  const { game, feedback } = right;
  const ranks = game.timeline.map(({ face }) => fixtureEvents.indexOf(eventOf(face)));
  expect(game.timeline).toHaveLength(3);
  expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  expect(ranks).not.toContain(fixtureEvents.indexOf(eventOf(game.prompt)));
  for (const { face, date } of game.timeline) expect(date).toEqual(eventDateFace(face));
  expect(feedback.verdict).toBe("correct");

  expect(wrong.feedback).toMatchObject({
    verdict: "wrong",
    correctAnswer: eventDateFace(wrong.game.prompt),
    solution: { _tag: "PlaceOnTimeline", position: rightPosition(wrong.game) },
  });
});

const eventDateFace = (face: Face) => ({ _tag: "Text", text: dateLabel(eventOf(face).date) });
