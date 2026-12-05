/**
 * How a screen change animates, through the browser's View Transitions: the
 * type tags the transition for the `:active-view-transition-type(...)` rules
 * in style.css. `forward` goes deeper (a Course, a page, the summary), `back`
 * comes back out, `session-in` starts a Session. Without the API, or under
 * `prefers-reduced-motion`, the host swaps the screens at once.
 */
export const forward = ["forward"] as const;
export const back = ["back"] as const;
export const sessionIn = ["session-in"] as const;

/**
 * The style that names a Lesson for the `session-in` transition, so its card
 * on the Course page grows into the header of the Session played in it. Every
 * card carries it, but only the transition's CSS turns it into a
 * `view-transition-name`, and only the Session's Lesson is on both screens.
 */
export const lessonTransition = (lessonId: string) => ({
  "--lesson-transition": `lesson-${lessonId.replace(/[^\w-]/g, "_")}`,
});
