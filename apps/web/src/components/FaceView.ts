import type { Html } from "@effect/ui/html";
import type { Face } from "@vca2/contracts";
import { flagUrl } from "@vca2/course/flags";
import { MapView } from "./MapView.ts";
import { PeriodicTableView } from "./PeriodicTableView.ts";

/**
 * Shows a Face. The `alt` of a flag or a map is the caller's: naming the
 * country would give the answer away while it is being asked.
 */
export const FaceView = <M>(h: Html.H<M>, face: Face, options: { readonly alt: string }) => {
  switch (face._tag) {
    case "Flag":
      return h.img.class("flag").attrs({
        src: flagUrl(face.countryCode),
        alt: options.alt,
        width: "640",
        height: "480",
        decoding: "async",
      });
    case "Map":
      return MapView(h, face.countryCode, options);
    case "Text":
      return h.span.class("face-text").children(face.text);
    case "Languages":
      return h.span.class("face-text").children(languageList(face.names, "conjunction"));
    case "PeriodicTable":
      return PeriodicTableView(h, face.number, options);
  }
};

/**
 * Names a country's languages in one French phrase: "allemand, français et
 * italien", or with "ou" when any of them is a right answer.
 */
export const languageList = (
  names: ReadonlyArray<string>,
  type: "conjunction" | "disjunction",
): string => new Intl.ListFormat("fr", { type }).format(names);
