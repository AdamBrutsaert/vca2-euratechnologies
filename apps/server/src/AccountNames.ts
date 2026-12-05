import { Context, type Effect } from "effect";

/**
 * The names Accounts go by, as their owners gave them when signing up. A seam
 * between the app and Better Auth (`auth.ts` has the real one); tests replace
 * it with a fake.
 */
export class AccountNames extends Context.Service<
  AccountNames,
  {
    /** The name of each Account found; unknown Account IDs are left out. */
    readonly namesOf: (
      accountIds: ReadonlyArray<string>,
    ) => Effect.Effect<ReadonlyMap<string, string>>;
  }
>()("server/AccountNames") {}
