import { LearnerBelongsToAccount } from "@vca2/contracts";
import { Context, Effect, Layer, Option } from "effect";
import type { HttpServerRequest } from "effect/http";
import { AccountStore } from "./AccountStore.ts";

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
 * the first time, the Account takes over the device's progress. Anonymous, it
 * is the device's, unless that Learner ID belongs to an Account.
 */
export class CurrentLearner extends Context.Service<
  CurrentLearner,
  {
    readonly resolve: (
      deviceLearnerId: string,
    ) => Effect.Effect<Learner, LearnerBelongsToAccount, HttpServerRequest.HttpServerRequest>;
  }
>()("server/CurrentLearner") {
  /** Needs the current Account and the Account store. */
  static readonly layer = Layer.effect(
    CurrentLearner,
    Effect.gen(function* () {
      const current = yield* CurrentAccount;
      const accounts = yield* AccountStore;

      const learnerOfAccount = Effect.fn("CurrentLearner.learnerOfAccount")(function* (
        accountId: string,
        deviceLearnerId: string,
      ) {
        const owned = yield* accounts.learnerOf(accountId);
        if (Option.isSome(owned)) return owned.value;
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
      });
    }),
  );
}
