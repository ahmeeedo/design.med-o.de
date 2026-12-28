/**
 * Theme select (System, Light, Dark) in the header of every page. The icon is its visible cue and "Theme" its name.
 * Every instance shows the same choice; see theme.ts for how it is stored.
 *
 * Most people never open it, so until the first press it is only the closed field, with the classes of the Select,
 * and the real one (components/theme-select-list.tsx) takes its place then, already open. That keeps about 25 kB away
 * from every page. On a phone it stays as it is: there the Select of the library opens the picker of the system too.
 * tests/keyboard.spec.mts compares both, so the closed field cannot look different from the real one.
 */
'use client';

import { useId } from 'react';
import { Button } from 'react-aria-components';
import { MOBILE_QUERY, useMediaQuery } from '@med-o/ui';
import { ChevronDown, SunMoon } from 'lucide-react';
import { useOnDemand } from './on-demand';
import { THEMES, setTheme, useTheme, type Theme } from './theme';

const loadList = () => import('./theme-select-list').then((module) => module.ThemeSelectList);

export function ThemeSelect({ className }: { className?: string }) {
  const theme = useTheme();
  const isPhone = useMediaQuery(MOBILE_QUERY);
  const id = useId();
  const { part: List, prepare, load } = useOnDemand(loadList);

  if (List) return <List className={`medo-keep-size ${className ?? ''}`} />;
  return (
    <div className={`medo-field medo-select medo-keep-size ${className ?? ''}`}>
      <div className="medo-input medo-input--md medo-select__field">
        <Button
          id={id}
          className="medo-select__trigger"
          aria-label="Theme"
          aria-labelledby={`${id}-value ${id}`}
          aria-haspopup="listbox"
          aria-expanded={false}
          aria-hidden={isPhone || undefined}
          excludeFromTabOrder={isPhone}
          onHoverStart={prepare}
          onFocus={prepare}
          onPress={load}
          onKeyDown={(event) => (event.key === 'ArrowDown' || event.key === 'ArrowUp' ? load() : event.continuePropagation())}
        >
          <span className="medo-input__icon" aria-hidden="true">
            <SunMoon />
          </span>
          <span id={`${id}-value`} className="medo-select__value">
            {THEMES[theme]}
          </span>
          <span className="medo-select__chevron" aria-hidden="true">
            <ChevronDown />
          </span>
        </Button>
        {isPhone && (
          <select className="medo-select__native" aria-label="Theme" value={theme} onChange={(event) => setTheme(event.target.value as Theme)}>
            {Object.entries(THEMES).map(([key, name]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}
