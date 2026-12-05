import type { Html } from "@effect/ui/html";
import type { CourseListing } from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";
import { tipAnchor } from "../tips/tips.ts";
import { CourseBadge, courseTheme } from "./courseLook.ts";

/** Every Course, one card each in its colour and icon: picking one opens its progress. */
export const CourseListView = <M>(
  h: Html.H<M>,
  courses: ReadonlyArray<CourseListing>,
  onPick: (course: CourseListing) => M,
) =>
  h.ul
    .class("course-list")
    .attrs(tipAnchor("courses"))
    .children(
      ...courses.map((course) =>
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
                Icon(h, "arrow-right"),
              ),
          ),
      ),
    );
