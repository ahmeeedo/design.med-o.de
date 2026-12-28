/**
 * The way on at the end of a docs page: the page before and the page after it in the order of the sidebar, across
 * the areas. Tabs are parts of one page, so a tab links to the neighbor pages too. The first page has no previous
 * one, the last no next one. Server component.
 */
import { Link } from '@med-o/ui';
import { getDocs, type DocPage } from './docs-content';
import styles from './page-nav.module.css';

export async function PageNav({ doc }: { doc: DocPage }) {
  const pages = (await getDocs()).filter((page) => page.href === page.pageHref && !page.unlisted);
  if (doc.unlisted) return null;
  const index = pages.findIndex((page) => page.href === doc.pageHref);
  const previous = pages[index - 1];
  const next = pages[index + 1];
  if (!previous && !next) return null;
  return (
    <nav aria-label="Previous and next page" className={styles.nav} data-pagefind-ignore="all">
      {previous && (
        <p className={styles.previous}>
          <span className="medo-text-caption medo-text-secondary">Previous</span>
          <Link href={previous.href} variant="standalone">
            {previous.title}
          </Link>
        </p>
      )}
      {next && (
        <p className={styles.next}>
          <span className="medo-text-caption medo-text-secondary">Next</span>
          <Link href={next.href} variant="standalone" arrow>
            {next.title}
          </Link>
        </p>
      )}
    </nav>
  );
}
