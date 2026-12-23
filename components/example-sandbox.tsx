/**
 * Keeps a live example in its place: a link in it looks and behaves like one, but it leads nowhere, because it is a
 * picture of a product that does not exist. Without this a press on “Forgot password?” would leave the page or put a
 * `#` into the address. It covers what an example opens as well (a menu, a dialog): React passes the events of an
 * overlay to the component that opened it. Used by the example frame, the stage of the Playground, Home and Showcase.
 */
'use client';

import type { MouseEvent, ReactNode } from 'react';
import { RouterProvider } from 'react-aria-components';

const nowhere = () => {};

const cancel = (event: MouseEvent) => {
  if ((event.target as Element).closest?.('a[href]')) event.preventDefault();
};

export function ExampleSandbox({ className, children }: { className?: string; children: ReactNode }) {
  return (
    // Links that React Aria follows by itself, such as a menu item chosen with Enter, take the router; this one stays.
    <RouterProvider navigate={nowhere}>
      <div className={className} onClickCapture={cancel}>
        {children}
      </div>
    </RouterProvider>
  );
}
