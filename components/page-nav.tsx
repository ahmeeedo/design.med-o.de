/**
 * The way on at the end of a docs page, as the PreviousNext of the library: the page before and the page after it in
 * the order of the sidebar, across the areas. Tabs are parts of one page, so a tab links to the neighbor pages too.
 * The first page has no previous one, the last no next one. Server component.
 */
import { PreviousNext } from '@med-o/ui';
import { getDocs, type DocPage } from './docs-content';

export async function PageNav({ doc }: { doc: DocPage }) {
  const pages = (await getDocs()).filter((page) => page.href === page.pageHref && !page.unlisted);
  if (doc.unlisted) return null;
  const index = pages.findIndex((page) => page.href === doc.pageHref);
  const previous = pages[index - 1];
  const next = pages[index + 1];
  if (!previous && !next) return null;
  return (
    <div data-pagefind-ignore="all">
      <PreviousNext previous={previous && { href: previous.href, title: previous.title }} next={next && { href: next.href, title: next.title }} />
    </div>
  );
}
