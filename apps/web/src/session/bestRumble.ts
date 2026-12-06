import type { BestRumble } from "@vca2/contracts";

/** The Course's best Rumble as the Course page shows it: "Record : 22 / 30", or "Record : bouclé" for a Clear. */
export const bestRumbleText = ({ correct, cleared, length }: BestRumble): string =>
  cleared ? "Record : bouclé" : `Record : ${correct} / ${length}`;
