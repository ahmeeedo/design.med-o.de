/** The theme select with its list, loaded with the first press on the closed one (components/theme-select.tsx). */
'use client';

import { useEffect, useState } from 'react';
import type { Key } from 'react-aria-components';
import { Option, Select } from '@med-o/ui';
import { Moon, Sun, SunMoon } from 'lucide-react';
import { THEMES, setTheme, useTheme, type Theme } from './theme';

const ICONS: Record<Theme, React.ReactNode> = { system: <SunMoon />, light: <Sun />, dark: <Moon /> };

export function ThemeSelectList({ className }: { className?: string }) {
  const theme = useTheme();
  // It takes the focus first and opens then, so the focus has a place to return to when the list closes.
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsOpen(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <Select
      autoFocus
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      aria-label="Theme"
      leadingIcon={<SunMoon />}
      value={theme}
      onChange={(key: Key | null) => key && setTheme(key as Theme)}
      className={className}
    >
      {(Object.keys(THEMES) as Theme[]).map((id) => (
        <Option key={id} id={id} icon={ICONS[id]}>
          {THEMES[id]}
        </Option>
      ))}
    </Select>
  );
}
