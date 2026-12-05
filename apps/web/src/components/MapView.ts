import type { Html } from "@effect/ui/html";
import { highlightView, worldMapUrl } from "@vca2/course/map";

const round = (value: number) => String(Math.round(value * 10) / 10);

/**
 * A part of the world map with one country highlighted, and circled when it
 * is too small to see. The shapes come from the map sprite, so they are
 * downloaded once and shared by every map on screen.
 *
 * `alt` names the image; leave it empty when the text beside it says the
 * same, and never name the country while it is being asked.
 */
export const MapView = <M>(
  h: Html.H<M>,
  countryCode: string,
  options: { readonly alt: string },
) => {
  const { viewBox, copies, marker } = highlightView(countryCode);
  const [, , width] = viewBox;
  // Borders about 1px wide whatever the zoom, on a map about 400px wide.
  const border = round(width / 400);
  return h.svg
    .class("map")
    .attrs({
      viewBox: viewBox.map(round).join(" "),
      preserveAspectRatio: "xMidYMid slice",
      ...(options.alt === ""
        ? { "aria-hidden": "true" }
        : { role: "img", "aria-label": options.alt }),
    })
    .children(
      ...copies.map((x) =>
        h.use
          .class("map-land")
          .attrs({ href: `${worldMapUrl}#world`, x: String(x), "stroke-width": border }),
      ),
      ...copies.map((x) =>
        h.use
          .class("map-highlight")
          .attrs({ href: `${worldMapUrl}#${countryCode}`, x: String(x), "stroke-width": border }),
      ),
      marker !== null &&
        h.circle.class("map-marker").attrs({
          cx: round(marker.cx),
          cy: round(marker.cy),
          r: round(marker.r),
          "stroke-width": round(width / 130),
        }),
    );
};
