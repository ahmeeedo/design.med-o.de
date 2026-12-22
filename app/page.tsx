/**
 * Home (Figma "Explorations · Home hero": 37:2288, 55:4578, 55:5594, mobile 78:2827): one screen high – the intro on
 * the left (what's new, headline, the install command, Get started and Browse components) and the live examples on
 * the right, three sets switched with tabs; the examples run off the right and bottom edge of the screen. Below
 * 1024 px the intro comes first and the examples follow as a row.
 * The install command is highlighted here at build time; no highlighting code reaches the browser.
 */
import type { Metadata } from 'next';
import { Button, Link, Stack } from '@med-o/ui';
import ui from '@med-o/ui/package.json';
import { ArrowRight } from 'lucide-react';
import { HomeExamples } from '../components/examples/lazy';
import { Install } from '../components/install';
import { PageMain } from '../components/page-main';
import { pageMetadata } from '../components/site-metadata';
import { STORYBOOK_URL } from '../components/site-data';
import styles from './home.module.css';

export const metadata: Metadata = pageMetadata({ path: '/' });

/** "0.19" for 0.19.0: the release line the link announces. */
const RELEASE = ui.version.split('.').slice(0, 2).join('.');

export default function Home() {
  return (
    <PageMain className={styles.main}>
      <div className={styles.hero}>
        <Stack gap="items" className={styles.intro} data-pagefind-body data-pagefind-meta="area:Pages">
          <Link href="/updates" variant="standalone" size="sm" arrow>
            {`What's new in version ${RELEASE}`}
          </Link>
          <h1 className={`medo-text-display-xl ${styles.title}`} data-pagefind-meta="title:Home">Build accessible products faster.</h1>
          <p className="medo-text-body-lg medo-text-secondary">
            Tokens, styles and React components for software and websites. WCAG 2.2 AA, Light and Dark, ready for your
            brand.
          </p>
          <Install packages="@med-o/ui @med-o/design-tokens" />
          <div className={styles.actions} data-pagefind-ignore="all">
            <Button href="/docs/overview/getting-started" size="lg" endIcon={<ArrowRight />}>
              Get started
            </Button>
            <Button href={STORYBOOK_URL} variant="secondary" size="lg">
              Browse components
            </Button>
          </div>
        </Stack>
        <HomeExamples />
      </div>
    </PageMain>
  );
}
