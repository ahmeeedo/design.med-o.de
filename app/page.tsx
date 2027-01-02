/**
 * Home: the intro in the middle (what is new, the headline, the install command, Get started and Browse components),
 * then live examples as a wall of cards. Its end fades out above the question that leads to Create.
 * The install command is highlighted here at build time; no highlighting code reaches the browser.
 */
import type { Metadata } from 'next';
import { Button, Link } from '@med-o/ui';
import ui from '@med-o/ui/package.json';
import { ArrowRight } from 'lucide-react';
import { HomeExamples } from '../components/examples/lazy';
import { Install } from '../components/install';
import { JsonLd, homeGraph } from '../components/json-ld';
import { PageMain } from '../components/page-main';
import { pageMetadata } from '../components/site-metadata';
import styles from './home.module.css';

export const metadata: Metadata = pageMetadata({ path: '/' });

/** "0.19" for 0.19.0: the release line the link announces. */
const RELEASE = ui.version.split('.').slice(0, 2).join('.');

export default function Home() {
  return (
    <PageMain className={styles.main}>
      <JsonLd graph={homeGraph(ui.version)} />
      <section className={styles.intro} data-pagefind-body data-pagefind-meta="area:Pages">
        <Link href="/docs/overview/changelog" variant="standalone" size="sm" arrow>
          {`What’s new in version ${RELEASE}`}
        </Link>
        <h1 className={`medo-text-display-xl ${styles.title}`} data-pagefind-meta="title:Home">
          Build accessible products faster.
        </h1>
        <p className={`medo-text-body-lg medo-text-secondary ${styles.lead}`}>
          An open-source design system for digital products: tokens, styles and React components. Built for WCAG 2.2 AA, in Light and Dark, ready for your
          brand.
        </p>
        <div className={styles.install}>
          <Install packages="@med-o/ui @med-o/design-tokens" />
        </div>
        <div className={styles.actions} data-pagefind-ignore="all">
          <Button href="/docs/overview/getting-started" size="lg" endIcon={<ArrowRight />}>
            Get started
          </Button>
          <Button href="/docs/components" variant="secondary" size="lg">
            Browse components
          </Button>
        </div>
      </section>
      <section className={styles.wall} aria-label="Live examples" data-pagefind-ignore="all">
        <HomeExamples />
        <div className={styles.more}>
          <h2 className="medo-text-heading-lg">See every component in your own style</h2>
          <Button href="/create" size="lg" endIcon={<ArrowRight />}>
            Create your theme
          </Button>
        </div>
      </section>
    </PageMain>
  );
}
