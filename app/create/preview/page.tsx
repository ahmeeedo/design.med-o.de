/**
 * The patterns in the frame of Create, /create/preview: the cards of Home, all of them, in the look the frame carries
 * (components/create/preview.tsx). A page for that frame and no content, so search engines and the search of the site
 * leave it out. One component in the frame is a page of its own route: components/component-route.tsx.
 */
import type { Metadata } from 'next';
import { Container } from '@med-o/ui';
import { Preview } from '../../../components/create/preview';
import { Patterns } from '../../../components/examples/home-examples';
import { PageMain } from '../../../components/page-main';

export const metadata: Metadata = { title: 'Patterns, preview', robots: { index: false } };

export default function Page() {
  return (
    <PageMain>
      <Container size="full">
        <Preview>
          <h1 className="medo-visually-hidden">Patterns</h1>
          <Patterns />
        </Preview>
      </Container>
    </PageMain>
  );
}
