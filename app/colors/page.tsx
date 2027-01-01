/**
 * Colors, /colors: make a theme from a color of your own and see whether it is accessible, or measure the contrast
 * of two colors (components/colors). The pairs to check come from the token package at build time.
 */
import type { Metadata } from 'next';
import { Container } from '@med-o/ui';
import { Colors } from '../../components/colors/colors';
import styles from '../../components/colors/colors.module.css';
import { HowItWorks } from '../../components/colors/how-it-works';
import { getRules } from '../../components/create/theme-colors';
import hero from '../../components/docs-hero.module.css';
import { PageMain } from '../../components/page-main';
import { PageTitle } from '../../components/page-title';
import { pageMetadata } from '../../components/site-metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Color checker',
  description: 'Make a theme from your own colors, see whether it is accessible, and measure the contrast of two colors.',
  path: '/colors',
});

export default async function Page() {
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
        <Colors rules={rules} />
      </Container>
    </PageMain>
  );
}
