/**
 * Docs menu for tablets (768–1023 px, Figma 11:1916): a "Menu" button above the page opens the docs tree in a Drawer
 * from the left without a visible header, so the filter starts at the top. Esc, the scrim and a swipe close it, focus
 * returns to the button, and choosing a page closes it. The Drawer loads with the first press. The theme switch is in
 * the header.
 */
'use client';

import { useState } from 'react';
import { DialogTrigger } from 'react-aria-components';
import { Button } from '@med-o/ui';
import { PanelLeft } from 'lucide-react';
import { useOnDemand } from './on-demand';
import type { DocsArea } from './site-data';

const loadPanel = () => import('./docs-drawer-panel').then((module) => module.DocsDrawerPanel);

export function DocsDrawer({ areas }: { areas: DocsArea[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const { part: Panel, prepare, load } = useOnDemand(loadPanel);
  return (
    <DialogTrigger
      isOpen={isOpen && Panel !== null}
      onOpenChange={(open) => {
        setIsOpen(open);
        void load();
      }}
    >
      <Button variant="secondary" size="sm" startIcon={<PanelLeft />} onHoverStart={prepare} onFocus={prepare}>
        Menu
      </Button>
      {Panel && <Panel areas={areas} />}
    </DialogTrigger>
  );
}
