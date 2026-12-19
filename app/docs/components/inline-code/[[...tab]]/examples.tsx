/**
 * The examples of the Inline code page's MDX. Inline code has the background of the example frame (surface-subtle),
 * so every sentence sits on a default surface, as a card or a dialog gives it in a product.
 */
'use client';

import type { ReactNode } from 'react';

/** A sentence in a body text style on a default surface, at most 400 px wide, as the MDX passes it. */
export function InlineCodeText({ children, size = 'md' }: { children: ReactNode; size?: 'lg' | 'md' | 'sm' }) {
  return (
    <div
      style={{
        maxInlineSize: 'var(--medo-size-width-2xl)',
        padding: 'var(--medo-space-3)',
        borderRadius: 'var(--medo-radius-md)',
        background: 'var(--medo-color-surface-default)',
      }}
    >
      <p className={`medo-text-body-${size} medo-text-primary`}>{children}</p>
    </div>
  );
}
