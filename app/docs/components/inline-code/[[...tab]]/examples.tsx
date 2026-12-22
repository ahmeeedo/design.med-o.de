/**
 * The examples of the Inline Code page's MDX: inline code inside a sentence, on the default surface of the example
 * frame, as in a card or a dialog.
 */
'use client';

import type { ReactNode } from 'react';

/** A sentence in a body text style, at most 400 px wide, as the MDX passes it. */
export function InlineCodeText({ children, size = 'md' }: { children: ReactNode; size?: 'lg' | 'md' | 'sm' }) {
  return (
    <div style={{ maxInlineSize: 'var(--medo-size-width-2xl)' }}>
      <p className={`medo-text-body-${size} medo-text-primary`}>{children}</p>
    </div>
  );
}
