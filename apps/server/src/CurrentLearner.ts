import { LearnerBelongsToAccount } from "@vca2/contracts";
import { Context, Effect, Layer, Option } from "effect";
import type { HttpServerRequest } from "effect/http";
import { AccountStore } from "./AccountStore.ts";
import { AchievementStore } from "./AchievementStore.ts";
import { LessonCompletedStore } from "./LessonCompletedStore.ts";
import { Courses } from "./Course.ts";
import { recordCompleted } from "./LessonStates.ts";
import { ProgressStore } from "./ProgressStore.ts";
import { TipStore } from "./TipStore.ts";
import { BestRumbleStore } from "./BestRumbleStore.ts";
import { XpStore } from "./XpStore.ts";

/**
 * Who sent the request: the Account it is signed in to, if any. The one seam
 * between the app and Better Auth (`auth.ts` has the real one); tests replace
 * it with a fake.
 */
export class CurrentAccount extends Context.Service<
  CurrentAccount,
  {
    /** The signed-in Account's ID (Better Auth's user ID), or none when anonymous. */
    readonly accountId: Effect.Effect<
      Option.Option<string>,
      never,
      HttpServerRequest.HttpServerRequest
    >;
  }
>()("server/CurrentAccount") {}

/** Whose progress a request plays: a Learner ID, and the Account it belongs to, if signed in. */
export interface Learner {
  /** The Learner ID the progress is kept under. */
  readonly learnerId: string;
  readonly accountId: Option.Option<string>;
}

/**
 * Resolves whose progress a request plays, from the device's Learner ID and
 * the signed-in Account. Signed in, it is the Account's, whatever the device;
 * the first time, the Account takes over the device's progress, and a device
 * with progress of its own is merged into it once (keeping the best of both,
 * the sum of their XP, every Achievement either unlocked and every Lesson
 * either Completed, plus those the merged Mastery completes) and belongs to
 * the Account from then on. The Tips a device has seen are moved to the
 * Account, whether it has progress or not. Anonymous, it
 * is the device's, unless that Learner ID belongs to an Account.
 */
export class CurrentLearner extends Context.Service<
  CurrentLearner,
  {
    readonly resolve: (
      deviceLearnerId: string,
    ) => Effect.Effect<Learner, LearnerBelongsToAccount, HttpServerRequest.HttpServerRequest>;
    /**
     * The Learner ID progress first kept under `learnerId` is kept under now:
     * the Account's, once that Learner ID was merged into an Account, else
     * itself. A Session started before signing in keeps counting this way.
     */
    readonly keptUnder: (learnerId: string) => Effect.Effect<string>;
  }
>()("server/CurrentLearner") {
  /**
   * Needs the current Account, the Courses and the Account, Progress, XP,
   * Achievement, Lesson Completed, Tip and best Rumble stores.
   */
  static readonly layer = Layer.effect(
    CurrentLearner,
    Effect.gen(function* () {
      const current = yield* CurrentAccount;
      const accounts = yield* AccountStore;
      const progress = yield* ProgressStore;
      const xp = yield* XpStore;
      const achievements = yield* AchievementStore;
      const completed = yield* LessonCompletedStore;
      const tips = yield* TipStore;
      const bestRumbles = yield* BestRumbleStore;
      const courses = yield* Courses;

      /**
       * Merges a device's own progress into the Account's, once. A device with
       * no progress stays unlinked, so it can still play anonymously. Its Tips
       * seen are moved to the Account either way: cleared on the device once
       * copied, so "Revoir les Tips" is not undone by the next request.
       */
      const mergeDevice = Effect.fn("CurrentLearner.mergeDevice")(function* (
        accountId: string,
        deviceLearnerId: string,
        accountLearnerId: string,
      ) {
        if ((yield* tips.seen(deviceLearnerId)).size > 0) {
          yield* tips.merge(deviceLearnerId, accountLearnerId);
          yield* tips.reset(deviceLearnerId);
        }
        const [mastery, finished] = yield* Effect.all([
          progress.read(deviceLearnerId),
          progress.finishedSessions(deviceLearnerId),
        ]);
        if (mastery.length === 0 && finished.length === 0) return;
        // Linking first makes the merge happen once, however many requests race.
        if (yield* accounts.link(accountId, deviceLearnerId)) {
          yield* progress.merge(deviceLearnerId, accountLearnerId);
          yield* xp.merge(deviceLearnerId, accountLearnerId);
          yield* achievements.merge(deviceLearnerId, accountLearnerId);
          yield* completed.merge(deviceLearnerId, accountLearnerId);
          yield* bestRumbles.merge(deviceLearnerId, accountLearnerId);
          // The higher Mastery of both sides may complete Lessons neither had.
          const rows = yield* progress.read(accountLearnerId);
          yield* Effect.forEach(courses.list, (course) =>
            recordCompleted(completed, { course, learnerId: accountLearnerId, rows }),
          );
        }
      });

      const learnerOfAccount = Effect.fn("CurrentLearner.learnerOfAccount")(function* (
        accountId: string,
        deviceLearnerId: string,
      ) {
        const owned = yield* accounts.learnerOf(accountId);
        if (Option.isSome(owned)) {
          if (owned.value !== deviceLearnerId)
            yield* mergeDevice(accountId, deviceLearnerId, owned.value);
          return owned.value;
        }
        const taken = yield* accounts.takeOver(accountId, deviceLearnerId);
        if (Option.isSome(taken)) return taken.value;
        // The device's Learner ID belongs to another Account: start empty.
        const fresh = yield* accounts.takeOver(accountId, `account:${accountId}`);
        return Option.getOrElse(fresh, () => `account:${accountId}`);
      });

      return CurrentLearner.of({
        resolve: Effect.fn("CurrentLearner.resolve")(function* (deviceLearnerId: string) {
          const accountId = yield* current.accountId;
          if (Option.isSome(accountId)) {
            const learnerId = yield* learnerOfAccount(accountId.value, deviceLearnerId);
            return { learnerId, accountId };
          }
          const owner = yield* accounts.accountOf(deviceLearnerId);
          if (Option.isSome(owner)) {
            return yield* new LearnerBelongsToAccount({ learnerId: deviceLearnerId });
          }
          return { learnerId: deviceLearnerId, accountId };
        }),
        keptUnder: Effect.fn("CurrentLearner.keptUnder")(function* (learnerId: string) {
          const owner = yield* accounts.accountOf(learnerId);
          if (Option.isNone(owner)) return learnerId;
          return Option.getOrElse(yield* accounts.learnerOf(owner.value), () => learnerId);
        }),
      });
    }),
  );
}
