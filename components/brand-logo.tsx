/**
 * A brand's logo from its own kit, 32 px high, or 20 px as the icon of a button. Only the logos the kits allow here; a
 * brand without one shows its name as text (public/brands/README.md). GitHub may not be recolored, so Dark shows the
 * kit's white file. The name stands beside it or on the button, so the logo is decorative.
 * A plain <img>: the files are SVGs that nothing resizes, and next/image would add its script to every page.
 */
/* eslint-disable @next/next/no-img-element */
import styles from './brand-logo.module.css';

const LOGOS: Record<string, { width: number; height: number; white?: boolean }> = {
  github: { width: 98, height: 96, white: true },
  storybook: { width: 52, height: 64 },
  figma: { width: 400, height: 600 },
};

export function BrandLogo({ logo, size = 'md' }: { logo: string; size?: 'icon' | 'md' }) {
  const entry = LOGOS[logo];
  if (!entry) return null;
  const { white, ...dimensions } = entry;
  const className = size === 'icon' ? `${styles.logo} ${styles.icon}` : styles.logo;
  if (!white) return <img src={`/brands/${logo}.svg`} alt="" {...dimensions} className={className} />;
  return (
    <>
      <img src={`/brands/${logo}.svg`} alt="" {...dimensions} className={`${className} ${styles.light}`} />
      <img src={`/brands/${logo}-white.svg`} alt="" {...dimensions} className={`${className} ${styles.dark}`} />
    </>
  );
}
