/**
 * A token name in a table that copies its CSS variable on click: `surface-raised` copies var(--medo-color-surface-raised),
 * ready for a stylesheet. A color token shows its color before the name, in the theme of the page. The icon tells what
 * a click does and that it worked. token-cell.tsx decides which cells are tokens.
 */
'use client';

import { useEffect, useState } from 'react';
import { Button } from 'react-aria-components';
import { Check, Copy } from 'lucide-react';
import styles from './token-name.module.css';

/** How long the check stays, as at the copy button of a code block. */
const SHOWN = 2000;

/** Copies a text and says for a moment that it did. */
export function useCopy(text: string) {
  const [isCopied, setCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = window.setTimeout(() => setCopied(false), SHOWN);
    return () => window.clearTimeout(timer);
  }, [isCopied]);

  return { isCopied, copy: () => navigator.clipboard.writeText(text).then(() => setCopied(true)) };
}

export function TokenName({ name, cssVar, isColor }: { name: string; cssVar: string; isColor: boolean }) {
  const { isCopied, copy } = useCopy(`var(${cssVar})`);

  return (
    <>
      <Button className={styles.token} onPress={copy}>
        {isColor && <span aria-hidden="true" className={styles.swatch} style={{ background: `var(${cssVar})` }} />}
        <span>
          {name}
          <span className="medo-visually-hidden"> copy as CSS variable</span>
        </span>
        <span aria-hidden="true" className={styles.icon} data-copied={isCopied || undefined}>
          {isCopied ? <Check /> : <Copy />}
        </span>
      </Button>
      <span role="status" className="medo-visually-hidden">
        {isCopied && 'Copied'}
      </span>
    </>
  );
}
