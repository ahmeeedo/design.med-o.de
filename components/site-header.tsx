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

import { useCallback, useEffect, useState } from 'react';
import { BottomTabBar, IconButton, NavItem, QuickSearchTrigger, SiteHeader as MedoSiteHeader, TabBarButton } from '@med-o/ui';
import { ThemeSwitch } from '@med-o/ui/theme-switch';
import { List, Menu, Search } from 'lucide-react';
import { FeedbackLink } from './feedback-link';
import { useOnDemand } from './on-demand';
import { useOutline } from './outline-store';
import { ResourcesMenu } from './resources-menu';
import { OPEN_SEARCH, keepTypedKeys } from './search-opener';
import { PAGES, isWithin, type DocsArea } from './site-data';
import { SiteLogo } from './site-logo';
import { useSitePath } from './site-path';
import { THEME_KEY } from './theme';
import styles from './site-header.module.css';

const loadSearch = () => import('./site-search').then((module) => module.SiteSearch);
const loadSheets = () => import('./site-sheets').then((module) => module.SiteSheets);

export function SiteHeader({ docsTree }: { docsTree: DocsArea[] }) {
  const pathname = useSitePath();
  const inDocs = isWithin(pathname, '/docs');
  const sections = useOutline();
  const { part: SiteSearch, prepare: prepareSearch, load: fetchSearch } = useOnDemand(loadSearch);
  const { part: SiteSheets, load: fetchSheets } = useOnDemand(loadSheets);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sheet, setSheet] = useState<'menu' | 'sections' | null>(null);
  const openSearch = useCallback(() => {
    const dropKeys = keepTypedKeys({ onCancel: () => setSearchOpen(false) });
    setSearchOpen(true);
    void fetchSearch().then((loaded) => loaded || dropKeys());
  }, [fetchSearch]);

  // A page can ask for the search (components/search-opener.ts).
  useEffect(() => {
    window.addEventListener(OPEN_SEARCH, openSearch);
    return () => window.removeEventListener(OPEN_SEARCH, openSearch);
  }, [openSearch]);

  // Until the dialog is there it cannot listen for its shortcut, so the header does.
  const hasSearch = SiteSearch !== null;
  useEffect(() => {
    if (hasSearch) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName ?? '')) return;
      event.preventDefault();
      openSearch();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [hasSearch, openSearch]);

  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 1500));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(prepareSearch);
    return () => cancel(id);
  }, [prepareSearch]);

  const openSheet = (which: 'menu' | 'sections') => {
    setSheet(which);
    void fetchSheets();
  };
  const closeSheet = () => setSheet(null);
  // In the header of a phone the switch keeps its 40 px (medo-keep-size); the library draws its touch area larger.
  const themeSwitch = <ThemeSwitch variant="select" storageKey={THEME_KEY} className={`medo-keep-size ${styles.theme}`} />;
  const searchIcon = (className?: string) => (
    <IconButton variant="ghost" size="md" icon={<Search />} aria-label="Search" shortcut="Mod+K" className={className} onPress={openSearch} />
  );

  // A page chosen in the menu or the search closes it, and so does the browser's Back.
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setSheet(null);
    setSearchOpen(false);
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
      {SiteSheets && <SiteSheets sheet={sheet} onClose={closeSheet} docsTree={docsTree} sections={sections} />}

      {SiteSearch && <SiteSearch isOpen={searchOpen} onOpenChange={setSearchOpen} docsTree={docsTree} />}
    </>
  );
}
