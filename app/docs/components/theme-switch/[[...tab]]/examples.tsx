/**
 * The examples of the Theme Switch page's MDX. A switch without a value sets the theme of the whole page, and this
 * site has its own switch in the header. So every example keeps its choice to itself (`value`, `onChange`): it shows
 * how the switch looks and behaves and leaves the page alone.
 */
'use client';

import { useState } from 'react';
import { Stack } from '@med-o/ui/layout';
import { Switch } from '@med-o/ui/switch';
import { ThemeSwitch, type ThemeSwitchProps } from '@med-o/ui/theme-switch';

type Choice = NonNullable<ThemeSwitchProps['value']>;

/** One switch with a choice of its own. */
export function ThemeSwitchDemo({ start = 'system', ...props }: Omit<ThemeSwitchProps, 'value' | 'onChange'> & { start?: Choice }) {
  const [theme, setTheme] = useState<Choice>(start);
  return <ThemeSwitch {...props} value={theme} onChange={setTheme} />;
}

/** Both sizes, each with its own height line in a Measure. */
export function ThemeSwitchSizes() {
  return (
    <Stack gap="content" align="start">
      <ThemeSwitchDemo aria-label="Appearance, medium" />
      <ThemeSwitchDemo aria-label="Appearance, large" size="lg" />
    </Stack>
  );
}

/** The wrong way: on or off, with no way to follow the device. */
export function ThemeSwitchWrong() {
  return <Switch>Dark mode</Switch>;
}
