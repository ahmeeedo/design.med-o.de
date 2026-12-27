/**
 * What stands around every page of the site, the skip link and the header, but not around a screen of the patterns
 * (/screens/<name>): that one is a page of a product and brings its own.
 */
'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export function SiteChrome({ children }: { children: ReactNode }) {
  return usePathname().startsWith('/screens/') ? null : children;
}
