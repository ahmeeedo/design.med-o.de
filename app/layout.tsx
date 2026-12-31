/**
 * Root layout: fonts, tokens and component styles once for every page, the page language, the theme script and the
 * site frame (skip link, header; the footer follows <main> on every page, see PageMain). DM Mono is only used for code, and the code text styles use the regular
 * weight, so it loads in 400 only.
 */
import type { Metadata, Viewport } from 'next';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import '@fontsource/dm-sans/700.css';
import '@fontsource/dm-mono/400.css';
import '@med-o/design-tokens/css/tokens.css';
import '@med-o/design-tokens/css/typography.css';
import '@med-o/design-tokens/css/base.css';
import '@med-o/ui/styles.css';
import { SkipLink } from '@med-o/ui';
import { ThemeScript } from '@med-o/ui/theme-script';
import { getDocsTree } from '../components/docs-content';
import { SiteChrome } from '../components/site-chrome';
import { SiteHeader } from '../components/site-header';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, shareMetadata } from '../components/site-metadata';
import { PrintInLight } from '../components/print-in-light';
import { THEME_KEY } from '../components/theme';
import { Providers } from './providers';
import './print.css';
import styles from './shell.module.css';

// Defaults for every page. Pages add their canonical URL and share tags through pageMetadata (site-metadata.ts).
export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: { template: `%s | ${SITE_NAME}`, default: SITE_NAME },
  description: SITE_DESCRIPTION,
  ...shareMetadata(SITE_NAME, SITE_DESCRIPTION),
};

// Without cover, the safe areas of a phone are 0 and the bar at the bottom lies on the home bar.
export const viewport: Viewport = { viewportFit: 'cover' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const docsTree = await getDocsTree();

  return (
    // The theme script may set data-theme before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript storageKey={THEME_KEY} />
        <PrintInLight />
      </head>
      <body className={styles.body}>
        <Providers>
          <div className={styles.page}>
            <SiteChrome>
              <SkipLink href="#main" />
              <SiteHeader docsTree={docsTree} />
            </SiteChrome>
            <div className={styles.content}>{children}</div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
