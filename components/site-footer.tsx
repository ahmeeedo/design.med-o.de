/**
 * Site footer, one line on every page: the version of the installed packages and their license on the left, GitHub and
 * the legal links on the right. Imprint and Privacy must be easy to find and reachable from every page (§ 5 DDG,
 * Art. 13 GDPR), so they stay in the footer. It renders after <main> (PageMain), so on docs pages it sits in the page
 * column and the sidebar keeps its place to the end.
 */
import { Container, Link, Stack } from '@med-o/ui';
import { getManifest } from './manifest';
import { REPO_URL } from './site-data';
import styles from './site-footer.module.css';

const LINKS = [
  { label: 'GitHub', href: REPO_URL, external: true },
  { label: 'Imprint', href: '/imprint' },
  { label: 'Privacy', href: '/privacy' },
];

export async function SiteFooter() {
  const { version } = await getManifest();
  return (
    <footer className={styles.footer}>
      <Container>
        <Stack direction="horizontal" justify="between" align="center" gap="content" wrap>
          <p className="medo-text-body-sm medo-text-secondary">
            Version{' '}
            <Link href="/docs/overview/changelog">{version}</Link>, open source under the{' '}
            <Link href={`${REPO_URL}/blob/main/LICENSE`} target="_blank">
              MIT License
            </Link>
          </p>
          <nav aria-label="Footer">
            <Stack direction="horizontal" gap="content" wrap>
              {LINKS.map(({ label, href, external }) => (
                <Link key={href} href={href} variant="standalone" size="sm" external={external} target={external ? '_blank' : undefined}>
                  {label}
                </Link>
              ))}
            </Stack>
          </nav>
        </Stack>
      </Container>
    </footer>
  );
}
