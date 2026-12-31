/**
 * Docs layout: the docs sidebar next to the page. The sidebar is a column from 1024 px, a Drawer behind the Menu
 * button from 768 px and part of the mobile menu below – see docs.module.css. The page sits left in its column, as
 * in Figma 106:3625. The tree comes from the content files; the theme switch is in the header, on every page.
 */
import { Stack } from '@med-o/ui';
import { getDocsTree } from '../../components/docs-content';
import { DocsDrawer } from '../../components/docs-drawer';
import { DocsNav } from '../../components/docs-nav';
import { PageMain } from '../../components/page-main';
import { SiteChrome } from '../../components/site-chrome';
import styles from './docs.module.css';

export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  const tree = await getDocsTree();

  return (
    <div className={styles.docs}>
      {/* A preview of Create is a page of the docs without the docs around it (components/component-route.tsx). */}
      <SiteChrome>
        <aside className={styles.sidebar} aria-label="Docs sidebar">
          <div className={styles.tree}>
            <DocsNav areas={tree} />
          </div>
        </aside>
      </SiteChrome>
      {/* The page and, below it, the footer: one column, so the sidebar stays in place to the end of the page. */}
      <div className={styles.main}>
        <PageMain>
          <Stack gap="group" className={styles.page}>
            <SiteChrome>
              <div className={styles.drawer} data-print="no">
                <DocsDrawer areas={tree} />
              </div>
            </SiteChrome>
            {children}
          </Stack>
        </PageMain>
      </div>
    </div>
  );
}
