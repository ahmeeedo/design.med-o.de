/**
 * The two tools of /colors as tabs: a theme from your own colors (/colors), and the contrast of two colors
 * (/colors/contrast). Each tab is a page of its own, so a tool can be linked and bookmarked. The tabs stand in the
 * layout of both pages and stay while the tool below them changes.
 */
'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Tab, TabList, TabPanel, Tabs } from '@med-o/ui';

const TOOLS = [
  { href: '/colors', label: 'Create a theme' },
  { href: '/colors/contrast', label: 'Contrast checker' },
];

export function Colors({ children }: { children: ReactNode }) {
  const current = usePathname();
  // Manual activation: the arrow keys move between the tabs, and Enter opens the page of one.
  return (
    <Tabs selectedKey={current} keyboardActivation="manual" size="lg">
      <TabList aria-label="Tools">
        {TOOLS.map(({ href, label }) => (
          <Tab key={href} id={href} href={href}>
            {label}
          </Tab>
        ))}
      </TabList>
      <TabPanel id={current}>{children}</TabPanel>
    </Tabs>
  );
}
