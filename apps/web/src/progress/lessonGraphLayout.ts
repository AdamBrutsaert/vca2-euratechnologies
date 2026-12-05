/** What the layout needs of a Lesson: its ID and its Prerequisites. */
export interface LessonNode {
  readonly lessonId: string;
  readonly prerequisites: ReadonlyArray<string>;
}

/** Where one Lesson sits: `column` may fall between two, to center it over what follows it. */
export interface PlacedLesson {
  readonly lessonId: string;
  readonly column: number;
  readonly row: number;
}

/** A Prerequisite drawn as a line down to the Lesson it opens. */
export interface LessonEdge {
  readonly from: string;
  readonly to: string;
}

export interface LessonGraphLayout {
  /** In the order given, which is Course order. */
  readonly lessons: ReadonlyArray<PlacedLesson>;
  readonly edges: ReadonlyArray<LessonEdge>;
  /** The width, in columns, from the first column to the last. */
  readonly columns: number;
  readonly rows: number;
}

/** The space left between two graphs that share no Prerequisite, in columns. */
const graphGap = 0.5;

/**
 * Lays the Course's graph of Prerequisites out top to bottom. A Lesson sits
 * one row below its deepest Prerequisite, and right under it, so each Lesson
 * hangs from that one like a tree: a Lesson that opens nothing takes the next
 * free column, and one that does is centered over the Lessons hanging from
 * it. Graphs that share no Prerequisite sit side by side, in Course order.
 */
export const layOutLessonGraph = (nodes: ReadonlyArray<LessonNode>): LessonGraphLayout => {
  const order = new Map(nodes.map((node, index) => [node.lessonId, index]));
  const prerequisitesOf = (node: LessonNode) =>
    node.prerequisites.filter((id) => order.has(id) && id !== node.lessonId);
  const byId = new Map(nodes.map((node) => [node.lessonId, node]));

  const rows = new Map<string, number>();
  const rowOf = (id: string, visiting: Set<string> = new Set()): number => {
    const known = rows.get(id);
    if (known !== undefined) return known;
    // A cycle is an authoring mistake: break it rather than loop.
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const prerequisites = prerequisitesOf(byId.get(id)!);
    const row =
      prerequisites.length === 0
        ? 0
        : 1 + Math.max(...prerequisites.map((other) => rowOf(other, visiting)));
    visiting.delete(id);
    rows.set(id, row);
    return row;
  };
  for (const node of nodes) rowOf(node.lessonId);

  // The Prerequisite a Lesson hangs from: its deepest, the first in Course order on a tie.
  const hangsFrom = new Map<string, string>();
  const hanging = new Map<string, Array<string>>(nodes.map((node) => [node.lessonId, []]));
  for (const node of nodes) {
    let from: string | undefined;
    for (const id of prerequisitesOf(node)) {
      if (rows.get(id)! >= rows.get(node.lessonId)!) continue;
      if (from === undefined || rows.get(id)! > rows.get(from)!) from = id;
    }
    if (from !== undefined) {
      hangsFrom.set(node.lessonId, from);
      hanging.get(from)!.push(node.lessonId);
    }
  }

  // Graphs that share a Prerequisite stay together, even when they don't hang from one Lesson:
  // each Lesson points towards the first Lesson of its graph.
  const graphs = new Map<string, string>(nodes.map((node) => [node.lessonId, node.lessonId]));
  const graphOf = (id: string): string => {
    const up = graphs.get(id)!;
    if (up === id) return id;
    const top = graphOf(up);
    graphs.set(id, top);
    return top;
  };
  for (const node of nodes) {
    for (const id of prerequisitesOf(node)) {
      const [earlier, later] = [graphOf(node.lessonId), graphOf(id)].sort(
        (a, b) => order.get(a)! - order.get(b)!,
      );
      // Each graph is named by its first Lesson in Course order, so graphs keep that order.
      if (earlier !== later) graphs.set(later!, earlier!);
    }
  }
  const roots = new Map<string, Array<string>>();
  for (const node of nodes) {
    if (hangsFrom.has(node.lessonId)) continue;
    const graph = graphOf(node.lessonId);
    roots.set(graph, [...(roots.get(graph) ?? []), node.lessonId]);
  }

  const columns = new Map<string, number>();
  let next = 0;
  const place = (id: string): number => {
    const below = hanging.get(id)!;
    const column =
      below.length === 0
        ? next++
        : (() => {
            const belowColumns = below.map(place);
            return (belowColumns[0]! + belowColumns[belowColumns.length - 1]!) / 2;
          })();
    columns.set(id, column);
    return column;
  };
  let first = true;
  for (const graphRoots of roots.values()) {
    if (!first) next += graphGap;
    first = false;
    for (const root of graphRoots) place(root);
  }

  return {
    lessons: nodes.map((node) => ({
      lessonId: node.lessonId,
      column: columns.get(node.lessonId)!,
      row: rows.get(node.lessonId)!,
    })),
    edges: nodes.flatMap((node) =>
      prerequisitesOf(node).map((from) => ({ from, to: node.lessonId })),
    ),
    columns: next,
    rows: nodes.length === 0 ? 0 : Math.max(...rows.values()) + 1,
  };
};
