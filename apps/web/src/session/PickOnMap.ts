import { Mount, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { type MapId, maps, type PlaceMap } from "@vca2/course/map";
import { Effect, Queue, Schema, Stream } from "effect";
import { Icon } from "../components/Icon.ts";

/**
 * The pick on a map Game: a map the Learner pans and zooms, by touch, mouse,
 * buttons or keyboard, to pick a Place and confirm it. Once the feedback is
 * in, the map shows the correct Place, and the Learner's pick when it was wrong.
 */

export const PickOnMapProps = Schema.Struct({
  /** The ID of the map to pick on, such as `"world"`. */
  map: Schema.String,
  /** Whether a pick can no longer be confirmed, e.g. while it is sent. */
  locked: Schema.Boolean,
  /** Once the feedback is in: the Place asked for, and the one picked. */
  result: Schema.NullOr(Schema.Struct({ solution: Schema.String, picked: Schema.String })),
});
type PickOnMapProps = typeof PickOnMapProps.Type;

const View = Schema.Struct({
  /** The centre of the view, in map units. */
  cx: Schema.Number,
  cy: Schema.Number,
  /** 1 shows the whole width of the map. */
  zoom: Schema.Number,
});
type View = typeof View.Type;

export const PickOnMapModel = Schema.Struct({
  view: View,
  /** The map's size on screen, in CSS pixels: a guess until `measured`. */
  size: Schema.Struct({ width: Schema.Number, height: Schema.Number }),
  measured: Schema.Boolean,
  selected: Schema.NullOr(Schema.String),
  /** The Learner confirmed with no Place picked yet. */
  confirmedEmpty: Schema.Boolean,
});
type PickOnMapModel = typeof PickOnMapModel.Type;

export const PickOnMapMessage = UiSchema.TaggedEnum({
  ResizedMap: { width: Schema.Number, height: Schema.Number },
  DraggedMap: { dx: Schema.Number, dy: Schema.Number },
  ZoomedMap: { factor: Schema.Number, x: Schema.Number, y: Schema.Number },
  TappedMap: { place: Schema.NullOr(Schema.String) },
  ClickedPan: { dx: Schema.Number, dy: Schema.Number },
  ClickedZoom: { factor: Schema.Number },
  PressedMapKey: { key: Schema.String },
  ClickedConfirm: {},
});
type PickOnMapMessage = typeof PickOnMapMessage.Type;

export const PickOnMapEvents = UiSchema.TaggedEnum({
  /** The Learner confirmed the Place they picked: its code. */
  Picked: { place: Schema.String },
});

// ---------------------------------------------------------------------------
// Geometry, in map units
// ---------------------------------------------------------------------------

const mapOf = (props: PickOnMapProps): PlaceMap => maps[props.map as MapId];
const codesOf = (map: PlaceMap) => Object.keys(map.places);

/** How far in the Learner can zoom: further on the world than on a country. */
const maxZoomOf = (map: PlaceMap) => (map.shownWhole ? 16 : 40);
/**
 * Below this zoom, the world is too crowded for markers around tiny
 * countries. A country map has few tiny places, marked from the start.
 */
const markerZoomOf = (map: PlaceMap) => (map.shownWhole ? 1 : 3);
/** A Place narrower than this on screen gets a marker, so it can be seen and tapped. */
const markerBelowPx = 6;
/** Markers are 24px across, the smallest target WCAG 2.5.8 allows. */
const markerRadiusPx = 12;

const centre = (map: PlaceMap, code: string): readonly [number, number] => {
  const [x0, y0, x1, y1] = map.places[code]!.box;
  return [(x0 + x1) / 2, (y0 + y1) / 2];
};

/** The view's width and height in map units. */
const extent = (map: PlaceMap, { view, size }: PickOnMapModel) => {
  const width = map.width / view.zoom;
  return { width, height: (width * size.height) / Math.max(1, size.width) };
};

const pxPerUnit = (map: PlaceMap, model: PickOnMapModel) =>
  model.size.width / extent(map, model).width;

/** Keeps the zoom in range and the view over the map. */
const clamp = (map: PlaceMap, model: PickOnMapModel): PickOnMapModel => {
  const zoom = Math.min(maxZoomOf(map), Math.max(1, model.view.zoom));
  const clamped = { ...model, view: { ...model.view, zoom } };
  const { width, height } = extent(map, clamped);
  const within = (value: number, span: number, total: number) =>
    span >= total ? total / 2 : Math.min(total - span / 2, Math.max(span / 2, value));
  return {
    ...clamped,
    view: {
      zoom,
      cx: within(model.view.cx, width, map.width),
      cy: within(model.view.cy, height, map.height),
    },
  };
};

/** Zooms by `factor`, keeping the point (x, y) where it is on screen. */
const zoomAt = (map: PlaceMap, model: PickOnMapModel, factor: number, x: number, y: number) => {
  const zoom = Math.min(maxZoomOf(map), Math.max(1, model.view.zoom * factor));
  const actual = zoom / model.view.zoom;
  return clamp(map, {
    ...model,
    view: {
      zoom,
      cx: x - (x - model.view.cx) / actual,
      cy: y - (y - model.view.cy) / actual,
    },
  });
};

/** A view that shows the given Places with room around them. */
const fit = (
  map: PlaceMap,
  model: PickOnMapModel,
  shown: ReadonlyArray<string>,
): PickOnMapModel => {
  const boxes = shown.map((code) => map.places[code]?.box).filter((box) => box !== undefined);
  if (boxes.length === 0) return model;
  const x0 = Math.min(...boxes.map((box) => box[0]));
  const y0 = Math.min(...boxes.map((box) => box[1]));
  const x1 = Math.max(...boxes.map((box) => box[2]));
  const y1 = Math.max(...boxes.map((box) => box[3]));
  const aspect = model.size.height / Math.max(1, model.size.width);
  const width = Math.max(map.width / 10, (x1 - x0) * 1.6, ((y1 - y0) * 1.6) / aspect);
  return clamp(map, {
    ...model,
    view: { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, zoom: map.width / width },
  });
};

/** Pans the view, if needed, so the Place's centre is well inside it. */
const reveal = (map: PlaceMap, model: PickOnMapModel, code: string): PickOnMapModel => {
  const [x, y] = centre(map, code);
  const { width, height } = extent(map, model);
  const shift = (value: number, at: number, span: number) => {
    const margin = span * 0.3;
    if (value < at - span / 2 + margin) return value + span / 2 - margin;
    if (value > at + span / 2 - margin) return value - span / 2 + margin;
    return at;
  };
  return clamp(map, {
    ...model,
    view: {
      ...model.view,
      cx: shift(x, model.view.cx, width),
      cy: shift(y, model.view.cy, height),
    },
  });
};

/** The nearest Place in the direction (dx, dy) from `from`, for arrow keys. */
const neighbour = (map: PlaceMap, from: string, dx: number, dy: number): string | undefined => {
  const [fx, fy] = centre(map, from);
  let best: string | undefined;
  let bestScore = Infinity;
  for (const code of codesOf(map)) {
    if (code === from) continue;
    const [x, y] = centre(map, code);
    const along = (x - fx) * dx + (y - fy) * dy;
    const across = Math.abs((x - fx) * dy - (y - fy) * dx);
    if (along <= 0 || across > along * 2) continue;
    const score = along + across * 2;
    if (score < bestScore) {
      bestScore = score;
      best = code;
    }
  }
  return best;
};

/** The Place nearest the middle of the view, where arrow keys start. */
const nearestToCentre = (map: PlaceMap, { view }: PickOnMapModel): string => {
  const codes = codesOf(map);
  let best = codes[0]!;
  let bestDistance = Infinity;
  for (const code of codes) {
    const [x, y] = centre(map, code);
    const distance = Math.hypot(x - view.cx, y - view.cy);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = code;
    }
  }
  return best;
};

const arrows: Record<string, readonly [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

// ---------------------------------------------------------------------------
// Gestures
// ---------------------------------------------------------------------------

type Gesture =
  | { readonly _tag: "Resized"; readonly width: number; readonly height: number }
  | { readonly _tag: "Dragged"; readonly dx: number; readonly dy: number }
  | { readonly _tag: "Zoomed"; readonly factor: number; readonly x: number; readonly y: number }
  | { readonly _tag: "Tapped"; readonly place: string | null };

/** A pointer that moves further than this, in CSS pixels, drags rather than taps. */
const tapSlop = 8;

/**
 * Reports the map's size, and the Learner's drags, pinches, wheel turns and
 * taps, in map units.
 */
const TrackMapGestures = Mount.makeStream("TrackMapGestures", {}, (node: SVGSVGElement) =>
  Stream.callback<Gesture>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const send = (gesture: Gesture) => Queue.offerUnsafe(queue, gesture);
        const toMap = (clientX: number, clientY: number) => {
          const matrix = node.getScreenCTM();
          if (matrix === null) return null;
          return new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
        };
        const unitsPerPx = () => 1 / (node.getScreenCTM()?.a ?? 1);
        const pointers = new Map<number, { x: number; y: number }>();
        let start: { id: number; x: number; y: number } | null = null;
        let dragging = false;

        const down = (event: PointerEvent) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
          if (pointers.size === 1) {
            start = { id: event.pointerId, x: event.clientX, y: event.clientY };
            dragging = false;
          } else {
            dragging = true;
          }
        };
        const move = (event: PointerEvent) => {
          const previous = pointers.get(event.pointerId);
          if (previous === undefined) return;
          const current = { x: event.clientX, y: event.clientY };
          if (pointers.size === 2) {
            const [other] = [...pointers].filter(([id]) => id !== event.pointerId);
            const [, fixed] = other!;
            const before = Math.hypot(previous.x - fixed.x, previous.y - fixed.y);
            const after = Math.hypot(current.x - fixed.x, current.y - fixed.y);
            const middle = toMap((current.x + fixed.x) / 2, (current.y + fixed.y) / 2);
            pointers.set(event.pointerId, current);
            const scale = unitsPerPx();
            send({
              _tag: "Dragged",
              dx: (-(current.x - previous.x) / 2) * scale,
              dy: (-(current.y - previous.y) / 2) * scale,
            });
            if (before > 0 && middle !== null) {
              send({ _tag: "Zoomed", factor: after / before, x: middle.x, y: middle.y });
            }
            return;
          }
          pointers.set(event.pointerId, current);
          if (start === null) return;
          if (!dragging && Math.hypot(current.x - start.x, current.y - start.y) > tapSlop) {
            dragging = true;
            node.setPointerCapture(event.pointerId);
          }
          if (dragging) {
            const scale = unitsPerPx();
            send({
              _tag: "Dragged",
              dx: -(current.x - previous.x) * scale,
              dy: -(current.y - previous.y) * scale,
            });
          }
        };
        const up = (event: PointerEvent) => {
          if (!pointers.delete(event.pointerId)) return;
          if (pointers.size > 0 || dragging || start?.id !== event.pointerId) return;
          start = null;
          const hit = document.elementFromPoint(event.clientX, event.clientY);
          const place = hit?.closest("[data-code]")?.getAttribute("data-code") ?? null;
          send({ _tag: "Tapped", place });
        };
        const cancel = (event: PointerEvent) => {
          pointers.delete(event.pointerId);
          start = null;
        };
        const wheel = (event: WheelEvent) => {
          event.preventDefault();
          const lines = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1;
          const at = toMap(event.clientX, event.clientY);
          if (at === null) return;
          send({
            _tag: "Zoomed",
            factor: Math.exp((-event.deltaY * lines) / 300),
            x: at.x,
            y: at.y,
          });
        };
        const resize = new ResizeObserver(([entry]) => {
          if (entry === undefined) return;
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) send({ _tag: "Resized", width, height });
        });

        node.addEventListener("pointerdown", down);
        node.addEventListener("pointermove", move);
        node.addEventListener("pointerup", up);
        node.addEventListener("pointercancel", cancel);
        node.addEventListener("wheel", wheel, { passive: false });
        resize.observe(node);
        return () => {
          node.removeEventListener("pointerdown", down);
          node.removeEventListener("pointermove", move);
          node.removeEventListener("pointerup", up);
          node.removeEventListener("pointercancel", cancel);
          node.removeEventListener("wheel", wheel);
          resize.disconnect();
        };
      }),
      (stop) => Effect.sync(stop),
    ),
  ),
);

const toMessage = (gesture: Gesture): PickOnMapMessage => {
  switch (gesture._tag) {
    case "Resized":
      return PickOnMapMessage.ResizedMap({ width: gesture.width, height: gesture.height });
    case "Dragged":
      return PickOnMapMessage.DraggedMap({ dx: gesture.dx, dy: gesture.dy });
    case "Zoomed":
      return PickOnMapMessage.ZoomedMap({ factor: gesture.factor, x: gesture.x, y: gesture.y });
    case "Tapped":
      return PickOnMapMessage.TappedMap({ place: gesture.place });
  }
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const hintId = "pick-on-map-hint";
const round = (value: number) => String(Math.round(value * 100) / 100);

/** Whether a pick can be made right now. */
const canPick = (props: PickOnMapProps) => !props.locked && props.result === null;

const initialModel = (props: PickOnMapProps): PickOnMapModel => {
  const map = mapOf(props);
  const model: PickOnMapModel = {
    view: { cx: map.width / 2, cy: map.height / 2, zoom: 1 },
    size: { width: 400, height: 300 },
    measured: false,
    selected: null,
    confirmedEmpty: false,
  };
  return props.result === null
    ? clamp(map, model)
    : fit(map, model, [props.result.solution, props.result.picked]);
};

export const PickOnMap = Html.component({
  name: "PickOnMap",
  props: PickOnMapProps,
  model: PickOnMapModel,
  message: PickOnMapMessage,
  events: PickOnMapEvents,
}).make({
  init: ($) => initialModel($.props),
  update: {
    ResizedMap: ($, size) => {
      const map = mapOf($.props);
      const resized = clamp(map, { ...$.model, size, measured: true });
      const { result } = $.props;
      // Once the real shape is known, the feedback view is fitted again to it.
      return !$.model.measured && result !== null
        ? fit(map, resized, [result.solution, result.picked])
        : resized;
    },
    DraggedMap: ($, { dx, dy }) =>
      clamp(mapOf($.props), {
        ...$.model,
        view: { ...$.model.view, cx: $.model.view.cx + dx, cy: $.model.view.cy + dy },
      }),
    ZoomedMap: ($, { factor, x, y }) => zoomAt(mapOf($.props), $.model, factor, x, y),
    TappedMap: ($, { place }) =>
      place === null || !canPick($.props)
        ? $.model
        : { ...$.model, selected: place, confirmedEmpty: false },
    ClickedPan: ($, { dx, dy }) => {
      const map = mapOf($.props);
      const { width, height } = extent(map, $.model);
      const view = $.model.view;
      return clamp(map, {
        ...$.model,
        view: { ...view, cx: view.cx + (dx * width) / 3, cy: view.cy + (dy * height) / 3 },
      });
    },
    ClickedZoom: ($, { factor }) =>
      zoomAt(mapOf($.props), $.model, factor, $.model.view.cx, $.model.view.cy),
    PressedMapKey: ($, { key }) => {
      const map = mapOf($.props);
      const model = $.model;
      const arrow = arrows[key];
      if (arrow !== undefined && canPick($.props)) {
        const next =
          model.selected === null
            ? nearestToCentre(map, model)
            : (neighbour(map, model.selected, ...arrow) ?? model.selected);
        return reveal(map, { ...model, selected: next, confirmedEmpty: false }, next);
      }
      if (key === "+" || key === "=" || key === "-") {
        const factor = key === "-" ? 0.5 : 2;
        const [x, y] =
          model.selected === null ? [model.view.cx, model.view.cy] : centre(map, model.selected);
        return zoomAt(map, model, factor, x, y);
      }
      if ((key !== "Enter" && key !== " ") || !canPick($.props)) return model;
      return model.selected === null
        ? { ...model, confirmedEmpty: true }
        : $.emit(PickOnMapEvents.Picked({ place: model.selected }));
    },
    ClickedConfirm: ($) => {
      const model = $.model;
      if (!canPick($.props)) return model;
      return model.selected === null
        ? { ...model, confirmedEmpty: true }
        : $.emit(PickOnMapEvents.Picked({ place: model.selected }));
    },
  },
  view: (h, model) => {
    const props = h.props;
    const { result } = props;
    const map = mapOf(props);
    const codes = codesOf(map);
    const { width, height } = extent(map, model);
    const scale = pxPerUnit(map, model);
    const x0 = model.view.cx - width / 2;
    const y0 = model.view.cy - height / 2;
    const stateOf = (code: string) =>
      result !== null
        ? code === result.solution
          ? "correct"
          : code === result.picked
            ? "wrong"
            : undefined
        : code === model.selected
          ? "selected"
          : undefined;
    const kindOf = (code: string) => map.places[code]!.kind;
    const tiny = (code: string) =>
      kindOf(code) !== "river" && Math.sqrt(map.places[code]!.area) * scale < markerBelowPx;
    const inView = (code: string) => {
      const [x, y] = centre(map, code);
      return x > x0 && x < x0 + width && y > y0 && y < y0 + height;
    };
    const marked = codes.filter(
      (code) =>
        tiny(code) &&
        inView(code) &&
        (stateOf(code) !== undefined || (model.view.zoom >= markerZoomOf(map) && result === null)),
    );
    const place = (code: string) =>
      h.use
        .key(code)
        .class("map-country")
        .attrs({
          href: `${map.url}#${code}`,
          "data-code": code,
          "data-state": stateOf(code),
          "data-kind": kindOf(code),
          // A river is a line: about 3px wide, 4px once picked, whatever the zoom.
          ...(kindOf(code) === "river"
            ? { "stroke-width": round((stateOf(code) === undefined ? 3 : 4) / scale) }
            : {}),
        });
    // A wide, invisible line along each river, so it can be tapped.
    const riverHit = (code: string) =>
      h.use
        .key(`hit-${code}`)
        .class("map-hit")
        .attrs({
          href: `${map.url}#${code}`,
          "data-code": code,
          "stroke-width": round(24 / scale),
        });
    // Seas lie under the land; the rest on it, Places with a state last so
    // their outline isn't hidden under their neighbours'.
    const seas = codes.filter((code) => kindOf(code) === "sea");
    const onLand = codes.filter((code) => kindOf(code) !== "sea" && kindOf(code) !== "river");
    const rivers = codes.filter((code) => kindOf(code) === "river");
    const plain = (codes: ReadonlyArray<string>) =>
      codes.filter((code) => stateOf(code) === undefined);
    const stated = (codes: ReadonlyArray<string>) =>
      codes.filter((code) => stateOf(code) !== undefined);

    return h.div.class("map-picker").children(
      h.svg
        .class("map-canvas")
        .attrs({
          viewBox: [x0, y0, width, height].map(round).join(" "),
          preserveAspectRatio: "xMidYMid meet",
          tabindex: "0",
          role: "application",
          "aria-label": map.title,
          "aria-describedby": hintId,
        })
        .onMount(TrackMapGestures().pipe(Mount.map(toMessage)))
        .on(
          "keydown",
          ({ key, ctrl, meta, alt }) =>
            !ctrl && !meta && !alt && (key in arrows || ["+", "=", "-", "Enter", " "].includes(key))
              ? PickOnMapMessage.PressedMapKey({ key })
              : undefined,
          { preventDefault: true },
        )
        .children(
          h.g.attrs({ "aria-hidden": "true", "stroke-width": round(0.75 / scale) }).children(
            ...plain(seas).map(place),
            ...stated(seas).map(place),
            h.use.class("map-land").attrs({ href: `${map.url}#land` }),
            h.use.class("map-frame").attrs({ href: `${map.url}#frames` }),
            ...plain(onLand).map(place),
            ...stated(onLand).map(place),
            ...rivers.map(riverHit),
            ...plain(rivers).map(place),
            ...stated(rivers).map(place),
            ...marked.map((code) => {
              const [cx, cy] = centre(map, code);
              return h.circle
                .key(`marker-${code}`)
                .class("map-pick-marker")
                .attrs({
                  "data-code": code,
                  "data-state": stateOf(code),
                  cx: round(cx),
                  cy: round(cy),
                  r: round(markerRadiusPx / scale),
                });
            }),
          ),
        ),
      h.div.class("map-toolbar").children(
        h.div
          .class("map-toolbar-group")
          .attrs({ role: "group", "aria-label": "Déplacer la carte" })
          .children(
            panButton(h, "Voir plus à gauche", "arrow-left", -1, 0),
            panButton(h, "Voir plus haut", "arrow-up", 0, -1),
            panButton(h, "Voir plus bas", "arrow-down", 0, 1),
            panButton(h, "Voir plus à droite", "arrow-right", 1, 0),
          ),
        h.div
          .class("map-toolbar-group")
          .attrs({ role: "group", "aria-label": "Zoom" })
          .children(
            h.button
              .class("icon-button map-button")
              .attrs({ type: "button", "aria-label": "Dézoomer" })
              .attr("aria-disabled", model.view.zoom <= 1 ? "true" : undefined)
              .on("click", PickOnMapMessage.ClickedZoom({ factor: 0.5 }))
              .children(Icon(h, "minus")),
            h.button
              .class("icon-button map-button")
              .attrs({ type: "button", "aria-label": "Zoomer" })
              .attr("aria-disabled", model.view.zoom >= maxZoomOf(map) ? "true" : undefined)
              .on("click", PickOnMapMessage.ClickedZoom({ factor: 2 }))
              .children(Icon(h, "plus")),
          ),
      ),
      result === null
        ? h.p
            .class("map-hint")
            .attr("id", hintId)
            .children(
              "Touche un lieu pour le choisir, puis valide. Zoome pour les plus petits. ",
              h.span
                .class("map-hint-keys")
                .children(
                  "Au clavier : flèches pour choisir, + et − pour zoomer, Entrée pour valider.",
                ),
            )
        : h.ul
            .class("map-legend")
            .attr("id", hintId)
            .children(
              h.li.attr("data-state", "correct").children("Bonne réponse"),
              result.picked !== result.solution &&
                h.li.attr("data-state", "wrong").children("Ta réponse"),
            ),
      result === null &&
        h.div.class("map-confirm").children(
          h.button
            .class("button button-primary")
            .attrs({ type: "button", "aria-disabled": props.locked ? "true" : undefined })
            .on("click", PickOnMapMessage.ClickedConfirm())
            .children("Valider"),
          // Rendered before it has text, so screen readers announce what lands in it.
          h.p
            .class("map-confirm-note")
            .attr("role", "status")
            .children(model.confirmedEmpty && "Choisis d’abord un lieu sur la carte."),
        ),
    );
  },
});

const panButton = (
  h: Html.H<PickOnMapMessage>,
  label: string,
  icon: "arrow-left" | "arrow-up" | "arrow-down" | "arrow-right",
  dx: number,
  dy: number,
) =>
  h.button
    .class("icon-button map-button")
    .attrs({ type: "button", "aria-label": label })
    .on("click", PickOnMapMessage.ClickedPan({ dx, dy }))
    .children(Icon(h, icon));
