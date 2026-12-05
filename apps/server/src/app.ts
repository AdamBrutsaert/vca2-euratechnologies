import { Api } from "@vca2/contracts";
import { Effect, Layer } from "effect";
import { HttpApiBuilder } from "effect/http-api";
import { Course } from "./Course.ts";
import { courseProgress } from "./CourseProgress.ts";
import { dailyGoalOn, today } from "./DailyGoal.ts";
import { ProgressStore } from "./ProgressStore.ts";
import { SessionRunner } from "./SessionRunner.ts";
import { timeZoneOf } from "./timeZone.ts";
import { Tuning } from "./Tuning.ts";

export const HealthLive = HttpApiBuilder.group(Api, "health", (handlers) =>
  handlers.handle("check", () => Effect.succeed({ status: "ok" as const })),
);

/** Needs a Course and a Progress store. */
export const SessionsLive = HttpApiBuilder.group(
  Api,
  "sessions",
  Effect.fn(function* (handlers) {
    const runner = yield* SessionRunner;
    return handlers
      .handle("start", ({ payload }) =>
        runner.start(payload.learnerId, payload.kind ?? "Regular", timeZoneOf(payload.timeZone)),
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

/** Needs a Course and a Progress store. */
export const ProgressLive = HttpApiBuilder.group(
  Api,
  "progress",
  Effect.fn(function* (handlers) {
    const course = yield* Course;
    const store = yield* ProgressStore;
    return handlers.handle("course", ({ params, query }) =>
      Effect.gen(function* () {
        const { masteryThreshold } = yield* Tuning;
        const rows = yield* store.read(params.learnerId);
        const date = yield* today(timeZoneOf(query.timeZone));
        const dailyGoal = yield* dailyGoalOn(store, params.learnerId, date);
        return courseProgress(course, rows, masteryThreshold, dailyGoal);
      }),
    );
  }),
);

export const ApiLive = HttpApiBuilder.layer(Api).pipe(
  Layer.provide([HealthLive, SessionsLive, ProgressLive]),
);
