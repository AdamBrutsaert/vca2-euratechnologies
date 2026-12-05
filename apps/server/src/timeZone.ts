import { DateTime, Option } from "effect";

/** The Learner's time zone from its IANA name, or UTC when it is missing or unknown. */
export const timeZoneOf = (name: string | undefined): DateTime.TimeZone =>
  Option.fromUndefinedOr(name).pipe(
    Option.flatMap(DateTime.zoneMakeNamed),
    Option.getOrElse(() => DateTime.zoneMakeOffset(0)),
  );
