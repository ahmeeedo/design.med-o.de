/**
 * The content MDX map: baseComponents (base.tsx) plus the blocks of long-form docs – tables, cards and grids. Guides use it; the area maps of patterns, foundations and components build on it (see base.tsx for the
 * convention). Code is highlighted at build time, as in base.tsx.
 *
 * Authoring, for copying into new pages:
 *
 *   A table: a Markdown table renders as StaticTable variant="content", with fixed column widths when its header
 *   row is one of the kinds in table-kind.ts (Element · Text style · Rule, Size · … · Use for, …). A cell that
 *   holds exactly one inline code (`bg-surface-default`) gets the code cell style, medo-table__cell--code: code
 *   type, one line – for one token name, ID or key. Write a list of several values as separate inline code (`gap-inline`, `gap-content`): it wraps
 *   on small screens, where a one-line code cell would squeeze the other columns.
 *
 *   Related pages: <Grid minItemSize="var(--medo-size-width-lg)"> with one <Card title subtitle href
 *   density="compact" /> per page.
 */
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import type { MDXComponents } from 'mdx/types';
import { Card, Code, Grid, StaticTable } from '@med-o/ui';
import { TABLE_COLUMNS, tableKind } from '../table-kind';
import { ScreenReaderKeys, ScreenReaderSetup } from '../screen-reader-tables';
import { baseComponents } from './base';

/** A table cell: one that holds only inline code shows it as a code cell, without the inline code chip. */
function cell(Tag: 'th' | 'td', extra: { scope?: 'col' } = {}) {
  function TableCell({ children }: { children?: ReactNode }) {
    const parts = Children.toArray(children).filter((part) => typeof part !== 'string' || part.trim() !== '');
    const only = parts.length === 1 ? parts[0] : undefined;
    if (isValidElement<{ children: string }>(only) && only.type === Code) {
      return (
        <Tag {...extra} className="medo-table__cell--code">
          {(only as ReactElement<{ children: string }>).props.children}
        </Tag>
      );
    }
    return <Tag {...extra}>{children}</Tag>;
  }
  return TableCell;
}

/** The text of a node, e.g. a header cell. */
function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return '';
}

/** The columns of a table of a known kind (table-kind.ts): the same widths on every page. */
export function TableColumns({ headers }: { headers: string[] }) {
  const kind = tableKind(headers);
  if (!kind) return null;
  return (
    <colgroup>
      {TABLE_COLUMNS[kind].map((width, index) => (
        <col key={index} style={{ inlineSize: `${width}%` }} />
      ))}
    </colgroup>
  );
}

/** A Markdown table: a content table, with the column widths of its kind when its header row names one. */
function ContentTable({ children }: { children?: ReactNode }) {
  const head = Children.toArray(children).find((child) => isValidElement(child) && child.type === 'thead') as ReactElement<{ children?: ReactNode }> | undefined;
  const row = Children.toArray(head?.props.children).find(isValidElement) as ReactElement<{ children?: ReactNode }> | undefined;
  const headers = Children.toArray(row?.props.children)
    .filter(isValidElement)
    .map((cell) => textOf(cell).trim());
  return (
    <StaticTable variant="content">
      <TableColumns headers={headers} />
      {children}
    </StaticTable>
  );
}

export const contentComponents: MDXComponents = {
  ...baseComponents,
  ScreenReaderSetup,
  ScreenReaderKeys,
  table: ContentTable,
  th: cell('th', { scope: 'col' }),
  td: cell('td'),
  Card,
  Grid,
};
