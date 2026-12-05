import type { Html } from "@effect/ui/html";
import { type Diagram, diagramPart, diagrams } from "@vca2/course/diagrams";

/**
 * A diagram from the Course package, such as the human body: its outline,
 * its parts and its text. `stateOf` marks a part, e.g. highlighted or picked,
 * and `onTap`, when given, makes each part a tap target.
 */
export const diagramShapes = <M>(
  h: Html.H<M>,
  diagram: Diagram,
  stateOf: (part: string) => string | undefined,
  onTap?: (part: string) => M,
) => [
  ...diagram.decor.map((d, index) =>
    h.path.key(`decor-${index}`).class("diagram-decor").attr("d", d),
  ),
  diagram.lines !== undefined &&
    h.path.key("lines").class("diagram-lines").attr("d", diagram.lines),
  ...diagram.parts.map((part) => {
    const group = h.g
      .key(part.id)
      .class("diagram-part")
      .attrs({ "data-part": part.id, "data-state": stateOf(part.id) });
    const [cx, cy] = part.anchor;
    return (onTap === undefined ? group : group.on("click", onTap(part.id))).children(
      // A bigger, invisible target around a part too small to tap.
      part.hitRadius !== undefined &&
        h.circle
          .class("diagram-hit")
          .attrs({ cx: String(cx), cy: String(cy), r: String(part.hitRadius) }),
      ...part.shapes.map((d, index) => h.path.key(String(index)).attr("d", d)),
    );
  }),
  ...(diagram.texts ?? []).map((text, index) =>
    h.svgText
      .key(`text-${index}`)
      .class("diagram-text")
      .attrs({
        x: String(text.x),
        y: String(text.y),
        "font-size": String(text.size ?? 10),
        "text-anchor": text.align ?? "middle",
      })
      .children(text.text),
  ),
];

/** What a highlighted part is called, in words: "Schéma du squelette humain : Fémur". */
export const diagramLabel = (diagram: string, part: string): string => {
  const title = diagrams[diagram]?.title ?? "Schéma";
  const label = diagramPart(diagram, part)?.label;
  return label === undefined ? title : `${title} : ${label}`;
};

/**
 * A small diagram with one part highlighted. Its label names the part:
 * a diagram is shown once its part is no longer being asked.
 */
export const DiagramView = <M>(
  h: Html.H<M>,
  diagramId: string,
  part: string,
  options: { readonly alt: string },
) => {
  const diagram = diagrams[diagramId];
  if (diagram === undefined) return null;
  return h.svg
    .class("diagram")
    .attrs({
      viewBox: `0 0 ${diagram.width} ${diagram.height}`,
      role: "img",
      "aria-label": options.alt === "" ? diagramLabel(diagramId, part) : options.alt,
      "data-diagram": diagram.id,
    })
    .children(
      ...diagramShapes(h, diagram, (candidate) => (candidate === part ? "highlight" : undefined)),
    );
};
