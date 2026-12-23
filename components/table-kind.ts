/**
 * The kinds of tables the docs pages repeat, told by their header row, and the column widths of each kind in
 * percent. With them the same table has the same columns on every page, whatever its cells hold; a table of no kind
 * keeps the widths the browser gives it. Plain TypeScript, so the content check can load it without a build.
 */
export type TableKind = 'content' | 'keyboard' | 'styling-3' | 'styling-4' | 'sizes' | 'spacing' | 'parts' | 'classes' | 'props';

export const TABLE_COLUMNS: Record<TableKind, number[]> = {
  /** Element · Text style · Rule */
  content: [20, 20, 60],
  /** Key · Action */
  keyboard: [30, 70],
  /** Element · Property · Token */
  'styling-3': [30, 30, 40],
  /** Element · Property · px / rem · Token, and Element · Font size · Font weight · Token */
  'styling-4': [25, 25, 15, 35],
  /** Size · Measure · Use for – any three columns that end with "Use for" */
  sizes: [15, 25, 60],
  /** Element · Distance · Token */
  spacing: [40, 30, 30],
  /** Part · What it is · Import */
  parts: [25, 55, 20],
  /** Class or State · what it is */
  classes: [30, 70],
  /** Prop, Argument or Field · Type · Description */
  props: [22, 33, 45],
};

export function tableKind(headers: string[]): TableKind | undefined {
  const [first] = headers;
  const last = headers[headers.length - 1];
  if (headers.length === 2) {
    if (first === 'Class' || first === 'State') return 'classes';
    return first === 'Key' && last === 'Action' ? 'keyboard' : undefined;
  }
  if (headers.length === 3) {
    if (first === 'Part' && last === 'Import') return 'parts';
    if (headers[1] === 'Type' && last === 'Description') return 'props';
    if (last === 'Use for') return 'sizes';
    if (first !== 'Element') return undefined;
    if (last === 'Rule') return 'content';
    if (last === 'Token') return headers[1] === 'Distance' ? 'spacing' : 'styling-3';
    return undefined;
  }
  if (headers.length === 4) return first === 'Element' && last === 'Token' ? 'styling-4' : undefined;
  return undefined;
}
