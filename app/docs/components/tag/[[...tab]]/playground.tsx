/**
 * The Tag on its docs page: the Playground stage. A tag group needs its tags and the state behind them, so the stage
 * holds both: the labels of a file that you remove, or the file types you filter a list by. The Playground passes
 * the control values by name (`size`, `selectionMode`); `none` shows removable values, `single` and `multiple` filters.
 */
'use client';

import { useState } from 'react';
import { Button } from '@med-o/ui/button';
import { Tag, TagGroup } from '@med-o/ui/tag';

type Size = 'sm' | 'md';
type SelectionMode = 'none' | 'single' | 'multiple';

const LABELS = [
  { id: 'finance', name: 'Finance' },
  { id: 'q3', name: 'Q3 2026' },
  { id: 'report', name: 'Report' },
  { id: 'approved', name: 'Approved' },
];

const TYPES = [
  { id: 'documents', name: 'Documents' },
  { id: 'spreadsheets', name: 'Spreadsheets' },
  { id: 'images', name: 'Images' },
  { id: 'archives', name: 'Archives' },
];

const COLUMN = 'medo-stack medo-stack--align-start medo-gap-content';

/** The labels of one file. The x removes a label; once one is gone, a text button brings all of them back. */
function RemovableStage({ size }: { size: Size }) {
  const [items, setItems] = useState(LABELS);
  return (
    <div className={COLUMN}>
      <TagGroup
        label="Labels of Q3-Report.pdf"
        size={size}
        items={items}
        onRemove={(keys) => setItems((list) => list.filter((item) => !keys.has(item.id)))}
        renderEmptyState={() => <span className="medo-text-body-sm medo-text-secondary">No labels</span>}
      >
        {(item) => <Tag>{item.name}</Tag>}
      </TagGroup>
      {items.length < LABELS.length && (
        <Button variant="text" size="sm" onPress={() => setItems(LABELS)}>
          Restore labels
        </Button>
      )}
    </div>
  );
}

/** Filters above a file list. With more than one filter on, a text button clears them. */
function FilterStage({ size, selectionMode }: { size: Size; selectionMode: 'single' | 'multiple' }) {
  const [selected, setSelected] = useState<Set<string | number>>(new Set(['documents']));
  return (
    <div className={COLUMN}>
      <TagGroup
        label="Filter files by type"
        size={size}
        selectionMode={selectionMode}
        selectedKeys={selected}
        onSelectionChange={(keys) => setSelected(new Set(keys === 'all' ? TYPES.map((type) => type.id) : keys))}
        items={TYPES}
      >
        {(item) => <Tag>{item.name}</Tag>}
      </TagGroup>
      {selected.size > 1 && (
        <Button variant="text" size="sm" onPress={() => setSelected(new Set())}>
          Clear filters
        </Button>
      )}
    </div>
  );
}

/** Removable values or filters, by `selectionMode`. The key starts a filter group fresh when its mode changes. */
export function TagPlayground({ size = 'md', selectionMode = 'none' }: { size?: Size; selectionMode?: SelectionMode }) {
  return selectionMode === 'none' ? <RemovableStage size={size} /> : <FilterStage key={selectionMode} size={size} selectionMode={selectionMode} />;
}
