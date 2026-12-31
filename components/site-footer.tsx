/**
 * Site footer, one line on every page: the Site Footer of the library in its small form. The version of the installed
 * packages and their license stand at the start, GitHub and the legal links at the end. Imprint and Privacy must be
 * easy to find and reachable from every page (§ 5 DDG, Art. 13 GDPR), so they stay in the footer. It renders after
 * <main> (PageMain), so on docs pages it sits in the page column and the sidebar keeps its place to the end.
 */
import { FooterLink, Link, SiteFooter as Footer } from '@med-o/ui';
import { getManifest } from './manifest';
import { REPO_URL } from './site-data';

export async function SiteFooter() {
  const { version } = await getManifest();
  return (
    <Footer
      copyright={
        <>
          Version <Link href="/docs/overview/changelog">{version}</Link>, open source under the{' '}
          <Link href={`${REPO_URL}/blob/main/LICENSE`} target="_blank">
            MIT License
          </Link>
        </>
      }
      legal={
        <>
          <FooterLink href={REPO_URL} external target="_blank">
            GitHub
          </FooterLink>
          <FooterLink href="/imprint">Imprint</FooterLink>
          <FooterLink href="/privacy">Privacy</FooterLink>
        </>
      }
    />
  );
}
