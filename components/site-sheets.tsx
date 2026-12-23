/**
 * The sheets of the bar at the bottom of a phone (components/site-header.tsx), loaded with the first press: the menu
 * with the page links, the docs tree or the resources and Give feedback, and the sections of the current page.
 */
'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import type { Key } from 'react-aria-components';
import { BottomSheet, NavItem, NavList, Stack, ToggleButton, ToggleButtonGroup, type OnThisPageItem } from '@med-o/ui';
import { DocsNav } from './docs-nav';
import { FeedbackLink } from './feedback-link';
import { ResourcesNav } from './resources';
import { PAGES, isWithin, type DocsArea } from './site-data';
import styles from './site-sheets.module.css';

/** Longer than the sheet takes to close and hand the focus back to the bar. */
const AFTER_SHEET = 400;

/** Scrolls to a section and moves the focus to it, as the library's On this page does. */
function jumpTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  });
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
}

export function SiteSheets({
  sheet,
  onClose: closeSheet,
  docsTree,
  sections,
}: {
  sheet: 'menu' | 'sections' | null;
  onClose: () => void;
  docsTree: DocsArea[];
  sections: OnThisPageItem[];
}) {
  const pathname = usePathname();
  const inDocs = isWithin(pathname, '/docs');

  return (
    <>
      <BottomSheet title="Menu" height="full" isOpen={sheet === 'menu'} onOpenChange={(open) => !open && closeSheet()} footer={<FeedbackLink size="lg" />}>
        {/* The library's inset for navigation in a sheet, as its own "More" sheet has it. */}
        <div className={`medo-nav-sheet ${styles.menu}`}>
          <Stack gap="content">
            <NavList variant="sheet" aria-label="Pages" className={styles.beside}>
              {PAGES.map((page) => (
                <NavItem key={page.href} href={page.href} isCurrent={isWithin(pathname, page.match)} onPress={closeSheet}>
                  {page.label}
                </NavItem>
              ))}
            </NavList>
            {inDocs ? <DocsMenu docsTree={docsTree} onNavigate={closeSheet} /> : <ResourcesNav variant="sheet" />}
          </Stack>
        </div>
      </BottomSheet>

      <BottomSheet title="On this page" isOpen={sheet === 'sections'} onOpenChange={(open) => !open && closeSheet()}>
        <NavList variant="sheet" aria-label="On this page" className="medo-nav-sheet">
          {sections.map((section) => (
            <NavItem
              key={section.id}
              href={`#${section.id}`}
              onPress={() => {
                // The sheet closes and gives the focus back to the bar first; then the page moves to the section.
                closeSheet();
                setTimeout(() => jumpTo(section.id), AFTER_SHEET);
              }}
            >
              {section.label}
            </NavItem>
          ))}
        </NavList>
      </BottomSheet>
    </>
  );
}

/** Docs pages in the menu sheet: a switch between the docs tree and the resources (Figma 11:2210). */
function DocsMenu({ docsTree, onNavigate }: { docsTree: DocsArea[]; onNavigate: () => void }) {
  const [view, setView] = useState<Set<Key>>(new Set(['contents']));

  return (
    <Stack gap="content">
      <ToggleButtonGroup className={styles.beside} aria-label="Menu content" size="lg" fullWidth disallowEmptySelection selectedKeys={view} onSelectionChange={setView}>
        <ToggleButton id="contents">Contents</ToggleButton>
        <ToggleButton id="resources">Resources</ToggleButton>
      </ToggleButtonGroup>
      {view.has('resources') ? <ResourcesNav variant="sheet" /> : <DocsNav areas={docsTree} onNavigate={onNavigate} />}
    </Stack>
  );
}
