/**
 * The Theme Switch on its docs page: the Playground stage. It keeps the choice to itself, so the page stays as it is
 * (see examples.tsx), and gives the select its label. The Playground passes the control values by name (`variant`,
 * `size`, `content`).
 */
'use client';

import type { ThemeSwitchProps } from '@med-o/ui/theme-switch';
import { ThemeSwitchDemo } from './examples';

export function ThemeSwitchPlayground({ variant, size, content }: Pick<ThemeSwitchProps, 'variant' | 'size' | 'content'>) {
  return <ThemeSwitchDemo key={variant} variant={variant} size={size} content={content} label={variant === 'select' ? 'Appearance' : undefined} />;
}
