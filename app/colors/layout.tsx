/**
 * Color checker, /colors and /colors/contrast: the header and the tabs of both tools (components/colors). The pairs to
 * check come from the token package at build time.
 */
import type { ReactNode } from 'react';
import { Container } from '@med-o/ui';
import { Colors } from '../../components/colors/colors';
import styles from '../../components/colors/colors.module.css';
import { HowItWorks } from '../../components/colors/how-it-works';
import { getRules } from '../../components/create/theme-colors';
import hero from '../../components/docs-hero.module.css';
import { PageMain } from '../../components/page-main';
import { PageTitle } from '../../components/page-title';

export default async function Layout({ children }: { children: ReactNode }) {
  const rules = await getRules();
  return (
    <PageMain>
      <Container size="xl" className="medo-stack medo-gap-group">
        <header className={`${hero.hero} ${styles.hero}`} data-pagefind-body data-pagefind-meta="area:Pages">
          <div className="medo-stack medo-gap-content">
            <PageTitle>Color checker</PageTitle>
            <p className={`medo-text-body-lg medo-text-secondary ${hero.excerpt}`}>
              Find out whether your colors work with med.o. Make a theme from them and use it in Create, or measure the contrast of any two colors.
            </p>
          </div>
          <HowItWorks checks={rules.pairs.length * 2} />
        </header>
        <Colors>{children}</Colors>
      </Container>
    </PageMain>
  );
}
