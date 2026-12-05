import type { Html } from "@effect/ui/html";
import type { CourseListing } from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import { Lolo } from "../components/Lolo.ts";
import { tipAnchor } from "../tips/tips.ts";
import { CourseBadge, courseTheme } from "./courseLook.ts";

/** The Courses of each Subject, Subjects in the order their first Course is listed. */
const bySubject = (courses: ReadonlyArray<CourseListing>) => {
  const subjects = new Map<string, Array<CourseListing>>();
  for (const course of courses) {
    const same = subjects.get(course.subject);
    if (same === undefined) subjects.set(course.subject, [course]);
    else same.push(course);
  }
  return [...subjects];
};

const subjectHeadingId = (index: number) => `subject-${index}-heading`;

/**
 * Every Course, under its Subject's heading, one card each in its colour and
 * icon, with Lolo holding the Course's thing: picking one opens its progress.
 */
export const CourseListView = <M>(
  h: Html.H<M>,
  courses: ReadonlyArray<CourseListing>,
  onPick: (course: CourseListing) => M,
) =>
  h.div
    .class("course-subjects")
    .attrs(tipAnchor("courses"))
    .children(
      ...bySubject(courses).map(([subject, inSubject], index) =>
        h.section
          .key(subject)
          .class("course-subject")
          .attr("aria-labelledby", subjectHeadingId(index))
          .children(
            h.h2.class("section-heading").attr("id", subjectHeadingId(index)).children(subject),
            h.ul.class("course-list").children(
              ...inSubject.map((course) =>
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
                        h.span.class("course-choice-title").children(course.title),
                        Lolo(h, { expression: "happy", size: "small", prop: course.icon }),
                        Icon(h, "arrow-right"),
                      ),
                  ),
              ),
            ),
          ),
      ),
    );
