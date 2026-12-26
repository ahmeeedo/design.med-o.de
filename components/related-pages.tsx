/**
 * "Related" at the end of a page that names related pages in its front matter (`related`), as cards with the title and
 * the first sentence of each page. A page that wants to say why a page is related writes its own "## Related" instead;
 * the build stops when a page has both (docs-page.tsx).
 */
import { Card, Grid } from '@med-o/ui';
import { getDocs } from './docs-content';
import { Heading } from './heading';

/** The heading's id; "On this page" links to it. */
export const RELATED_ID = 'related';

const firstSentence = (text: string) => /^.*?[.!?](?=\s|$)/.exec(text)?.[0] ?? text;

export async function RelatedPages({ hrefs, from }: { hrefs: string[]; from: string }) {
  const docs = await getDocs();
  return (
    <section className="medo-prose">
      <Heading level={2} id={RELATED_ID}>
        Related
      </Heading>
      <Grid minItemSize="var(--medo-size-width-lg)">
        {hrefs.map((href) => {
          const page = docs.find((doc) => doc.href === href);
          if (!page) throw new Error(`${from}: the related page ${href} does not exist`);
          return <Card key={href} title={page.title} subtitle={firstSentence(page.summary)} href={href} density="compact" />;
        })}
      </Grid>
    </section>
  );
}
