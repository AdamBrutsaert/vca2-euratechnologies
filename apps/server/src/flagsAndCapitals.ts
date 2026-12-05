import type { Country, FactKind, FlagsAndCapitals } from "@vca2/course";
import type { CourseShape } from "./Course.ts";

/**
 * The Flags & capitals adapter: turns countries into Fact Concepts and knows
 * how each Fact kind is introduced and asked.
 */

const conceptId = (country: Country, kind: FactKind): string => `${country.code}/${kind}`;

const factKinds: ReadonlyArray<FactKind> = ["flag"];

/** How each Fact kind is named after the country, as in "France (drapeau)". */
const factNames: Record<FactKind, string> = { flag: "drapeau" };

export const flagsAndCapitalsCourse = (content: FlagsAndCapitals): CourseShape => {
  const facts = new Map<string, { readonly country: Country; readonly kind: FactKind }>();
  const lessons = content.lessons.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    conceptIds: lesson.countries.flatMap((country) =>
      factKinds.map((kind) => {
        const id = conceptId(country, kind);
        facts.set(id, { country, kind });
        return id;
      }),
    ),
  }));

  const factOf = (id: string) => {
    const fact = facts.get(id);
    if (fact === undefined) throw new Error(`Unknown Concept ${id}`);
    return fact;
  };

  return {
    lessons,
    name: (id) => {
      const { country, kind } = factOf(id);
      return `${country.name} (${factNames[kind]})`;
    },
    introduction: (id) => {
      const { country } = factOf(id);
      return {
        conceptId: id,
        heading: "Nouveau drapeau",
        fact: { _tag: "Flag", countryCode: country.code },
        subject: { _tag: "Text", text: country.name },
      };
    },
    questions: (id) => {
      const { country } = factOf(id);
      return [
        {
          game: "MultipleChoice",
          key: "flag-to-name",
          text: "À quel pays appartient ce drapeau\u202f?",
          prompt: { _tag: "Flag", countryCode: country.code },
          answer: { _tag: "Text", text: country.name },
        },
      ];
    },
  };
};
