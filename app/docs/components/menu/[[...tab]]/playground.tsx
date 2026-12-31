/**
 * The Menu on its docs page: the Playground stage and the examples of the MDX. A menu needs its trigger and items,
 * and the items take icons as elements, so the compositions live here on the client. The Playground passes the
 * control values by name (`overlay`).
 */
'use client';

import { useState, type ReactNode } from 'react';
import { Archive, ArrowDownAZ, ArrowDownUp, ArrowDownWideNarrow, CalendarArrowDown, Copy, Download, Ellipsis, FolderInput, Folder, Link2, Pencil, Share2, Trash2 } from 'lucide-react';
import { Menu as ItemList } from 'react-aria-components';
import { IconButton } from '@med-o/ui/icon-button';
import { Menu, MenuButton, MenuItem, MenuSection, MenuTrigger, Submenu } from '@med-o/ui/menu';

type Overlay = 'auto' | 'popover' | 'sheet';

/** The actions of one file: edit, share and, last in its own group, delete. */
export function MenuPlayground({ overlay }: { overlay?: Overlay }) {
  return (
    <MenuTrigger>
      <MenuButton aria-label="More actions for Q3-Report.pdf" />
      <Menu title="Q3-Report.pdf" overlay={overlay}>
        <MenuSection aria-label="Edit">
          <MenuItem id="rename" icon={<Pencil />} shortcut="F2">
            Rename
          </MenuItem>
          <MenuItem id="duplicate" icon={<Copy />} shortcut="Mod+D">
            Duplicate
          </MenuItem>
          <Submenu label="Move to…" icon={<FolderInput />}>
            <MenuItem id="move-reports" icon={<Folder />}>
              Reports
            </MenuItem>
            <MenuItem id="move-finance" icon={<Folder />}>
              Finance
            </MenuItem>
          </Submenu>
        </MenuSection>
        <MenuSection aria-label="Share">
          <MenuItem id="share" icon={<Share2 />}>
            Share…
          </MenuItem>
          <MenuItem id="download" icon={<Download />}>
            Download
          </MenuItem>
        </MenuSection>
        <MenuSection aria-label="Danger">
          <MenuItem id="delete" icon={<Trash2 />} variant="danger">
            Delete…
          </MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
}

/** A flat list of actions, each with an icon and a verb. */
export function MenuActions() {
  return (
    <MenuTrigger>
      <MenuButton aria-label="More actions for Invoice 2041" />
      <Menu title="Invoice 2041">
        <MenuItem id="rename" icon={<Pencil />}>
          Rename
        </MenuItem>
        <MenuItem id="duplicate" icon={<Copy />}>
          Duplicate
        </MenuItem>
        <MenuItem id="download" icon={<Download />}>
          Download
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

/** Two groups with a line between them. */
export function MenuGroups() {
  return (
    <MenuTrigger>
      <MenuButton aria-label="More actions for Budget 2027" />
      <Menu title="Budget 2027">
        <MenuSection aria-label="Edit">
          <MenuItem id="rename" icon={<Pencil />}>
            Rename
          </MenuItem>
          <MenuItem id="duplicate" icon={<Copy />}>
            Duplicate
          </MenuItem>
        </MenuSection>
        <MenuSection aria-label="Share">
          <MenuItem id="share" icon={<Share2 />}>
            Share…
          </MenuItem>
          <MenuItem id="link" icon={<Link2 />}>
            Copy link
          </MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
}

/** The keys behind the actions that have some. */
export function MenuShortcuts() {
  return (
    <MenuTrigger>
      <MenuButton aria-label="More actions for Roadmap" />
      <Menu title="Roadmap">
        <MenuItem id="rename" icon={<Pencil />} shortcut="F2">
          Rename
        </MenuItem>
        <MenuItem id="duplicate" icon={<Copy />} shortcut="Mod+D">
          Duplicate
        </MenuItem>
        <MenuItem id="link" icon={<Link2 />} shortcut="Mod+Shift+C">
          Copy link
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

/** A menu to choose from: the items are a choice, and the chosen one has a check. */
export function MenuChoice() {
  const [sort, setSort] = useState('date');
  return (
    <MenuTrigger>
      <IconButton aria-label="Sort the files" icon={<ArrowDownUp />} />
      <Menu title="Sort by" selectionMode="single" disallowEmptySelection selectedKeys={[sort]} onSelectionChange={(keys) => keys !== 'all' && setSort(String([...keys][0]))}>
        <MenuItem id="name" icon={<ArrowDownAZ />}>
          By name
        </MenuItem>
        <MenuItem id="date" icon={<CalendarArrowDown />}>
          By date
        </MenuItem>
        <MenuItem id="size" icon={<ArrowDownWideNarrow />}>
          By size
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

/** An item that opens a second list. */
export function MenuSubmenu() {
  return (
    <MenuTrigger>
      <MenuButton aria-label="More actions for Contract" />
      <Menu title="Contract">
        <MenuItem id="rename" icon={<Pencil />}>
          Rename
        </MenuItem>
        <Submenu label="Move to…" icon={<FolderInput />}>
          <MenuItem id="reports" icon={<Folder />}>
            Reports
          </MenuItem>
          <MenuItem id="finance" icon={<Folder />}>
            Finance
          </MenuItem>
        </Submenu>
      </Menu>
    </MenuTrigger>
  );
}

/** An item that is not available right now. */
export function MenuDisabledItem() {
  return (
    <MenuTrigger>
      <MenuButton aria-label="More actions for Offer" />
      <Menu title="Offer" disabledKeys={['download']}>
        <MenuItem id="rename" icon={<Pencil />}>
          Rename
        </MenuItem>
        <MenuItem id="download" icon={<Download />}>
          Download
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

/** A destructive item, last and in its own group. */
export function MenuDanger() {
  return (
    <MenuTrigger>
      <MenuButton aria-label="More actions for Draft" />
      <Menu title="Draft">
        <MenuItem id="rename" icon={<Pencil />}>
          Rename
        </MenuItem>
        <MenuSection aria-label="Danger">
          <MenuItem id="delete" icon={<Trash2 />} variant="danger">
            Delete…
          </MenuItem>
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
}

/**
 * An open menu that stays open, for the pictures of the page: the real items in the classes of the list and its
 * surface, without a trigger and without a position.
 */
function OpenMenu({ label, sheet = false, children }: { label: string; sheet?: boolean; children: ReactNode }) {
  const list = (
    <ItemList aria-label={label} className={`medo-menu medo-menu--${sheet ? 'lg' : 'md'}`}>
      {children}
    </ItemList>
  );
  return sheet ? <div style={{ inlineSize: 'var(--medo-size-width-xl)' }}>{list}</div> : <div className="medo-menu-popover">{list}</div>;
}

/** Trigger and open menu with every part: groups, shortcuts and a destructive item. */
export function MenuAnatomy() {
  return (
    <div className="medo-stack medo-stack--align-end" style={{ gap: 'var(--medo-space-1)' }}>
      <IconButton variant="secondary" tooltip={false} icon={<Ellipsis />} aria-label="More actions for Budget 2027" />
      <OpenMenu label="Budget 2027">
        <MenuSection aria-label="Edit">
          <MenuItem icon={<Pencil />} shortcut="F2">
            Rename
          </MenuItem>
          <MenuItem icon={<Copy />}>Duplicate</MenuItem>
        </MenuSection>
        <MenuSection aria-label="Danger">
          <MenuItem icon={<Trash2 />} variant="danger">
            Delete…
          </MenuItem>
        </MenuSection>
      </OpenMenu>
    </div>
  );
}

/** Two items in the size of the popover, or in the size of the sheet on a phone. */
export function MenuSizeSpec({ sheet = false }: { sheet?: boolean }) {
  return (
    <OpenMenu label="Budget 2027" sheet={sheet}>
      <MenuItem icon={<Pencil />}>Rename</MenuItem>
      <MenuItem icon={<Copy />}>Duplicate</MenuItem>
    </OpenMenu>
  );
}

/** One item without its surface, for the states. */
export function MenuStateItem({ isDisabled = false }: { isDisabled?: boolean }) {
  return (
    <ItemList aria-label="Budget 2027" className="medo-menu medo-menu--md">
      <MenuItem icon={<Copy />} isDisabled={isDisabled}>
        Duplicate
      </MenuItem>
    </ItemList>
  );
}

/** Do: verbs, and the destructive action last in its own group. */
export function MenuVerbs() {
  return (
    <div inert>
      <OpenMenu label="Good menu">
        <MenuSection aria-label="Edit">
          <MenuItem icon={<Copy />}>Duplicate</MenuItem>
          <MenuItem icon={<Archive />}>Archive</MenuItem>
        </MenuSection>
        <MenuSection aria-label="Danger">
          <MenuItem icon={<Trash2 />} variant="danger">
            Delete…
          </MenuItem>
        </MenuSection>
      </OpenMenu>
    </div>
  );
}

/** Don't: nouns, and the destructive action between the others. */
export function MenuNouns() {
  return (
    <div inert>
      <OpenMenu label="Bad menu">
        <MenuItem icon={<Copy />}>Copy</MenuItem>
        <MenuItem icon={<Trash2 />}>Deletion</MenuItem>
        <MenuItem icon={<Archive />}>Archive folder</MenuItem>
      </OpenMenu>
    </div>
  );
}
