/**
 * Moves the focus after a page change. A full page load starts at the top for everybody; a client-side navigation
 * leaves the focus on a link that is gone, and a screen reader says nothing. So the focus goes to the title of the new
 * page, to the section when the address names one, and to the selected tab after a change of the tab. The page does not
 * scroll for it: the router has done that. An overlay that closes at the same time (the menu, the search) gives its
 * focus back first, so this waits until none is open.
 */
'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { isTabChange } from './site-data';

/** Not the pictures of overlays on the docs pages, which are inert. */
const OVERLAY = ':is([role="dialog"], [data-exiting]):not([inert] *)';
/** Longer than any overlay takes to close; after that the focus stays where it is. */
const GIVE_UP = 1500;

function targetOf(from: string, to: string): HTMLElement | null {
  if (isTabChange(from, to)) return document.querySelector<HTMLElement>('main [role="tab"][aria-selected="true"]');
  const id = decodeURIComponent(window.location.hash.slice(1));
  return (id ? document.getElementById(id) : null) ?? document.querySelector<HTMLElement>('main h1');
}

export function RouteFocus() {
  const pathname = usePathname();
  const last = useRef(pathname);

  useEffect(() => {
    const from = last.current;
    if (from === pathname) return;
    last.current = pathname;
    const start = performance.now();
    let frame = requestAnimationFrame(function move() {
      const target = targetOf(from, pathname);
      if (performance.now() - start > GIVE_UP) return;
      if (!target || document.querySelector(OVERLAY)) {
        frame = requestAnimationFrame(move);
        return;
      }
      if (target.getAttribute('role') !== 'tab' && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
