/**
 * The frame around the pages of an app: side navigation from 640 px, a tab bar below it, the header with the title of
 * the page. Both navigations are in the page, and the library shows the one that fits, so nothing depends on a script.
 */
'use client';

import type { ReactNode } from 'react';
import { Anchor, Bell, Package, Settings } from 'lucide-react';
import { AppHeader } from '@med-o/ui/app-header';
import { BottomTabBar, TabBarItem } from '@med-o/ui/bottom-tab-bar';
import { IconButton } from '@med-o/ui/icon-button';
import { Container } from '@med-o/ui/layout';
import { NavItem, SkipLink } from '@med-o/ui/navigation';
import { SideNav } from '@med-o/ui/side-nav';
import { ToastRegion } from '@med-o/ui/toast';

const PAGES = [
  { href: '/screens/orders', title: 'Orders', icon: <Package /> },
  { href: '/screens/settings', title: 'Settings', icon: <Settings /> },
];

const Mark = () => <Anchor aria-label="Harbor" role="img" color="var(--medo-color-text-brand)" />;

export function AppFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', minBlockSize: '100dvh' }}>
      <SkipLink href="#main" />
      <div style={{ position: 'sticky', insetBlockStart: 0, blockSize: '100dvh' }}>
        <SideNav
          aria-label="Main"
          logo={
            <span className="medo-text-heading-sm" style={{ display: 'flex', gap: 'var(--medo-layout-gap-inline)' }}>
              <Mark /> Harbor
            </span>
          }
          logoMark={<Mark />}
          user={{ name: 'Anna Berger', email: 'anna@example.com' }}
        >
          {PAGES.map((page) => (
            <NavItem key={page.href} href={page.href} icon={page.icon} isCurrent={page.title === title}>
              {page.title}
            </NavItem>
          ))}
        </SideNav>
      </div>
      <div style={{ flex: 1, minInlineSize: 0, paddingBlockEnd: 'var(--medo-space-20)' }}>
        <AppHeader title={title} logo={<Mark />} actions={<IconButton icon={<Bell />} aria-label="Notifications" />} />
        <Container as="main" id="main" tabIndex={-1} style={{ paddingBlock: 'var(--medo-space-6)', outline: 'none' }}>
          {children}
        </Container>
      </div>
      <BottomTabBar aria-label="Main">
        {PAGES.map((page) => (
          <TabBarItem key={page.href} href={page.href} icon={page.icon} isCurrent={page.title === title}>
            {page.title}
          </TabBarItem>
        ))}
      </BottomTabBar>
      <ToastRegion />
    </div>
  );
}
