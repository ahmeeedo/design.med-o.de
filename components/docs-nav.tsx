/**
 * The docs tree (Figma Site/Sidebar 123:4710): a filter field above one NavGroup per docs area, the current page
 * marked, a status badge on pages that are Experimental or Deprecated. Pages that name a group (the components) stand in a group of
 * their own on the second level, so a long area shows its groups first: the one with the current page is open, the
 * others open on a click. The filter opens the groups with a match and hides the rest; it knows the
 * other names of a page too (`keywords` in the front matter). Used in the docs sidebar, its
 * tablet drawer and the mobile menu. The tree comes from the content files (getDocsTree); `onNavigate` lets an
 * overlay close when a page is chosen. A tab page (/docs/components/button/styling) marks its page item, so the
 * match is "at or below" the href; the overview of an area is current on its own URL only.
 */
'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { Badge, NavGroup, NavItem, NavList } from '@med-o/ui';
import { isWithin, type DocsArea } from './site-data';
import { STATUS } from './status';

type Page = DocsArea['pages'][number];

/** Pages in their order, those of one group together. A page without a group is a part of its own. */
function parts(pages: Page[]): { group?: string; pages: Page[] }[] {
  const list: { group?: string; pages: Page[] }[] = [];
  for (const page of pages) {
    const last = list[list.length - 1];
    if (last && page.group && last.group === page.group) last.pages.push(page);
    else list.push({ group: page.group, pages: [page] });
  }
  return list;
}

export function DocsNav({ areas, onNavigate }: { areas: DocsArea[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  // The tree scrolls on its own. It keeps its place from page to page; only when the current page is out of sight, on
  // a direct load, in the menu of a phone or after a link in the text, the tree brings it to the middle.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const current = ref.current?.querySelector<HTMLElement>('[aria-current="page"]');
      let box = ref.current?.parentElement ?? null;
      while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
      if (!current || !box) return;
      const item = current.getBoundingClientRect();
      const view = box.getBoundingClientRect();
      if (item.top >= view.top && item.bottom <= view.bottom) return;
      box.scrollTop += item.top - view.top - (view.height - item.height) / 2;
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const item = (page: Page) => {
    // Only what needs care: Experimental and Deprecated. Most pages are Beta, and a badge on nearly every line says
    // nothing; the status of every component is at the top of its page.
    const badge = page.status && page.status !== 'stable' && page.status !== 'beta' ? STATUS[page.status] : undefined;
    return (
      <NavItem
        key={page.href}
        href={page.href}
        isCurrent={page.exact ? pathname === page.href : isWithin(pathname, page.href)}
        badge={badge && <Badge tone={badge.tone} size="sm">{badge.label}</Badge>}
        onPress={onNavigate}
        keywords={page.keywords}
      >
        {page.label}
      </NavItem>
    );
  };

  return (
    <div ref={ref}>
      <NavList variant="sidebar" aria-label="Docs" filter>
        {areas.map((area) => (
          <NavGroup key={area.label} label={area.label}>
            {parts(area.pages).map((part) =>
              part.group ? (
                <NavGroup key={part.group} label={part.group}>
                  {part.pages.map(item)}
                </NavGroup>
              ) : (
                part.pages.map(item)
              ),
            )}
          </NavGroup>
        ))}
      </NavList>
    </div>
  );
}
