/**
 * The examples of the Color Field page's MDX that need more than props: the width of a field in a form, the three
 * sizes below each other and a field that offers colors, which are a list.
 */
'use client';

import type { ReactNode } from 'react';
import { ColorField } from '@med-o/ui/color-field';
import { Stack } from '@med-o/ui/layout';

/** The width of a field for a short value. In the frame of an example a field alone would be as narrow as its content. */
export function ColorWidth({ children }: { children: ReactNode }) {
  return <div style={{ inlineSize: 'var(--medo-size-width-md)', maxInlineSize: '100%' }}>{children}</div>;
}

/** The three sizes, each with its own height line in a Measure. */
export function ColorSizes() {
  return (
    <ColorWidth>
      <Stack gap="content">
        <ColorField aria-label="Theme color, small" size="sm" defaultValue="#7139BF" />
        <ColorField aria-label="Theme color, medium" defaultValue="#7139BF" />
        <ColorField aria-label="Theme color, large" size="lg" defaultValue="#7139BF" />
      </Stack>
    </ColorWidth>
  );
}

const BRAND = [
  { color: '#005F54', colorName: 'Green' },
  { color: '#7139BF', colorName: 'Violet' },
  { color: '#C2410C', colorName: 'Orange' },
  { color: '#0369A1', colorName: 'Blue' },
  { color: '#BE185D', colorName: 'Pink' },
  { color: '#0F172B', colorName: 'Ink' },
];

/** A panel that offers the colors of a brand. */
export function ColorWithSwatches() {
  return (
    <ColorWidth>
      <ColorField label="Color of the series" defaultValue="#005F54" swatches={BRAND} swatchesLabel="Brand colors" />
    </ColorWidth>
  );
}
