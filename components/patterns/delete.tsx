/**
 * The live example of the pattern Delete: a list of files with both ways to delete. A file of your own goes at once
 * and comes back with Undo; a shared one asks first, because the others lose it too. The last deletion shows the
 * Empty State. “Show code” hands out this file (scripts/example-code.mjs), so it stands on its own.
 */
'use client';

import { useState } from 'react';
import { FileText, Trash2 } from 'lucide-react';
import { AlertDialog } from '@med-o/ui/alert-dialog';
import { EmptyState } from '@med-o/ui/empty-state';
import { ListRow, ListRowIcon, ListView } from '@med-o/ui/list-view';
import { Menu, MenuButton, MenuItem, MenuTrigger } from '@med-o/ui/menu';
import { ToastRegion, toast } from '@med-o/ui/toast';

interface StoredFile {
  id: string;
  name: string;
  /** How many people lose the file. None: it goes to your own trash. */
  sharedWith?: number;
}

const FILES: StoredFile[] = [
  { id: 'report', name: 'Q3-Report.pdf' },
  { id: 'notes', name: 'Kickoff-Notes.docx' },
  { id: 'photos', name: 'Team-Photos.zip' },
  { id: 'budget', name: 'Budget-2027.xlsx', sharedWith: 6 },
];

/** Stands for the request to your server. */
const request = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

export function DeleteFiles() {
  const [deleted, setDeleted] = useState<string[]>([]);
  const [asked, setAsked] = useState<StoredFile>();
  const [isAsking, setIsAsking] = useState(false);
  const files = FILES.filter((file) => !deleted.includes(file.id));

  const remove = (file: StoredFile) => setDeleted((ids) => [...ids, file.id]);
  const restore = (file: StoredFile) => setDeleted((ids) => ids.filter((id) => id !== file.id));

  const start = (file: StoredFile) => {
    if (file.sharedWith) {
      setAsked(file);
      setIsAsking(true);
      return;
    }
    remove(file);
    toast(`${file.name} deleted`, { action: { label: 'Undo', onAction: () => restore(file) } });
  };

  const confirm = async (file: StoredFile) => {
    await request();
    remove(file);
    toast(`${file.name} deleted`);
  };

  return (
    <div style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-4xl)' }}>
      <ListView
        aria-label="Files"
        variant="card"
        items={files}
        emptyState={
          <EmptyState
            size="inline"
            title="No files left"
            description="Files you upload appear here."
            action={{ label: 'Start again', onPress: () => setDeleted([]) }}
          />
        }
      >
        {(file) => (
          <ListRow
            id={file.id}
            title={file.name}
            description={file.sharedWith ? `Shared with ${file.sharedWith} people` : 'Only you'}
            leading={
              <ListRowIcon>
                <FileText />
              </ListRowIcon>
            }
            trailing={
              <MenuTrigger>
                <MenuButton aria-label={`More actions for ${file.name}`} size="sm" />
                <Menu title={file.name}>
                  <MenuItem variant="danger" icon={<Trash2 />} onAction={() => start(file)}>
                    {file.sharedWith ? 'Delete…' : 'Delete'}
                  </MenuItem>
                </Menu>
              </MenuTrigger>
            }
            swipeActions={file.sharedWith ? undefined : { end: { label: 'Delete', icon: <Trash2 />, tone: 'danger', onAction: () => start(file) } }}
          />
        )}
      </ListView>
      {asked && (
        <AlertDialog
          isOpen={isAsking}
          onOpenChange={setIsAsking}
          title={`Delete ${asked.name}?`}
          actionLabel="Delete"
          onAction={() => confirm(asked)}
          errorMessage={`${asked.name} could not be deleted. Check your connection and try again.`}
        >
          All {asked.sharedWith} people lose the file. This cannot be undone.
        </AlertDialog>
      )}
      <ToastRegion />
    </div>
  );
}
