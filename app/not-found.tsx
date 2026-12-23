/**
 * 404 page: the static export writes it as 404.html, which nginx serves for unknown paths. Whoever lands here looked
 * for something, so the search comes first, then the four pages most people want.
 */
import type { Metadata } from 'next';
import { Card, Container, Grid, Stack } from '@med-o/ui';
import { PageMain } from '../components/page-main';
import { PageTitle } from '../components/page-title';
import { SearchFieldButton } from '../components/search-field-button';

export const metadata: Metadata = { title: 'Page not found' };

const PAGES = [
  { title: 'Introduction', subtitle: 'What med.o is and what you get.', href: '/docs/overview/introduction' },
  { title: 'Getting started', subtitle: 'From an empty project to a first screen.', href: '/docs/overview/getting-started' },
  { title: 'Components', subtitle: 'Every component with a picture and its status.', href: '/docs/components' },
  { title: 'Changelog', subtitle: 'Every release and what changed in it.', href: '/docs/overview/changelog' },
];

export default function NotFound() {
  return (
    <PageMain>
      <Container size="prose">
        <Stack gap="group">
          <Stack gap="content">
            <PageTitle>Page not found</PageTitle>
            <p className="medo-text-body-lg medo-text-secondary">
              This page does not exist or has moved. Search for it, or start from one of these pages.
            </p>
            <SearchFieldButton />
          </Stack>
          <Grid minItemSize="var(--medo-size-width-lg)">
            {PAGES.map((page) => (
              <Card key={page.href} headingLevel={2} density="compact" {...page} />
            ))}
          </Grid>
        </Stack>
      </Container>
    </PageMain>
  );
}
