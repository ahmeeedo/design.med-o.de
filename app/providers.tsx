/**
 * App-wide React context. Context needs a client component, so the server layout wraps the page in this one.
 * - I18nProvider: the locale formats dates and numbers and picks the built-in texts. Same language as <html lang>.
 * - RouterProvider: links and menus of @med-o/ui navigate with the Next.js router instead of a full page load. A tab
 *   of a docs page is a route of its own, but the page does not move when the tab changes.
 * - SitePathProvider: the path of the page for the header, the menus and the footer, also on the 404 page.
 */
'use client';

import { useRouter } from 'next/navigation';
import { I18nProvider, RouterProvider } from 'react-aria-components';
import { HeadingLinks } from '../components/heading-links';
import { RouteFocus } from '../components/route-focus';
import { isTabChange } from '../components/site-data';
import { SitePathProvider } from '../components/site-path';

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  return (
    <I18nProvider locale="en-US">
      <RouterProvider navigate={(href, options) => router.push(href, isTabChange(window.location.pathname, href) ? { scroll: false } : options)}>
        <SitePathProvider>{children}</SitePathProvider>
      </RouterProvider>
      <RouteFocus />
      <HeadingLinks />
    </I18nProvider>
  );
}
