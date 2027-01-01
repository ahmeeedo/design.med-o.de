/**
 * Site header (Figma Site/Header 10:2250): logo, the page links Docs and Create in the middle, and the
 * actions search, Give feedback, the theme switch and resources (GitHub is one of them, and it stands in the footer).
 * The theme switch is the Theme Switch of the library as a button with a menu, its look for a full header. It lives
 * here, so every page has it, not only the docs pages with a sidebar.
 *
 * Below 768 px the header keeps the logo and the theme switch, and a bar floats at the bottom, in thumb reach: Menu,
 * Search and, on docs pages, On this page. The bar leaves while the page scrolls down and returns when it scrolls up
 * (the library's floating Bottom tab bar). Menu opens a sheet with what the mobile menu held before: the page links,
 * on docs pages a Contents | Resources switch with the docs tree, elsewhere the resources, and Give feedback pinned
 * at the bottom. On this page opens the sections of the page (components/outline-store.ts) and is disabled on a page
 * without sections, so the entries keep their place. The sheets are a module of their own (components/site-sheets.tsx)
 * that loads with the first press, so no page carries them before.
 * The search dialog is rendered once here; every trigger opens the same one. It is a module of its own as well: the
 * browser fetches it in its idle time, and Cmd/Ctrl + K works from the start.
 */
'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { BottomTabBar, IconButton, NavItem, QuickSearchTrigger, SiteHeader as MedoSiteHeader, TabBarButton } from '@med-o/ui';
import { ThemeSwitch } from '@med-o/ui/theme-switch';
import { List, Menu, Search } from 'lucide-react';
import { FeedbackLink } from './feedback-link';
import { useOutline } from './outline-store';
import { ResourcesMenu } from './resources-menu';
import { OPEN_SEARCH } from './search-opener';
import { PAGES, isWithin, type DocsArea } from './site-data';
import { SiteLogo } from './site-logo';
import { THEME_KEY } from './theme';
import styles from './site-header.module.css';

const loadSearch = () => import('./site-search');
const SiteSearch = dynamic(() => loadSearch().then((module) => module.SiteSearch), { ssr: false });
const SiteSheets = dynamic(() => import('./site-sheets').then((module) => module.SiteSheets), { ssr: false });

export function SiteHeader({ docsTree }: { docsTree: DocsArea[] }) {
  const pathname = usePathname();
  const inDocs = isWithin(pathname, '/docs');
  const sections = useOutline();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchUsed, setSearchUsed] = useState(false);
  const [sheet, setSheet] = useState<'menu' | 'sections' | null>(null);
  const [sheetsUsed, setSheetsUsed] = useState(false);
  const openSearch = () => {
    setSearchUsed(true);
    setSearchOpen(true);
  };

  // A page can ask for the search (components/search-opener.ts).
  useEffect(() => {
    const open = () => {
      setSearchUsed(true);
      setSearchOpen(true);
    };
    window.addEventListener(OPEN_SEARCH, open);
    return () => window.removeEventListener(OPEN_SEARCH, open);
  }, []);

  // Until the dialog is there it cannot listen for its shortcut, so the header does.
  useEffect(() => {
    if (searchUsed) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName ?? '')) return;
      event.preventDefault();
      setSearchUsed(true);
      setSearchOpen(true);
    };
    document.addEventListener('keydown', onKeyDown);
    const idle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 1500));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => void loadSearch());
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      cancel(id);
    };
  }, [searchUsed]);

  const openSheet = (which: 'menu' | 'sections') => {
    setSheetsUsed(true);
    setSheet(which);
  };
  const closeSheet = () => setSheet(null);
  // In the header of a phone the switch keeps its 40 px (medo-keep-size); the library draws its touch area larger.
  const themeSwitch = <ThemeSwitch variant="select" storageKey={THEME_KEY} className={`medo-keep-size ${styles.theme}`} />;
  const searchIcon = (className?: string) => (
    <IconButton variant="ghost" size="md" icon={<Search />} aria-label="Search" shortcut="Mod+K" className={className} onPress={openSearch} />
  );

  // A page chosen in the menu closes it.
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setSheet(null);
  }

  return (
    <>
      <MedoSiteHeader
        logo={<SiteLogo />}
        align="center"
        translucent
        actions={
          <>
            <QuickSearchTrigger className={styles.field} onPress={openSearch} />
            {searchIcon(styles.icon)}
            <FeedbackLink className={styles.wide} />
            <FeedbackLink compact className={styles.narrow} />
            {themeSwitch}
            <ResourcesMenu className={styles.resources} />
          </>
        }
        compactActions={themeSwitch}
        compactMenu={false}
      >
        {PAGES.map((page) => (
          <NavItem key={page.href} href={page.href} isCurrent={isWithin(pathname, page.match)}>
            {page.label}
          </NavItem>
        ))}
      </MedoSiteHeader>

      <BottomTabBar display="always" variant="floating" hideOnScroll aria-label="Quick access" className={styles.bar}>
        <TabBarButton icon={<Menu />} aria-haspopup="dialog" isExpanded={sheet === 'menu'} onPress={() => openSheet('menu')}>
          Menu
        </TabBarButton>
        <TabBarButton icon={<Search />} aria-haspopup="dialog" onPress={openSearch}>
          Search
        </TabBarButton>
        {inDocs && (
          <TabBarButton icon={<List />} aria-haspopup="dialog" isExpanded={sheet === 'sections'} isDisabled={sections.length === 0} onPress={() => openSheet('sections')}>
            On this page
          </TabBarButton>
        )}
      </BottomTabBar>

      {/* The sheets load when the bar is first used: they are for phones, and a page should not carry them before. */}
      {sheetsUsed && <SiteSheets sheet={sheet} onClose={closeSheet} docsTree={docsTree} sections={sections} />}

      {searchUsed && <SiteSearch isOpen={searchOpen} onOpenChange={setSearchOpen} docsTree={docsTree} />}
    </>
  );
}
