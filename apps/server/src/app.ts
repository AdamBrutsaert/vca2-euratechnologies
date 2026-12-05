import { Api } from "@vca2/contracts";
import { Effect, Layer } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { AchievementStore } from "./AchievementStore.ts";
import { achievements, listingOf } from "./Achievements.ts";
import { Courses } from "./Course.ts";
import { progressOn } from "./CourseProgress.ts";
import { today } from "./DailyGoal.ts";
import { ProgressStore } from "./ProgressStore.ts";
import { SessionRunner } from "./SessionRunner.ts";
import { timeZoneOf } from "./timeZone.ts";
import { XpStore } from "./XpStore.ts";

export const HealthLive = HttpApiBuilder.group(Api, "health", (handlers) =>
  handlers.handle("check", () => Effect.succeed({ status: "ok" as const })),
);

/** Needs the Courses, a Progress store, a Session store, an XP store and an Achievement store. */
export const SessionsLive = HttpApiBuilder.group(
  Api,
  "sessions",
  Effect.fn(function* (handlers) {
    const runner = yield* SessionRunner;
    return handlers
      .handle("start", ({ payload }) =>
        runner.start({
          learnerId: payload.learnerId,
          courseId: payload.courseId,
          lessonId: payload.lessonId,
          kind: payload.kind ?? "Regular",
          timeZone: timeZoneOf(payload.timeZone),
        }),
      )
      .handle("answer", ({ params, payload }) =>
        runner.answer(
          params.sessionId,
          payload.exerciseId,
          payload.answer,
          timeZoneOf(payload.timeZone),
        ),
      );
  }),
).pipe(Layer.provide(SessionRunner.layer));

/** Needs the Courses, a Progress store and an XP store. */
export const ProgressLive = HttpApiBuilder.group(
  Api,
  "progress",
  Effect.fn(function* (handlers) {
    const courses = yield* Courses;
    const store = yield* ProgressStore;
    const xpStore = yield* XpStore;
    return handlers.handle("course", ({ params, query }) =>
      Effect.gen(function* () {
        const course = yield* courses.get(params.courseId);
        const date = yield* today(timeZoneOf(query.timeZone));
        return yield* progressOn(course, store, xpStore, params.learnerId, date);
      }),
    );
  }),
);

/** Needs the Courses. */
export const CoursesLive = HttpApiBuilder.group(
  Api,
  "courses",
  Effect.fn(function* (handlers) {
    const courses = yield* Courses;
    return handlers.handle("list", () =>
      Effect.succeed(courses.list.map(({ id, title }) => ({ courseId: id, title }))),
    );
  }),
);

/** Needs an Achievement store. */
export const AchievementsLive = HttpApiBuilder.group(
  Api,
  "achievements",
  Effect.fn(function* (handlers) {
    const store = yield* AchievementStore;
    return handlers.handle("list", ({ params }) =>
      store.unlocked(params.learnerId).pipe(
        Effect.map((unlocked) =>
          achievements.map((achievement) => ({
            ...listingOf(achievement),
            unlocked: unlocked.has(achievement.achievementId),
          })),
        ),
      ),
    );
  }),
);

export const ApiLive = HttpApiBuilder.layer(Api).pipe(
  Layer.provide([HealthLive, SessionsLive, ProgressLive, CoursesLive, AchievementsLive]),
);
