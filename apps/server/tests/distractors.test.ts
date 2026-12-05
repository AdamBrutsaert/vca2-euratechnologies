import { expect, test } from "vite-plus/test";
import { countryOf, lessonOf, multipleChoice, playSession, read, runScenario } from "./harness.ts";

test("wrong options are countries already seen first, through any of their Facts, then countries from the same Lesson; the right one is never Unseen", async () => {
  // France and Germany open the first Lesson, Spain the second. Each is seen
  // through a different Fact.
  const known = { FR: "flag", DE: "capital", ES: "location" };
  const codes = Object.keys(known);
  const turns = await runScenario((client) => playSession(client, "learner"), {
    tuning: { newConceptsPerSession: 0 },
    mastery: {
      learner: Object.entries(known).map(([code, kind]) => ({
        conceptId: `${code}/${kind}`,
        mastery: 1,
      })),
    },
    // Every Lesson open, so Spain counts as seen.
    completed: { learner: ["west", "south"] },
  });

  for (const { exercise } of turns) {
    const { country } = read(exercise);
    expect(codes).toContain(country);
    const wrong = multipleChoice(exercise)
      .options.map((option) => countryOf(option.face))
      .filter((code) => code !== country);
    // The two other seen countries, plus one Unseen country from the same Lesson.
    const unseen = wrong.filter((code) => !codes.includes(code));
    expect(wrong.filter((code) => codes.includes(code)).sort()).toEqual(
      codes.filter((code) => code !== country).sort(),
    );
    expect(unseen).toHaveLength(1);
    expect(lessonOf(unseen[0]!)).toBe(lessonOf(country));
  }
});
