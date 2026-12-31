/**
 * The screens of the patterns, each a module of its own. They run on pages without the header of the site
 * (app/screens/[name]/page.tsx), and the pattern pages show those pages in a frame (screen-example.tsx).
 */
'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from '@med-o/ui/theme';
import { THEME_KEY } from '../theme';

const SCREENS = {
  checkout: dynamic(() => import('./checkout').then((m) => m.CheckoutScreen)),
  orders: dynamic(() => import('./orders').then((m) => m.OrdersScreen)),
  settings: dynamic(() => import('./settings').then((m) => m.SettingsScreen)),
  'sign-in': dynamic(() => import('./sign-in').then((m) => m.SignInScreen)),
};

export function Screen({ name }: { name: string }) {
  // Follows the theme switch of the page around the frame: both share the kept choice.
  useTheme(THEME_KEY);
  // Tells the page around the frame which screen it shows now; a link of a screen leads to another one.
  useEffect(() => {
    window.frameElement?.dispatchEvent(new CustomEvent('screen', { detail: name }));
  }, [name]);
  const Content = SCREENS[name as keyof typeof SCREENS];
  return <Content />;
}
