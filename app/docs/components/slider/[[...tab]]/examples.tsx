/**
 * The examples of the Slider page that need more than MDX can write: a surface for the sliders, and the SliderField,
 * which holds its value in state. Every slider has its own name, because all of them are on one page.
 */
'use client';

import { useState, type ReactNode } from 'react';
import { SliderField } from '@med-o/ui/slider';

/** Outside the components, so a slider keeps one number format. */
const PERCENT = { style: 'percent', maximumFractionDigits: 0 } as const;
const MEGABYTE = { style: 'unit', unit: 'megabyte' } as const;

/**
 * A piece of surface/default with a width, as a settings or filter panel has in a product. A slider fills its
 * container, and its rail is made for this surface: on the example frame it would be hard to see.
 */
export function SliderPanel({ children, width = 'xl' }: { children: ReactNode; width?: 'xl' | '2xl' }) {
  return (
    <div
      style={{
        flexBasis: `var(--medo-size-width-${width})`,
        padding: 'var(--medo-space-4)',
        borderRadius: 'var(--medo-radius-md)',
        backgroundColor: 'var(--medo-color-surface-default)',
      }}
    >
      {children}
    </div>
  );
}

/** One value with its input after the track: drag for a rough value, type for an exact one. */
export function SliderFieldSingle() {
  const [warning, setWarning] = useState(0.8);
  return (
    <SliderPanel width="2xl">
      <SliderField label="Storage warning" value={warning} onChange={setWarning} maxValue={1} step={0.01} formatOptions={PERCENT} />
    </SliderPanel>
  );
}

/** A range with one input per thumb below the track, as in a file filter. */
export function SliderFieldRange() {
  const [size, setSize] = useState([20, 200]);
  return (
    <SliderPanel width="2xl">
      <SliderField
        label="File size"
        value={size}
        onChange={setSize}
        maxValue={500}
        step={10}
        formatOptions={MEGABYTE}
        thumbLabels={['Minimum file size', 'Maximum file size']}
      />
    </SliderPanel>
  );
}
