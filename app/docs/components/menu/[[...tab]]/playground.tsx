/**
 * The Menu on its docs page: the Playground stage and the examples of the MDX. A menu needs its trigger and items,
 * and the items take icons as elements, so the compositions live here on the client. The Playground passes the
 * control values by name (`overlay`).
 */
'use client';

import { Copy, Download, FolderInput, Folder, Link2, Pencil, Share2, Trash2 } from 'lucide-react';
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

/** Two groups with a line between them and shortcuts on the items. */
export function MenuGroups() {
  return (
    <MenuTrigger>
      <MenuButton aria-label="More actions for Budget 2027" />
      <Menu title="Budget 2027">
        <MenuSection aria-label="Edit">
          <MenuItem id="rename" icon={<Pencil />} shortcut="F2">
            Rename
          </MenuItem>
          <MenuItem id="duplicate" icon={<Copy />} shortcut="Mod+D">
            Duplicate
          </MenuItem>
        </MenuSection>
        <MenuSection aria-label="Share">
          <MenuItem id="share" icon={<Share2 />}>
            Share…
          </MenuItem>
          <MenuItem id="link" icon={<Link2 />} shortcut="Mod+Shift+C">
            Copy link
          </MenuItem>
        </MenuSection>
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
