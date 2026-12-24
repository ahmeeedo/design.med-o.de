/**
 * The examples of the Bottom Sheet page's MDX. A sheet is an overlay, so every example is a button that opens one:
 * the label of the button names the task, and the sheet has the same title. All of them belong to one product, a
 * project with files and members. The content area of a sheet has no padding, so text and form controls get the
 * 16 px of the title here; a list runs from edge to edge. Only the wording examples show the sheet itself, as a
 * picture without a trigger.
 */
'use client';

import { useState, type ReactNode } from 'react';
import { ChevronLeft, Folder, X } from 'lucide-react';
import { BottomSheet } from '@med-o/ui/bottom-sheet';
import { Button } from '@med-o/ui/button';
import { Checkbox, CheckboxGroup } from '@med-o/ui/checkbox';
import { DialogTrigger } from '@med-o/ui/dialog';
import { IconButton } from '@med-o/ui/icon-button';
import { ListBox, ListBoxMessage, Option } from '@med-o/ui/list-box';
import { SearchField } from '@med-o/ui/search-field';
import { TextField } from '@med-o/ui/text-field';

/** The space around text and form controls in the content area: the sides line up with the title. */
const PADDED = { paddingInline: 'var(--medo-space-4)', paddingBlockEnd: 'var(--medo-space-4)' };

/** The typical sheet: a title, a few controls and a footer with the button that applies them. */
export function SheetNotifications() {
  return (
    <DialogTrigger>
      <Button variant="secondary">Notifications</Button>
      <BottomSheet
        title="Notifications"
        footer={(close) => (
          <Button size="lg" onPress={close}>
            Save
          </Button>
        )}
      >
        <div style={PADDED}>
          <CheckboxGroup label="Send me" size="lg" defaultValue={['mentions']}>
            <Checkbox value="mentions">Mentions</Checkbox>
            <Checkbox value="comments">Comments on my files</Checkbox>
            <Checkbox value="weekly" description="Every Monday at 9 am">
              Weekly summary
            </Checkbox>
          </CheckboxGroup>
        </div>
      </BottomSheet>
    </DialogTrigger>
  );
}

const SORT_ORDERS = [
  { id: 'name', label: 'Name' },
  { id: 'modified', label: 'Last modified' },
  { id: 'size', label: 'Size' },
];

/** Content height: a short list of options. A choice applies right away and closes the sheet, so it has no footer. */
export function SheetSort() {
  const [isOpen, setOpen] = useState(false);
  const [order, setOrder] = useState('modified');
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={setOpen}>
      <Button variant="secondary">Sort files</Button>
      <BottomSheet title="Sort files">
        <ListBox
          aria-label="Sort files by"
          size="lg"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[order]}
          onSelectionChange={(keys) => {
            if (keys === 'all') return;
            const [key] = [...keys];
            if (key !== undefined) setOrder(String(key));
            setOpen(false);
          }}
        >
          {SORT_ORDERS.map((item) => (
            <Option key={item.id} id={item.id}>
              {item.label}
            </Option>
          ))}
        </ListBox>
      </BottomSheet>
    </DialogTrigger>
  );
}

const PEOPLE = [
  { id: 'anna', name: 'Anna Schmidt', team: 'Design' },
  { id: 'david', name: 'David Chen', team: 'Engineering' },
  { id: 'jonas', name: 'Jonas Becker', team: 'Finance' },
  { id: 'laura', name: 'Laura Martin', team: 'Marketing' },
  { id: 'lena', name: 'Lena Keller', team: 'Design' },
  { id: 'maria', name: 'Maria Lopez', team: 'Engineering' },
  { id: 'sarah', name: 'Sarah Miller', team: 'Finance' },
  { id: 'thomas', name: 'Thomas Weber', team: 'Marketing' },
];

/** Full height: a search above a list. The list gets shorter while the user types; the sheet keeps its height. */
export function SheetMembers() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const term = search.trim().toLowerCase();
  const people = PEOPLE.filter((person) => person.name.toLowerCase().includes(term));
  const count = selected.length;
  return (
    <DialogTrigger onOpenChange={(open) => !open && setSearch('')}>
      <Button variant="secondary">Add members</Button>
      <BottomSheet
        title="Add members"
        height="full"
        footer={(close) => (
          <Button size="lg" onPress={close}>
            {count === 0 ? 'Done' : count === 1 ? 'Add 1 member' : `Add ${count} members`}
          </Button>
        )}
      >
        <div style={{ paddingInline: 'var(--medo-space-4)', paddingBlock: 'var(--medo-space-2)' }}>
          <SearchField aria-label="Search people" placeholder="Search people" size="lg" value={search} onChange={setSearch} />
        </div>
        <ListBox
          aria-label="People"
          size="lg"
          selectionMode="multiple"
          items={people}
          selectedKeys={selected}
          onSelectionChange={(keys) => setSelected(keys === 'all' ? PEOPLE.map((person) => person.id) : [...keys].map(String))}
          renderEmptyState={() => <ListBoxMessage>No results for “{search.trim()}”</ListBoxMessage>}
        >
          {(person) => (
            <Option id={person.id} description={person.team}>
              {person.name}
            </Option>
          )}
        </ListBox>
      </BottomSheet>
    </DialogTrigger>
  );
}

const FILES = [
  { name: 'Q3-Report.pdf', type: 'pdf' },
  { name: 'Invoice 2041.pdf', type: 'pdf' },
  { name: 'Budget 2027.xlsx', type: 'sheet' },
  { name: 'Team offsite.jpg', type: 'image' },
  { name: 'Logo draft.png', type: 'image' },
  { name: 'Office plan.png', type: 'image' },
];

/** A footer with two buttons: the primary one applies the filter and says what it will show, Reset is below it. */
export function SheetFilter() {
  const [types, setTypes] = useState<string[]>(['pdf']);
  const count = types.length === 0 ? FILES.length : FILES.filter((file) => types.includes(file.type)).length;
  return (
    <DialogTrigger>
      <Button variant="secondary">Filter files</Button>
      <BottomSheet
        title="Filter files"
        footer={(close) => (
          <>
            <Button size="lg" onPress={close}>
              {count === 1 ? 'Show 1 file' : `Show ${count} files`}
            </Button>
            <Button size="lg" variant="secondary" isDisabled={types.length === 0} onPress={() => setTypes([])}>
              Reset
            </Button>
          </>
        )}
      >
        <div style={PADDED}>
          <CheckboxGroup label="File type" size="lg" value={types} onChange={setTypes}>
            <Checkbox value="pdf">PDF documents</Checkbox>
            <Checkbox value="sheet">Spreadsheets</Checkbox>
            <Checkbox value="image">Images</Checkbox>
          </CheckboxGroup>
        </div>
      </BottomSheet>
    </DialogTrigger>
  );
}

const FOLDERS = [
  { id: 'reports', name: 'Reports', folders: ['Quarterly reports', 'Annual reports'] },
  { id: 'finance', name: 'Finance', folders: ['Invoices', 'Budgets', 'Receipts'] },
  { id: 'archive', name: 'Archive', folders: ['2025', '2026'] },
];

/**
 * A second view: choosing a folder shows its folders in the same sheet, with a back button before the title. The
 * view goes back to the first one when the sheet closes, so it opens there the next time.
 */
export function SheetMove() {
  const [folderId, setFolderId] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const folder = FOLDERS.find((item) => item.id === folderId);
  const back = () => {
    setFolderId(null);
    setTarget(null);
  };
  return (
    <DialogTrigger onOpenChange={(open) => !open && back()}>
      <Button variant="secondary">Move Q3-Report.pdf</Button>
      <BottomSheet
        title={folder ? folder.name : 'Move Q3-Report.pdf'}
        onBack={folder ? back : undefined}
        backLabel="Back to all folders"
        footer={
          folder
            ? (close) => (
                <Button size="lg" onPress={close}>
                  {target ? `Move to ${target}` : `Move to ${folder.name}`}
                </Button>
              )
            : undefined
        }
      >
        {folder ? (
          <ListBox
            key={folder.id}
            aria-label={`Folders in ${folder.name}`}
            size="lg"
            autoFocus="first"
            selectionMode="single"
            selectedKeys={target ? [target] : []}
            onSelectionChange={(keys) => {
              if (keys === 'all') return;
              const [key] = [...keys];
              setTarget(key === undefined ? null : String(key));
            }}
          >
            {folder.folders.map((name) => (
              <Option key={name} id={name} icon={<Folder />}>
                {name}
              </Option>
            ))}
          </ListBox>
        ) : (
          <ListBox key="all" aria-label="Folders" size="lg" onAction={(key) => setFolderId(String(key))}>
            {FOLDERS.map((item) => (
              <Option key={item.id} id={item.id} icon={<Folder />}>
                {item.name}
              </Option>
            ))}
          </ListBox>
        )}
      </BottomSheet>
    </DialogTrigger>
  );
}

/** A sheet with a text field: a tap on the scrim does not close it, so a stray tap does not lose the new name. */
export function SheetRename() {
  return (
    <DialogTrigger>
      <Button variant="secondary">Rename project</Button>
      <BottomSheet
        title="Rename project"
        isDismissable={false}
        footer={(close) => (
          <>
            <Button size="lg" onPress={close}>
              Save
            </Button>
            <Button size="lg" variant="secondary" onPress={close}>
              Cancel
            </Button>
          </>
        )}
      >
        <div style={PADDED}>
          <TextField label="Project name" size="lg" defaultValue="Website relaunch" />
        </div>
      </BottomSheet>
    </DialogTrigger>
  );
}

/**
 * The top of a sheet as it looks when it is open, without a trigger: the HTML form of the component with the
 * library's classes. For the wording examples, where the title is the point. It is a picture, so the title is not a
 * heading and the close button is not a button, and it is as wide as a small phone at most.
 */
export function SheetSpecimen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ flexBasis: 'var(--medo-size-width-lg)', minInlineSize: 'var(--medo-space-0)' }}>
      <div className="medo-sheet">
        <span className="medo-sheet__handle" aria-hidden="true" />
        <div className="medo-sheet__header">
          <p className="medo-sheet__title">{title}</p>
          <span className="medo-button medo-button--ghost medo-button--lg medo-button--icon-only" aria-hidden="true">
            <span className="medo-button__icon">
              <X />
            </span>
          </span>
        </div>
        <div className="medo-sheet__content">
          <div style={PADDED}>
            <p className="medo-text-body-md medo-text-secondary">{children}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** An open sheet with every part, for the anatomy: a second view with a back button, a list of choices and a footer. */
export function SheetAnatomy() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-xl)' }}>
      <div className="medo-sheet">
        <span className="medo-sheet__handle" aria-hidden="true" />
        <div className="medo-sheet__header">
          <IconButton variant="ghost" size="lg" icon={<ChevronLeft />} aria-label="Back" tooltip={false} />
          <p className="medo-sheet__title">Notifications</p>
          <IconButton variant="ghost" size="lg" icon={<X />} aria-label="Close" tooltip={false} />
        </div>
        <div className="medo-sheet__content">
          <div style={PADDED}>
            <CheckboxGroup label="Send me" size="lg" defaultValue={['mentions']}>
              <Checkbox value="mentions">Mentions</Checkbox>
              <Checkbox value="comments">Comments on my files</Checkbox>
            </CheckboxGroup>
          </div>
        </div>
        <div className="medo-sheet__footer">
          <Button size="lg">Save</Button>
        </div>
      </div>
    </div>
  );
}
