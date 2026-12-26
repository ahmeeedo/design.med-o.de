/**
 * The Divider on its docs page: the Playground stage. A line alone says nothing, so the stage puts it between two
 * texts of an account page, below each other or side by side. The Playground passes the value by name (`orientation`).
 */
'use client';

import { Divider, type DividerProps } from '@med-o/ui/divider';
import { Stack } from '@med-o/ui/layout';

export function DividerPlayground({ orientation = 'horizontal' }: Pick<DividerProps, 'orientation'>) {
  if (orientation === 'vertical') {
    return (
      <Stack direction="horizontal" gap="content" align="center">
        <p className="medo-text-body-md">12 projects</p>
        <Divider orientation="vertical" />
        <p className="medo-text-body-md">48 people</p>
      </Stack>
    );
  }
  return (
    <Stack style={{ flexBasis: 'var(--medo-size-width-xl)', minInlineSize: 'var(--medo-space-0)' }}>
      <p className="medo-text-body-md">Your plan renews on March 1.</p>
      <Divider />
      <p className="medo-text-body-md">You can cancel at any time.</p>
    </Stack>
  );
}
