import type { Html } from "@effect/ui/html";
import { highlightView, type MapId, maps } from "@vca2/course/map";

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * A map with one Place highlighted, and circled when it is too small to see.
 * A country map is shown whole; the world maps are zoomed in on the Place.
 * The shapes come from the map's sprite, so they are downloaded once and
 * shared by every map on screen.
 *
 * `alt` names the image; leave it empty when the text beside it says the
 * same, and never name the Place while it is being asked.
 */
export const MapView = <M>(
  h: Html.H<M>,
  mapId: MapId,
  place: string,
  options: { readonly alt: string },
) => {
  const map = maps[mapId];
  const { viewBox, copies, marker } = highlightView(mapId, place);
  const [, , width] = viewBox;
  // Borders about 1px wide whatever the zoom, on a map about 400px wide.
  const border = String(round(width / 400));
  const kind = map.places[place]?.kind;
  const layer = (id: string, className: string, x: number) =>
    h.use
      .class(className)
      .attrs({ href: `${map.url}#${id}`, x: String(x), "stroke-width": border });
  return h.svg
    .class("map")
    .attrs({
      viewBox: viewBox.map((value) => String(round(value))).join(" "),
      // A whole map keeps its insets in view; a zoomed one fills the frame.
      preserveAspectRatio: map.shownWhole ? "xMidYMid meet" : "xMidYMid slice",
      ...(options.alt === ""
        ? { "aria-hidden": "true" }
        : { role: "img", "aria-label": options.alt }),
    })
    .children(
      ...copies.flatMap((x) => [
        layer("land", "map-land", x),
        layer("frames", "map-frame", x),
        ...(map.placesAreLand ? [layer("places", "map-land", x)] : []),
      ]),
      ...copies.map((x) =>
        layer(place, "map-highlight", x)
          .attr("data-kind", kind)
          // A river is a line, drawn about 3px wide.
          .attr("stroke-width", kind === "river" ? String(round((width / 400) * 3)) : border),
      ),
      marker !== null &&
        h.circle.class("map-marker").attrs({
          cx: String(round(marker.cx)),
          cy: String(round(marker.cy)),
          r: String(round(marker.r)),
        }),
    );
};
