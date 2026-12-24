/**
 * The Bulk Action Bar on its docs page: the Playground stage and the examples of the MDX. The bar takes its actions
 * as objects with handlers and icons and needs a selection to show, so the compositions live here on the client. The
 * Playground passes the control values by name (`variant`, `actions`).
 * The bar is fixed to the viewport. Here every bar sits in a box with layout containment, which is the containing
 * block of its fixed children: the bar stays inside the frame of its example and never covers the page.
 */
'use client';

import { useState, type CSSProperties } from 'react';
import type { Selection } from 'react-aria-components';
import { Archive, Download, FolderInput, ListPlus, Mail, Merge, Share2, Tag, Trash2, UserMinus } from 'lucide-react';
import { BulkActionBar, type BulkAction } from '@med-o/ui/bulk-action-bar';
import { Checkbox } from '@med-o/ui/checkbox';
import { ListRow, ListView } from '@med-o/ui/list-view';

type Variant = 'auto' | 'desktop' | 'mobile';

/** The examples run no action: nothing is exported or deleted here. */
const run = () => undefined;

/** Keeps the fixed bar inside: as wide as the frame allows, and a bar wider than the box is cut, not the page scrolled. */
const STAGE: CSSProperties = { contain: 'layout', flex: 'auto', minInlineSize: 0, overflowX: 'clip' };

const invoices = [
  { id: '2041', title: 'Invoice 2041', text: 'Harbor Dental, $1,240.00' },
  { id: '2042', title: 'Invoice 2042', text: 'Northwind Studio, $380.00' },
  { id: '2043', title: 'Invoice 2043', text: 'Maple Street Clinic, $2,915.50' },
  { id: '2044', title: 'Invoice 2044', text: 'Blue Door Bakery, $96.00' },
];

const ACTIONS: Record<string, BulkAction[]> = {
  three: [
    { label: 'Export', onAction: run, icon: <Download /> },
    { label: 'Archive', onAction: run, icon: <Archive /> },
    { label: 'Delete', onAction: run, variant: 'danger', icon: <Trash2 /> },
  ],
  'five - overflow': [
    { label: 'Export', onAction: run, icon: <Download /> },
    { label: 'Archive', onAction: run, icon: <Archive /> },
    { label: 'Move', onAction: run, icon: <FolderInput /> },
    { label: 'Add label', onAction: run, icon: <Tag /> },
    { label: 'Delete', onAction: run, variant: 'danger', icon: <Trash2 /> },
  ],
};

/** A list of invoices with three of them selected. Selecting rows changes the count; × or Esc clears the selection. */
export function BulkActionBarPlayground({ variant = 'auto', actions = 'three' }: { variant?: Variant; actions?: string }) {
  const [selected, setSelected] = useState<Selection>(new Set(['2041', '2042', '2043']));
  const count = selected === 'all' ? invoices.length : selected.size;
  return (
    // The space below the list is where the bar floats, so it never covers a row.
    <div style={{ ...STAGE, maxInlineSize: 'var(--medo-size-width-4xl)', paddingBlockEnd: 'var(--medo-space-20)' }}>
      <ListView
        aria-label="Invoices"
        variant="card"
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        items={invoices}
      >
        {(invoice) => <ListRow id={invoice.id} title={invoice.title} description={invoice.text} />}
      </ListView>
      <BulkActionBar variant={variant} count={count} onClear={() => setSelected(new Set())} actions={ACTIONS[actions] ?? ACTIONS.three} />
    </div>
  );
}

interface ExampleProps {
  variant?: Variant;
  /** How many objects the example selects. */
  count: number;
  /** The objects, for the labels: “files”. Every example on the page has its own, so every control has its own name. */
  objects: string;
  actions: BulkAction[];
}

/**
 * One bar with the checkbox that selects its objects. The checkbox stands for the list: it brings the bar back after
 * × or Esc, and focus returns to it. With `variant="mobile"` the box is as narrow as a small screen, so the bar has an edge to sit on.
 */
function BulkBarExample({ variant = 'auto', count, objects, actions }: ExampleProps) {
  const [isSelected, setSelected] = useState(true);
  const screen: CSSProperties =
    variant === 'mobile'
      ? {
          maxInlineSize: 'var(--medo-size-width-xl)',
          minBlockSize: 'calc(var(--medo-space-24) + var(--medo-space-12))',
          overflowY: 'clip',
        }
      : { minBlockSize: 'calc(var(--medo-space-24) + var(--medo-space-8))' };
  return (
    <div style={{ ...STAGE, display: 'grid', alignContent: 'start', justifyItems: 'center', ...screen }}>
      <Checkbox isSelected={isSelected} onChange={setSelected}>
        Select all {count} {objects}
      </Checkbox>
      <BulkActionBar
        variant={variant}
        count={isSelected ? count : 0}
        onClear={() => setSelected(false)}
        actions={actions}
        aria-label={`Bulk actions for ${objects}`}
        clearLabel={`Clear the selection of ${objects}`}
        moreLabel={`More actions for ${objects}`}
      />
    </div>
  );
}

/** The typical bar: count, three actions, the menu with the fourth, and the clear button. */
export function BulkBarAnatomy() {
  return (
    <div style={{ display: 'flex', inlineSize: 'var(--medo-size-width-4xl)' }}>
    <BulkBarExample
      variant="desktop"
      count={4}
      objects="files"
      actions={[
        { label: 'Download', onAction: run, icon: <Download /> },
        { label: 'Share', onAction: run, icon: <Share2 /> },
        { label: 'Move', onAction: run, icon: <FolderInput /> },
        { label: 'Delete', onAction: run, variant: 'danger', icon: <Trash2 /> },
      ]}
    />
    </div>
  );
}

/** A short bar, as a picture for the measures. */
export function BulkBarSpec() {
  return (
    <div style={{ display: 'flex', inlineSize: 'var(--medo-size-width-2xl)' }}>
      <BulkBarExample
        variant="desktop"
        count={4}
        objects="photos"
        actions={[
          { label: 'Share', onAction: run },
          { label: 'Move', onAction: run },
        ]}
      />
    </div>
  );
}

/** The floating bar, also on a phone: two short actions fit there. */
export function BulkBarFloating() {
  return (
    <BulkBarExample
      variant="desktop"
      count={2}
      objects="tasks"
      actions={[
        { label: 'Assign', onAction: run },
        { label: 'Close', onAction: run },
      ]}
    />
  );
}

/** The full-width bar with the two actions that fit next to the count. */
export function BulkBarFullWidth() {
  return (
    <BulkBarExample
      variant="mobile"
      count={3}
      objects="channels"
      actions={[
        { label: 'Mute', onAction: run },
        { label: 'Leave', onAction: run },
      ]}
    />
  );
}

/** Five actions: the bar keeps the first ones and “…” holds the rest, each with an icon. */
export function BulkBarOverflow() {
  return (
    <BulkBarExample
      count={8}
      objects="contacts"
      actions={[
        { label: 'Email', onAction: run, icon: <Mail /> },
        { label: 'Tag', onAction: run, icon: <Tag /> },
        { label: 'Merge', onAction: run, icon: <Merge /> },
        { label: 'Add to list', onAction: run, icon: <ListPlus /> },
        { label: 'Remove', onAction: run, variant: 'danger', icon: <UserMinus /> },
      ]}
    />
  );
}

/** A destructive action, last and red in the full-width bar. */
export function BulkBarDanger() {
  return (
    <BulkBarExample
      variant="mobile"
      count={2}
      objects="notes"
      actions={[
        { label: 'Pin', onAction: run },
        { label: 'Discard', onAction: run, variant: 'danger' },
      ]}
    />
  );
}
