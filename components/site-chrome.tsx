/**
 * What stands around every page of the site: the skip link and the header, the sidebar of the docs, the footer. Two
 * kinds of pages stand alone in a frame and have none of it: a screen of the patterns (/screens/<name>), a page of a
 * product that brings its own, and a preview of Create (/create/preview, <component page>/preview).
 */
'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return pathname.startsWith('/screens/') || pathname.endsWith('/preview') ? null : children;
}
