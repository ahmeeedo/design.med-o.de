/**
 * The last resort: the frame of the site itself broke, so this page brings its own <html>, with the styles of the site
 * and without its header. React writes <html> anew for it, and the chosen theme has to be set again.
 */
'use client';

import { useLayoutEffect } from 'react';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import '@fontsource/dm-sans/700.css';
import '@med-o/design-tokens/css/tokens.css';
import '@med-o/design-tokens/css/typography.css';
import '@med-o/design-tokens/css/base.css';
import '@med-o/ui/styles.css';
import { LoadFailure } from '../components/load-failure';
import { restoreTheme } from '../components/theme';

export default function SiteError({ error }: { error: Error }) {
  useLayoutEffect(restoreTheme, []);
  return (
    <html lang="en">
      <head>
        <title>This page did not load | med.o Design System</title>
      </head>
      <body>
        <LoadFailure error={error} />
      </body>
    </html>
  );
}
