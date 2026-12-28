/**
 * The logo of GitHub from its own kit, as high as an icon in a button (public/brands/README.md). It may not be
 * recolored, so Dark shows the white file of the kit. The button names the target, so the logo is decorative.
 * A plain <img>: the files are SVGs that nothing resizes, and next/image would add its script to every page.
 */
/* eslint-disable @next/next/no-img-element */
import styles from './brand-logo.module.css';

export function GitHubLogo() {
  return (
    <>
      <img src="/brands/github.svg" alt="" width={98} height={96} className={`${styles.logo} ${styles.light}`} />
      <img src="/brands/github-white.svg" alt="" width={98} height={96} className={`${styles.logo} ${styles.dark}`} />
    </>
  );
}
