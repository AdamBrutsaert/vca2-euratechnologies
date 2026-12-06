import { Api, type TipId, tipIds } from "@vca2/contracts";
import { Effect, Layer } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { AchievementStore } from "./AchievementStore.ts";
import { BestRumbleStore } from "./BestRumbleStore.ts";
import { achievements, listingOf } from "./Achievements.ts";
import { LessonCompletedStore } from "./LessonCompletedStore.ts";
import { Courses } from "./Course.ts";
import { metConceptsOf, progressOn } from "./CourseProgress.ts";
import { CurrentAccount, CurrentLearner } from "./CurrentLearner.ts";
import { dailyGoalOn, today } from "./DailyGoal.ts";
import { Leagues } from "./League.ts";
import { ProgressStore } from "./ProgressStore.ts";
import { SessionRunner } from "./SessionRunner.ts";
import { TipStore } from "./TipStore.ts";
import { timeZoneOf } from "./timeZone.ts";
import { XpStore } from "./XpStore.ts";

export const HealthLive = HttpApiBuilder.group(Api, "health", (handlers) =>
  handlers.handle("check", () => Effect.succeed({ status: "ok" as const })),
);

/**
 * Needs the Courses, a Progress store, a Session store, an XP store, an
 * Achievement store, a Lesson Completed store, a best Rumble store, the current
 * Learner, and what the Leagues need.
 */
export const SessionsLive = HttpApiBuilder.group(
  Api,
  "sessions",
  Effect.fn(function* (handlers) {
    const runner = yield* SessionRunner;
    const current = yield* CurrentLearner;
    return handlers
      .handle("start", ({ payload }) =>
        Effect.flatMap(current.resolve(payload.learnerId), ({ learnerId }) =>
          runner.start({
            learnerId,
            courseId: payload.courseId,
            lessonId: payload.lessonId,
            kind: payload.kind ?? "Regular",
            timeZone: timeZoneOf(payload.timeZone),
          }),
        ),
      )
      .handle("answer", ({ params, payload }) =>
        runner.answer(
          params.sessionId,
          payload.exerciseId,
          payload.answer,
          timeZoneOf(payload.timeZone),
        ),
      )
      .handle("quit", ({ params, payload }) =>
        runner.quit(params.sessionId, timeZoneOf(payload.timeZone)),
      );
  }),
).pipe(Layer.provide(SessionRunner.layer), Layer.provide(Leagues.layer));

/**
 * Needs the Courses, a Progress store, an XP store, a Lesson Completed store,
 * a best Rumble store and the current Learner.
 */
export const ProgressLive = HttpApiBuilder.group(
  Api,
  "progress",
  Effect.fn(function* (handlers) {
    const courses = yield* Courses;
    const store = yield* ProgressStore;
    const current = yield* CurrentLearner;
    const xpStore = yield* XpStore;
    const completedStore = yield* LessonCompletedStore;
    const bestRumbleStore = yield* BestRumbleStore;
    return handlers
      .handle("course", ({ params, query }) =>
        Effect.gen(function* () {
          const course = yield* courses.get(params.courseId);
          const { learnerId } = yield* current.resolve(params.learnerId);
          const date = yield* today(timeZoneOf(query.timeZone));
          return yield* progressOn(
            course,
            store,
            xpStore,
            completedStore,
            bestRumbleStore,
            learnerId,
            date,
          );
        }),
      )
      .handle("dailyGoal", ({ params, query }) =>
        Effect.gen(function* () {
          const { learnerId } = yield* current.resolve(params.learnerId);
          const date = yield* today(timeZoneOf(query.timeZone));
          return yield* dailyGoalOn(store, learnerId, date);
        }),
      )
      .handle("concepts", ({ params }) =>
        Effect.gen(function* () {
          const { learnerId } = yield* current.resolve(params.learnerId);
          return yield* metConceptsOf(courses.list, store, learnerId);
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
      Effect.succeed(
        courses.list.map(({ id, title, look }) => ({
          courseId: id,
          title,
          tags: look.tags,
          color: look.tags[0].color,
          icon: look.icon,
        })),
      ),
    );
  }),
);

/** Needs an Achievement store and the current Learner. */
export const AchievementsLive = HttpApiBuilder.group(
  Api,
  "achievements",
  Effect.fn(function* (handlers) {
    const store = yield* AchievementStore;
    const current = yield* CurrentLearner;
    return handlers.handle("list", ({ params }) =>
      Effect.gen(function* () {
        const { learnerId } = yield* current.resolve(params.learnerId);
        const unlocked = yield* store.unlocked(learnerId);
        return achievements.map((achievement) => ({
          ...listingOf(achievement),
          unlocked: unlocked.has(achievement.achievementId),
        }));
      }),
    );
  }),
);

/** Needs the current Account, a League store, an XP store, the Account store and the Account names. */
export const LeaguesLive = HttpApiBuilder.group(
  Api,
  "leagues",
  Effect.fn(function* (handlers) {
    const leagues = yield* Leagues;
    const current = yield* CurrentAccount;
    return handlers.handle("current", () => Effect.flatMap(current.accountId, leagues.current));
  }),
).pipe(Layer.provide(Leagues.layer));

/** Needs a Tip store and the current Learner. */
export const TipsLive = HttpApiBuilder.group(
  Api,
  "tips",
  Effect.fn(function* (handlers) {
    const store = yield* TipStore;
    const current = yield* CurrentLearner;
    const markSeen = Effect.fn("markSeen")(function* (
      deviceLearnerId: string,
      tips: ReadonlyArray<TipId>,
    ) {
      const { learnerId } = yield* current.resolve(deviceLearnerId);
      yield* store.markSeen(learnerId, tips);
    });
    return handlers
      .handle("seen", ({ params }) =>
        Effect.gen(function* () {
          const { learnerId } = yield* current.resolve(params.learnerId);
          const seen = yield* store.seen(learnerId);
          return tipIds.filter((id) => seen.has(id));
        }),
      )
      .handle("markSeen", ({ params }) => markSeen(params.learnerId, [params.tipId]))
      .handle("markAllSeen", ({ params }) => markSeen(params.learnerId, tipIds))
      .handle("reset", ({ params }) =>
        Effect.gen(function* () {
          const { learnerId } = yield* current.resolve(params.learnerId);
          yield* store.reset(learnerId);
        }),
      );
  }),
);

export const ApiLive = HttpApiBuilder.layer(Api).pipe(
  Layer.provide([
    HealthLive,
    SessionsLive,
    ProgressLive,
    CoursesLive,
    AchievementsLive,
    LeaguesLive,
    TipsLive,
  ]),
);
