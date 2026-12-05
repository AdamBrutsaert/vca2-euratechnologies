import type { Html } from "@effect/ui/html";
import type { Face } from "@vca2/contracts";
import { flagUrl } from "@vca2/course/flags";
import type { MapId } from "@vca2/course/map";
import { DiagramView } from "./DiagramView.ts";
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
      return MapView(h, face.map as MapId, face.place, options);
    case "Text":
      return h.span.class("face-text").children(face.text);
    case "PeriodicTable":
      return PeriodicTableView(h, face.number, options);
    case "Diagram":
      return DiagramView(h, face.diagram, face.part, options);
  }
};
