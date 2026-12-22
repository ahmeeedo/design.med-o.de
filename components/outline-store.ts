/**
 * The sections of the current docs page, for the parts of the site that sit outside the page: the bar at the bottom
 * of a phone opens them in a sheet (components/site-header.tsx). The page's "On this page" (components/docs-outline.tsx)
 * publishes the list it shows and takes it back when the page goes.
 */
'use client';

import { useSyncExternalStore } from 'react';
import type { OnThisPageItem } from '@med-o/ui';

const NONE: OnThisPageItem[] = [];
let sections = NONE;
const listeners = new Set<() => void>();

export function publishOutline(next: OnThisPageItem[]) {
  sections = next.length ? next : NONE;
  for (const listener of listeners) listener();
}

/** The sections of the page that is showing; empty on a page without sections and on the server. */
export const useOutline = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => sections,
    () => NONE,
  );
