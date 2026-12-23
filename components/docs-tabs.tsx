/**
 * The tab list of component and foundation pages (Figma Site/Page header 104:2063): the library Tabs with one link
 * per tab, so every tab is its own route. The current tab is selected; its content sits in the one TabPanel, as
 * React Aria expects for tabs that link. Arrow keys move between the tabs and Enter opens one (manual activation),
 * so moving through the list does not load a page per key press. Below 640 px the library list scrolls sideways.
 * Pages without tabs render the header and the content as they are.
 *
 * The marker slides to the chosen tab, as it does in the library's own Tabs. There a tab change keeps the list; here
 * every tab is a route, so the list is built anew and the marker would jump. This list notes where the marker was
 * when a tab was chosen, and the next one starts its marker there and lets it move to its place, with the library's
 * spring (the motion tokens). Not with reduced motion.
 */
'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Stack, Tab, TabList, TabPanel, Tabs } from '@med-o/ui';

/** Where the marker was when a tab was chosen, measured from the start of its list. Kept for the next list only. */
let left: { marker: HTMLElement; x: number; width: number; at: number } | undefined;
/** Longer than a page change takes; after that the marker of a new list is simply there. */
const FRESH = 3000;

const markerOf = (list: Element) => {
  const marker = list.querySelector<HTMLElement>('.medo-tab__thumb');
  if (!marker) return undefined;
  const box = marker.getBoundingClientRect();
  return { marker, x: box.left - list.getBoundingClientRect().left + list.scrollLeft, width: box.width };
};

export function DocsTabs({
  tabs,
  current,
  header,
  children,
}: {
  tabs: { label: string; href: string }[];
  current: string;
  header: ReactNode;
  children: ReactNode;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const list = listRef.current?.querySelector('[role="tablist"]');
    const from = left;
    left = undefined;
    if (!list || !from || performance.now() - from.at > FRESH || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const slide = () => {
      const now = markerOf(list);
      // The same marker is a list that stayed: the library moves it itself.
      if (!now) return false;
      if (now.marker === from.marker || Math.abs(from.x - now.x) < 1) return true;
      const root = getComputedStyle(document.documentElement);
      now.marker.animate(
        [
          { translate: `${from.x - now.x}px 0`, width: `${from.width}px` },
          { translate: '0 0', width: `${now.width}px` },
        ],
        {
          duration: parseFloat(root.getPropertyValue('--medo-motion-spring-snappy-duration')) * 1000,
          easing: root.getPropertyValue('--medo-motion-spring-snappy').trim(),
        },
      );
      return true;
    };
    if (slide()) return;
    // The library adds the marker after its own first render: wait for it, briefly.
    const observer = new MutationObserver(() => slide() && observer.disconnect());
    observer.observe(list, { childList: true, subtree: true });
    const stop = setTimeout(() => observer.disconnect(), FRESH);
    return () => {
      observer.disconnect();
      clearTimeout(stop);
    };
  }, [current]);

  /** A tab is about to open its page: note the marker of this list for the next one. */
  const note = () => {
    const list = listRef.current?.querySelector('[role="tablist"]');
    const now = list && markerOf(list);
    if (now) left = { ...now, at: performance.now() };
  };

  if (tabs.length === 0) {
    return (
      <Stack gap="group">
        {header}
        {children}
      </Stack>
    );
  }

  // The header stays outside Tabs: React Aria renders the children of Tabs once more, hidden, to collect the tabs.
  return (
    <Stack gap="content">
      {header}
      <Tabs selectedKey={current} keyboardActivation="manual">
        <Stack gap="group">
          <div ref={listRef} data-page-tabs="" data-pagefind-ignore="all" onClickCapture={note} onKeyDownCapture={(e) => e.key === 'Enter' && note()}>
            <TabList aria-label="Page sections">
              {tabs.map((tab) => (
                <Tab key={tab.href} id={tab.href} href={tab.href}>
                  {tab.label}
                </Tab>
              ))}
            </TabList>
          </div>
          <TabPanel id={current}>{children}</TabPanel>
        </Stack>
      </Tabs>
    </Stack>
  );
}
