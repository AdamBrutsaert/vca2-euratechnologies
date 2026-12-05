import { expect, test } from "vite-plus/test";
import { countryOf, lessonOf, multipleChoice, playSession, read, runScenario } from "./harness.ts";

test("wrong options are introduced Concepts first, then countries from the same Lesson; the right one is never Unseen", async () => {
  // France and Germany open the first Lesson, Spain the second.
  const known = ["FR", "DE", "ES"];
  const turns = await runScenario((client) => playSession(client, "learner"), {
    tuning: { newConceptsPerSession: 0 },
    mastery: { learner: known.map((code) => ({ conceptId: `${code}/flag`, mastery: 1 })) },
  });

  for (const { exercise } of turns) {
    const { country } = read(exercise);
    expect(known).toContain(country);
    const wrong = multipleChoice(exercise)
      .options.map((option) => countryOf(option.face))
      .filter((code) => code !== country);
    // The two other introduced flags, plus one Unseen flag from the same Lesson.
    const unseen = wrong.filter((code) => !known.includes(code));
    expect(wrong.filter((code) => known.includes(code)).sort()).toEqual(
      known.filter((code) => code !== country).sort(),
    );
    expect(unseen).toHaveLength(1);
    expect(lessonOf(unseen[0]!)).toBe(lessonOf(country));
  }
});
