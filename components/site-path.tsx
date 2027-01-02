/**
 * The path of the page as every part of the site reads it. It is the path of the address, except on the 404 page:
 * there is one 404.html for every unknown address, built without knowing any, and a header that read /docs/nope from
 * the address would differ from the HTML it takes over (React error 418). The route tree knows which page it is, on
 * the server and in the browser alike.
 */
'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { usePathname, useSelectedLayoutSegment } from 'next/navigation';

const NOT_FOUND = '/_not-found';
const SitePath = createContext(NOT_FOUND);

/** Stands in the root layout, whose first segment says whether the page is the 404 page. */
export function SitePathProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const segment = useSelectedLayoutSegment();
  return <SitePath value={segment === NOT_FOUND ? NOT_FOUND : pathname}>{children}</SitePath>;
}

export const useSitePath = () => useContext(SitePath);
