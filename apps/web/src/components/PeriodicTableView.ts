import type { Html } from "@effect/ui/html";
import { type Element, elements } from "@vca2/course/elements";

/**
 * The periodic table's layout, from the Science Course's elements: rows 1 to
 * 7 are the periods, columns 1 to 18 the groups. The lanthanides and
 * actinides sit in rows 9 and 10, under a gap, from column 3.
 */

export interface Cell {
  readonly element: Element;
  readonly row: number;
  readonly column: number;
}

/** Lanthanum and actinium, the first element of each row below the table. */
const firstBelow: Readonly<Record<number, number>> = { 6: 57, 7: 89 };

const cellFor = (element: Element): Cell =>
  element.group !== undefined
    ? { element, row: element.period, column: element.group }
    : {
        element,
        row: element.period + 3,
        column: element.number - firstBelow[element.period]! + 3,
      };

/** Every cell, by atomic number. */
export const cells: ReadonlyArray<Cell> = elements.lessons
  .flatMap((lesson) => lesson.elements)
  .map(cellFor)
  .sort((a, b) => a.element.number - b.element.number);

const byNumber = new Map(cells.map((cell) => [cell.element.number, cell]));

export const cellOf = (number: number): Cell | undefined => byNumber.get(number);

export const columnCount = 18;

/**
 * Where a cell is, in words that don't name its element: "période 4,
 * groupe 8", or "ligne des lanthanides, 3e case".
 */
export const placeLabel = (number: number): string => {
  const cell = cellOf(number);
  if (cell === undefined) return "";
  const { element, column } = cell;
  if (element.group !== undefined) return `période ${element.period}, groupe ${element.group}`;
  const position = column - 2;
  const row = element.period === 6 ? "lanthanides" : "actinides";
  return `ligne des ${row}, ${position}${position === 1 ? "re" : "e"} case`;
};

/** Places a cell in a CSS grid, after `labels` rows and columns of labels. */
export const gridPlace = ({ row, column }: Cell, labels = 0) =>
  `grid-row:${row + labels};grid-column:${column + labels}`;

/**
 * A small periodic table with one element's cell highlighted. Its label
 * names the place in words: the element is never the thing being asked.
 */
export const PeriodicTableView = <M>(
  h: Html.H<M>,
  number: number,
  options: { readonly alt: string },
) =>
  h.div
    .class("ptable-mini")
    .attrs({ role: "img", "aria-label": options.alt === "" ? placeLabel(number) : options.alt })
    .children(
      ...cells.map((cell) =>
        h.span
          .key(cell.element.symbol)
          .class("ptable-mini-cell")
          .attrs({
            style: gridPlace(cell),
            "data-state": cell.element.number === number ? "highlight" : undefined,
          }),
      ),
    );
