/**
 * The Key on its docs page: the Playground stage. It shows a shortcut of two keys, so the look and the size show on
 * more than one key; the inverse look stands on a dark surface, where it belongs. The Playground passes the control
 * values by name (`variant`, `size`).
 */
'use client';

import { Shortcut, type KeyProps } from '@med-o/ui/key';

export function KeyPlayground({ variant = 'boxed', size }: Pick<KeyProps, 'variant' | 'size'>) {
  const shortcut = <Shortcut keys="Mod+K" variant={variant} size={size} />;
  if (variant !== 'inverse') return shortcut;
  return (
    <span style={{ display: 'inline-flex', padding: 'var(--medo-space-2) var(--medo-space-3)', borderRadius: 'var(--medo-radius-sm)', background: 'var(--medo-color-surface-inverse)' }}>
      {shortcut}
    </span>
  );
}
