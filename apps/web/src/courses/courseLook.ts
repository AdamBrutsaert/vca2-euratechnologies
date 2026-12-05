import type { Html } from "@effect/ui/html";
import type { CourseColor, CourseIcon } from "@vca2/contracts";
import { Icon, type IconName } from "../components/Icon.ts";

/**
 * A Course's look in the web app, from the keys its Course listing carries.
 * Every screen of a Course (Course list, progress, Lessons, Session, Lolo's
 * props) themes itself through here, so a new key is added in one place.
 */

/** Which `Icon` draws each Course icon key. */
export const courseIconNames: Record<CourseIcon, IconName> = {
  globe: "globe",
  hourglass: "hourglass",
  flask: "flask",
};

/**
 * Attributes that theme a container and everything in it with the Course
 * colour: inside it, `--course-solid`, `--course-solid-edge`,
 * `--course-subtle`, `--course-on-subtle` and `--course-on-solid` (see
 * style.css) are the Course's.
 */
export const courseTheme = (color: CourseColor) => ({ "data-course-color": color });

/** The Course's decorative icon, in `currentColor`. */
export const CourseIconView = <M>(h: Html.H<M>, icon: CourseIcon) => Icon(h, courseIconNames[icon]);

/**
 * The Course icon on a round disc in the Course colour. Decorative: put it
 * next to the Course title, inside a `courseTheme` container.
 */
export const CourseBadge = <M>(h: Html.H<M>, icon: CourseIcon) =>
  h.span.class("course-badge").attr("aria-hidden", "true").children(CourseIconView(h, icon));
