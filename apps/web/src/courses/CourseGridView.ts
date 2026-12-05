import type { Html } from "@effect/ui/html";
import type { CourseListing, CourseTag } from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import { Lolo } from "../components/Lolo.ts";
import type { FoundConcept } from "../search/conceptSearch.ts";
import { FoundConceptList } from "../search/FoundConceptList.ts";
import { tipAnchor } from "../tips/tips.ts";
import { CourseBadge, courseTheme } from "./courseLook.ts";

/**
 * The Concepts the search found, as far as they are known: none while the
 * query is blank, then loading, failed, or found.
 */
export type ConceptResults =
  | { readonly _tag: "Hidden" }
  | { readonly _tag: "Loading" }
  | { readonly _tag: "FailedToLoad" }
  | { readonly _tag: "Found"; readonly found: ReadonlyArray<FoundConcept> };

/** A Tag in its colour, as a label on a Course card. */
const TagLabel = <M>(h: Html.H<M>, tag: CourseTag) =>
  h.li.key(tag.title).class("course-tag").attrs(courseTheme(tag.color)).children(tag.title);

/** A Course card, in its colour and icon, with Lolo holding its thing and its Tags. */
const CourseCard = <M>(h: Html.H<M>, course: CourseListing, onPick: (course: CourseListing) => M) =>
  h.li
    .key(course.courseId)
    .attrs(courseTheme(course.color))
    .children(
      h.button
        .class("course-choice")
        .attr("type", "button")
        .on("click", onPick(course))
        .children(
          CourseBadge(h, course.icon),
          h.span.class("course-choice-text").children(
            h.span.class("course-choice-title").children(course.title),
            h.ul
              .class("course-tags")
              .attr("aria-label", "Thèmes")
              .children(...course.tags.map((tag) => TagLabel(h, tag))),
          ),
          Lolo(h, { expression: "happy", size: "small", prop: course.icon }),
          Icon(h, "arrow-right"),
        ),
    );

/**
 * The home page's Course grid: a search field and the Tags to filter by above
 * every Course the filter leaves, then the Concepts met that the query finds.
 * Picking a Course opens its progress.
 */
export const CourseGridView = <M>(
  h: Html.H<M>,
  options: {
    /** The Courses the filter leaves, in the order shown. */
    readonly courses: ReadonlyArray<CourseListing>;
    /** Every Tag to filter by. */
    readonly tags: ReadonlyArray<CourseTag>;
    /** The titles of the Tags picked. */
    readonly picked: ReadonlyArray<string>;
    readonly query: string;
    readonly concepts: ConceptResults;
    readonly onQuery: (query: string) => M;
    readonly onToggleTag: (tag: string) => M;
    readonly onClearFilters: M;
    readonly onRetryConcepts: M;
    readonly onPick: (course: CourseListing) => M;
    readonly onOpenLessonPage: (found: FoundConcept) => M;
  },
) => {
  const { courses, concepts, query, picked } = options;
  const filtering = query.trim() !== "" || picked.length > 0;
  const found = concepts._tag === "Found" ? concepts.found : [];
  // Nothing at all to show: no Course, and no Concept found (not merely unknown yet).
  const noResults =
    courses.length === 0 &&
    (concepts._tag === "Hidden" || (concepts._tag === "Found" && found.length === 0));
  return h.div.class("course-grid").children(
    h.div.class("course-filters").children(
      h.div.class("search-field").children(
        h.label
          .class("visually-hidden")
          .attr("for", "course-search")
          .children("Chercher un cours ou un concept"),
        Icon(h, "search"),
        h.input
          .class("search-input")
          .attrs({
            id: "course-search",
            type: "search",
            autocomplete: "off",
            autocorrect: "off",
            spellcheck: "false",
            enterkeyhint: "search",
            placeholder: "Chercher un cours ou un concept",
            "aria-describedby": "course-search-status",
          })
          .value(query)
          .on("input", ({ value }) => options.onQuery(value)),
      ),
      h.div
        .class("tag-chips")
        .attrs({ role: "group", "aria-label": "Filtrer par thème" })
        .children(
          ...options.tags.map((tag) =>
            h.button
              .key(tag.title)
              .class("tag-chip")
              .attrs({
                type: "button",
                "aria-pressed": picked.includes(tag.title) ? "true" : "false",
                ...courseTheme(tag.color),
              })
              .on("click", options.onToggleTag(tag.title))
              .children(picked.includes(tag.title) && Icon(h, "check"), tag.title),
          ),
        ),
    ),
    h.div
      .class("search-status")
      .attrs({ id: "course-search-status", role: "status" })
      .children(
        filtering &&
          h.p
            .class("summary-empty")
            .children(
              noResults
                ? query.trim() === ""
                  ? "Aucun cours n’a tous ces thèmes."
                  : `Aucun cours ni concept trouvé pour « ${query.trim()} ».`
                : `${courses.length} cours`,
            ),
      ),
    noResults &&
      h.button
        .class("button button-secondary course-filters-clear")
        .attr("type", "button")
        .on("click", options.onClearFilters)
        .children("Retirer les filtres"),
    courses.length > 0 &&
      h.ul
        .class("course-list")
        .attrs(tipAnchor("courses"))
        .children(...courses.map((course) => CourseCard(h, course, options.onPick))),
    concepts._tag !== "Hidden" &&
      h.section
        .class("found-concepts")
        .attr("aria-labelledby", "found-concepts-heading")
        .children(
          h.h2
            .class("section-heading")
            .attr("id", "found-concepts-heading")
            .children("Concepts déjà rencontrés"),
          concepts._tag === "Loading" &&
            h.p.class("summary-empty").children("Chargement de tes concepts…"),
          concepts._tag === "FailedToLoad" &&
            h.div
              .class("found-concepts-failed")
              .children(
                h.p
                  .class("summary-empty")
                  .children("Tes concepts n’ont pas pu être chargés. Vérifie ta connexion."),
                h.button
                  .class("button button-secondary")
                  .attr("type", "button")
                  .on("click", options.onRetryConcepts)
                  .children("Recharger mes concepts"),
              ),
          concepts._tag === "Found" &&
            (found.length === 0
              ? h.p
                  .class("summary-empty")
                  .children(
                    `Aucun concept rencontré ne correspond à « ${query.trim()} ». Tu ne l’as peut-être pas encore vu.`,
                  )
              : FoundConceptList(h, found, options.onOpenLessonPage)),
        ),
  );
};
