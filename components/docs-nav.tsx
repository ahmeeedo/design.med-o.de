/**
 * The docs tree (Figma Site/Sidebar 123:4710): a filter field above one NavGroup per docs area, the current page
 * marked, a status badge on pages that are not stable. Pages that name a group (the components) stand in a group of
 * their own on the second level, so a long area shows its groups first: the one with the current page is open, the
 * others open on a click. The filter opens the groups with a match and hides the rest. Used in the docs sidebar, its
 * tablet drawer and the mobile menu. The tree comes from the content files (getDocsTree); `onNavigate` lets an
 * overlay close when a page is chosen. A tab page (/docs/components/button/styling) marks its page item, so the
 * match is "at or below" the href; the overview of an area is current on its own URL only.
 */
'use client';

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

  const item = (page: Page) => {
    // Stable pages carry nothing, as in the Figma sidebar.
    const badge = page.status && page.status !== 'stable' ? STATUS[page.status] : undefined;
    return (
      <NavItem
        key={page.href}
        href={page.href}
        isCurrent={page.exact ? pathname === page.href : isWithin(pathname, page.href)}
        badge={badge && <Badge tone={badge.tone} size="sm">{badge.label}</Badge>}
        onPress={onNavigate}
      >
        {page.label}
      </NavItem>
    );
  };

  return (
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
  );
}
