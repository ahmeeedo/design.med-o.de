/** The Drawer with the docs tree, loaded with the first press on "Menu" (components/docs-drawer.tsx). */
'use client';

import { Drawer } from '@med-o/ui';
import styles from '../app/docs/docs.module.css';
import { DocsNav } from './docs-nav';
import type { DocsArea } from './site-data';

export function DocsDrawerPanel({ areas }: { areas: DocsArea[] }) {
  return (
    <Drawer title="Docs" side="left" size="sm" hideHeader>
      {(close) => (
        <div className={styles.panel}>
          <div className={styles.tree}>
            <DocsNav areas={areas} onNavigate={close} />
          </div>
        </div>
      )}
    </Drawer>
  );
}
