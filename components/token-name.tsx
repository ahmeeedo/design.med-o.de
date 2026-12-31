/**
 * A token name in a table that copies its CSS variable with a press: `surface-raised` copies
 * var(--medo-color-surface-raised), ready for a stylesheet. It is the Copy Value of the library; a color token shows
 * its color before the name, in the theme of the page, as the smallest Color Swatch, which only shows a color.
 * token-cell.tsx decides which cells are tokens.
 */
import { ColorSwatch } from '@med-o/ui/color-swatch';
import { CopyValue } from '@med-o/ui/copy-button';
import styles from './token-name.module.css';

export function TokenName({ name, cssVar, isColor }: { name: string; cssVar: string; isColor: boolean }) {
  return (
    <CopyValue value={`var(${cssVar})`} isCode className={styles.token}>
      {isColor && <ColorSwatch color={`var(${cssVar})`} size="xs" aria-hidden="true" />}
      {name}
      <span className="medo-visually-hidden"> as CSS variable</span>
    </CopyValue>
  );
}
