import type { CountryCode } from "./index.ts";

/**
 * The URL of a country's flag image. Vite turns this pattern into one asset
 * per file in `flags/`, so only the web app imports this module.
 */
export const flagUrl = (code: CountryCode): string => {
  const file = code.toLowerCase();
  return new URL(`../flags/${file}.svg`, import.meta.url).href;
};
