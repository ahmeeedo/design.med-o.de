/**
 * The examples of the Color Swatch page's MDX that need more than one element: the four sizes, no color and
 * transparency, a token in both themes, the steps of a color family and a picker.
 */
'use client';

import { ColorSwatch, ColorSwatchPicker, ColorSwatchPickerItem } from '@med-o/ui/color-swatch';
import { Grid, Stack } from '@med-o/ui/layout';

const BRAND = 'var(--medo-color-action-primary)';

/** The four sizes below each other, so each height has its own line in a Measure. */
export function SwatchSizes() {
  return (
    <Stack gap="content" align="start">
      <ColorSwatch color={BRAND} colorName="Brand, extra small" size="xs" />
      <ColorSwatch color={BRAND} colorName="Brand, small" size="sm" />
      <ColorSwatch color={BRAND} colorName="Brand, medium" />
      <ColorSwatch color={BRAND} colorName="Brand, large" size="lg" />
    </Stack>
  );
}

/** No color, and a color that lets its ground through. */
export function SwatchSpecial() {
  return (
    <Stack gap="inline" align="start">
      <ColorSwatch color="transparent" label="No color" />
      <ColorSwatch color={`color-mix(in srgb, ${BRAND} 40%, transparent)`} label="Brand at 40%" />
    </Stack>
  );
}

/** One token in Light and in Dark: each sample stands in an element with its theme. */
export function SwatchPair() {
  return (
    <Stack direction="horizontal" gap="inline" align="center">
      <span style={{ display: 'inline-flex', gap: 'var(--medo-space-1)' }}>
        <span data-theme="light">
          <ColorSwatch color="var(--medo-color-data-1)" colorName="data-1, Light" size="sm" />
        </span>
        <span data-theme="dark">
          <ColorSwatch color="var(--medo-color-data-1)" colorName="data-1, Dark" size="sm" />
        </span>
      </span>
      <code className="medo-text-code-sm medo-text-primary">color-data-1</code>
    </Stack>
  );
}

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

/** The steps of the primary color as a palette. */
export function SwatchSteps() {
  return (
    <div style={{ inlineSize: '100%' }}>
      <Grid minItemSize="var(--medo-size-width-3xs)" gap="inline">
        {STEPS.map((step) => (
          <ColorSwatch key={step} layout="stacked" color={`var(--medo-color-primary-${step})`} colorName={`Primary ${step}`} label={step} />
        ))}
      </Grid>
    </div>
  );
}

const LABEL_COLORS = [
  { color: 'var(--medo-color-data-1)', name: 'Green' },
  { color: 'var(--medo-color-data-2)', name: 'Violet' },
  { color: 'var(--medo-color-data-3)', name: 'Orange' },
  { color: 'var(--medo-color-data-4)', name: 'Blue' },
  { color: 'var(--medo-color-data-5)', name: 'Pink' },
];

/** A picker for the color of a label. */
export function SwatchPicker() {
  return (
    <ColorSwatchPicker label="Label color" defaultValue={LABEL_COLORS[1].color}>
      {LABEL_COLORS.map((each) => (
        <ColorSwatchPickerItem key={each.color} color={each.color} colorName={each.name} />
      ))}
    </ColorSwatchPicker>
  );
}
