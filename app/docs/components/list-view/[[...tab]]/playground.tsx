/**
 * The List View on its docs page: the Playground stage. A list needs its rows, and a row takes its avatar and its
 * menu as elements, so the composition lives here on the client. The Playground passes the control values by name
 * (`variant`, `selectionMode`, `isLoading`). RowMenu and the width of a list are shared with examples.tsx.
 */
'use client';

import { Archive, Trash2 } from 'lucide-react';
import { Avatar } from '@med-o/ui/avatar';
import { ListRow, ListView } from '@med-o/ui/list-view';
import { Menu, MenuButton, MenuItem, MenuTrigger } from '@med-o/ui/menu';

export type RowAction = 'archive' | 'delete';

/** A list fills its frame up to 560 px, about the width of a list column in an app. */
export const LIST_WIDTH = { flex: 'auto', minInlineSize: 0, maxInlineSize: 'var(--medo-size-width-4xl)' } as const;

/** The “…” menu of a row. Its name includes the row, so every trigger on the page has its own. */
export function RowMenu({ name, onAction }: { name: string; onAction?: (action: RowAction) => void }) {
  return (
    <MenuTrigger>
      <MenuButton aria-label={`More actions for ${name}`} size="sm" />
      <Menu title={name} onAction={(key) => onAction?.(key as RowAction)}>
        <MenuItem id="archive" icon={<Archive />}>
          Archive
        </MenuItem>
        <MenuItem id="delete" icon={<Trash2 />} variant="danger">
          Delete
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

const INBOX = [
  { id: 'lea', name: 'Lea M.', text: 'Approved the budget for Q4', meta: '09:41', unread: true },
  { id: 'sam', name: 'Sam K.', text: 'Shared “Roadmap 2027” with you', meta: 'Yesterday', unread: false },
  { id: 'jonas', name: 'Jonas B.', text: 'Mentioned you in Website relaunch', meta: 'Mon', unread: false },
  { id: 'alex', name: 'Alex W.', text: 'Updated the Q3 report', meta: 'Sep 28', unread: false },
];

/** An inbox: Enter or a click opens a row, Tab reaches its menu. In selection mode a click toggles the row instead. */
export function ListViewPlayground({
  variant = 'plain',
  selectionMode = 'none',
  isLoading = false,
}: {
  variant?: 'plain' | 'card';
  selectionMode?: 'none' | 'multiple';
  isLoading?: boolean;
}) {
  return (
    <div style={LIST_WIDTH}>
      <ListView
        aria-label="Inbox of Dana R."
        variant={variant}
        selectionMode={selectionMode}
        isLoading={isLoading}
        items={INBOX}
        // A row action and selection don't go together: React Aria would run the action on a click.
        onAction={selectionMode === 'none' ? () => undefined : undefined}
      >
        {(item) => (
          <ListRow
            id={item.id}
            title={item.name}
            description={item.text}
            meta={item.meta}
            unread={item.unread}
            leading={<Avatar name={item.name} decorative />}
            trailing={<RowMenu name={item.name} />}
          />
        )}
      </ListView>
    </div>
  );
}
