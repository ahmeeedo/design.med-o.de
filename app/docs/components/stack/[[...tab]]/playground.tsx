/**
 * The Stack on its docs page: the Playground stage. A Stack shows nothing without items, so the stage fills it with
 * the toolbar of a file page – buttons, a short text and a badge, of different heights – and draws a dashed line
 * around it, so alignment and wrapping can be seen. The Playground passes the control values by name (`direction`,
 * `gap`, `align`, `justify`, `wrap`, `children`); an unset choice arrives as `'none'`.
 */
'use client';

import type { CSSProperties } from 'react';
import { Badge } from '@med-o/ui/badge';
import { Button } from '@med-o/ui/button';
import { Stack, type StackProps } from '@med-o/ui/layout';

type Choice<T> = T | 'none';

/** `'none'` is the Playground's word for a prop that is not set. */
const set = <T extends string>(value: Choice<T> | undefined): T | undefined => (value === 'none' ? undefined : value);

/** The line around the Stack. An outline takes no space, so it does not change the layout it shows. */
const edges: CSSProperties = { outline: 'var(--medo-border-width-thin) dashed var(--medo-color-border-strong)' };

/** The text keeps its width like the buttons next to it, so a row that is too long runs over the line as a whole. */
const fixed: CSSProperties = { flex: 'none' };

/** A vertical Stack is only as high as its items; the extra height gives `justify` room to show. */
const room: CSSProperties = { minBlockSize: 'var(--medo-size-width-sm)' };

export function StackPlayground({
  direction = 'vertical',
  gap,
  align,
  justify,
  wrap,
  children = 'three',
}: {
  direction?: StackProps['direction'];
  gap?: Choice<NonNullable<StackProps['gap']>>;
  align?: Choice<NonNullable<StackProps['align']>>;
  justify?: Choice<NonNullable<StackProps['justify']>>;
  wrap?: boolean;
  children?: 'three' | 'six';
}) {
  return (
    <div className="medo-stack medo-gap-inline" style={{ inlineSize: 'var(--medo-size-width-2xl)' }}>
      <Stack
        direction={direction}
        gap={set(gap)}
        align={set(align)}
        justify={set(justify)}
        wrap={wrap}
        style={direction === 'vertical' ? { ...edges, ...room } : edges}
      >
        <Button>Upload</Button>
        <Button variant="secondary">New folder</Button>
        <p className="medo-text-body-sm medo-text-secondary" style={fixed}>
          12 files, 3 shared
        </p>
        {children === 'six' && (
          <>
            <Button variant="secondary">Rename</Button>
            <Button variant="ghost">Move</Button>
            <Badge tone="success">Synced</Badge>
          </>
        )}
      </Stack>
      <p className="medo-text-caption medo-text-secondary">The dashed line marks the edges of the Stack.</p>
    </div>
  );
}
