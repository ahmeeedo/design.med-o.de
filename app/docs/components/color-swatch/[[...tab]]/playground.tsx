/**
 * The Color Swatch on its docs page: the Playground stage. The color, its name and its value are texts and stay in
 * Storybook, so the stage brings the brand color with both. The Playground passes the control values by name (`size`,
 * `shape`, `layout`, `allowsCopying`); a stacked sample gets a place of a fixed width, as a tile of a palette has.
 */
'use client';

import { ColorSwatch, type ColorSwatchProps } from '@med-o/ui/color-swatch';

export function ColorSwatchPlayground({ size, shape, layout, allowsCopying }: Pick<ColorSwatchProps, 'size' | 'shape' | 'layout' | 'allowsCopying'>) {
  const swatch = <ColorSwatch color="var(--medo-color-action-primary)" label="Brand" value="#005F54" size={size} shape={shape} layout={layout} allowsCopying={allowsCopying} />;
  return layout === 'stacked' ? <div style={{ inlineSize: 'var(--medo-size-width-2xs)' }}>{swatch}</div> : swatch;
}
