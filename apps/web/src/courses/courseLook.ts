import type { Html } from "@effect/ui/html";
import type { CourseColor, CourseIcon } from "@vca2/contracts";
import { Icon } from "../components/Icon.ts";

/**
 * A Course's look in the web app, from the keys its Course listing carries.
 * Every screen of a Course (Course list, progress, Lessons, Session, Lolo's
 * props) themes itself through here. Each Course icon key is also an `Icon`
 * name, so a new key is drawn by adding its path to `Icon`.
 */

/**
 * Attributes that theme a container and everything in it with the Course
 * colour: inside it, `--course-solid`, `--course-solid-edge`,
 * `--course-subtle`, `--course-on-subtle` and `--course-on-solid` (see
 * style.css) are the Course's.
 */
export const courseTheme = (color: CourseColor) => ({ "data-course-color": color });

/**
 * The Course icon on a round disc in the Course colour. Decorative: put it
 * next to the Course title, inside a `courseTheme` container.
 */
export const CourseBadge = <M>(h: Html.H<M>, icon: CourseIcon) =>
  h.span.class("course-badge").attr("aria-hidden", "true").children(Icon(h, icon));
