/**
 * What stands in the place of a page that broke: a title, one sentence and a way on, in the look of the site. When only
 * a script is gone, because a new release went online while the page was open, the page loads again by itself, once
 * (fresh-page.ts), and nobody sees this. app/error.tsx shows it below the header, app/global-error.tsx as a whole page.
 */
'use client';

import { useEffect, useState } from 'react';
import { Button, Container, Link, Stack } from '@med-o/ui';
import { isScriptGone, renewPage } from './fresh-page';
import { PageTitle } from './page-title';

export function LoadFailure({ error }: { error: Error }) {
  // Nothing shows while the page may still load again by itself.
  const [isShown, setShown] = useState(!isScriptGone(error));
  useEffect(() => {
    if (!isScriptGone(error)) return;
    void renewPage().then((loads) => loads || setShown(true));
  }, [error]);
  if (!isShown) return null;
  return (
    <main id="main" tabIndex={-1}>
      <Container size="prose" style={{ paddingBlock: 'var(--medo-layout-gap-section)' }}>
        <Stack gap="content" align="start" role="alert">
          <PageTitle>This page did not load</PageTitle>
          <p className="medo-text-body-lg medo-text-secondary">Something went wrong on our side, or your connection was lost for a moment. Load the page again to go on.</p>
          <Stack direction="horizontal" gap="content" align="center" wrap>
            <Button onPress={() => window.location.reload()}>Load again</Button>
            {/* A plain load: the part of the page that changes pages may be the one that broke. */}
            <Link href="/" variant="standalone" target="_self">
              Go to the home page
            </Link>
          </Stack>
        </Stack>
      </Container>
    </main>
  );
}
