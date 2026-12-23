/**
 * Site logo: wordmark plus "Design System", a link to the home page. Both wordmark files are in the HTML; CSS shows
 * the one that fits the theme, so the logo is right before any script runs. From 768 to 1023 px only the wordmark
 * shows, so the page links fit next to it.
 * A plain <img>: the files are SVGs that nothing resizes, and next/image would add its script to every page.
 */
/* eslint-disable @next/next/no-img-element */
import NextLink from 'next/link';
import styles from './site-logo.module.css';

// Intrinsic size of the SVGs (viewBox 1000 × 233.84). CSS sets the rendered height.
const SIZE = { width: 1000, height: 234 };

export function SiteLogo() {
  return (
    <NextLink href="/" className={styles.logo} aria-label="med.o Design System home">
      <img src="/logo-rgb.svg" alt="" {...SIZE} className={`${styles.wordmark} ${styles.rgb}`} />
      <img src="/logo-white.svg" alt="" {...SIZE} className={`${styles.wordmark} ${styles.white}`} />
      <span className={styles.divider} aria-hidden="true" />
      <span className={`medo-text-label-md medo-text-secondary ${styles.name}`}>Design System</span>
    </NextLink>
  );
}
