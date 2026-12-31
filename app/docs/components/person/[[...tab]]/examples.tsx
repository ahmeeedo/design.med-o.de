/**
 * The examples of the Person page's MDX that need a layout around them: the three sizes side by side, a long name in
 * a narrow place and a second line that holds too much.
 */
'use client';

import { Stack } from '@med-o/ui/layout';
import { Person } from '@med-o/ui/person';

/** The three sizes below each other, the smallest first, so each height has its own line in a Measure. */
export function PersonSizes() {
  return (
    <Stack gap="content" align="start">
      <Person name="Lea Meyer" size="sm" />
      <Person name="Lea Meyer" description="Product designer" />
      <Person name="Lea Meyer" description="Product designer" size="lg" />
    </Stack>
  );
}

/** A name that is longer than its place. */
export function PersonNarrow() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-sm)', maxInlineSize: '100%' }}>
      <Person name="Maximiliane von Hohenberg-Lindqvist" description="maximiliane.hohenberg@example.com" />
    </div>
  );
}

/** The wrong way: several facts in the second line. */
export function PersonCrowded() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-md)', maxInlineSize: '100%' }}>
      <Person name="Sam Klein" description="Editor, Berlin, joined in 2023, last seen 2 hours ago" />
    </div>
  );
}
