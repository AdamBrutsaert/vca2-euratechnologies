import type { BestRumble, RumbleResult } from "@vca2/contracts";

/** The Course's best Rumble as the Course page shows it: "Record : 22 / 30", or "Record : bouclé" for a Clear. */
export const bestRumbleText = ({ correct, cleared, length }: BestRumble): string =>
  cleared ? "Record : bouclé" : `Record : ${correct} / ${length}`;

/** Whether this Rumble set the Course's best: the best changed with it, or there was none before. */
export const isNewBestRumble = ({
  bestBefore,
  bestAfter,
}: Pick<RumbleResult, "bestBefore" | "bestAfter">): boolean =>
  bestBefore === undefined ||
  bestBefore.correct !== bestAfter.correct ||
  bestBefore.cleared !== bestAfter.cleared;
