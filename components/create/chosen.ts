/** The theme of Create, kept in the browser. Colors opens it with a theme that was just saved. */
import { useSyncExternalStore } from 'react';
import type { SavedTheme } from '../colors/check';
import { useSaved } from '../colors/saved';
import { DEFAULT, known, type Theme } from './theme';

const KEY = 'create-theme';
let current: Theme | undefined;
const listeners = new Set<() => void>();

function read(): Theme {
  if (current) return current;
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    current = known(typeof stored === 'object' && stored ? stored : {});
  } catch {
    current = DEFAULT;
  }
  return current;
}

export function write(theme: Theme) {
  current = theme;
  try {
    localStorage.setItem(KEY, JSON.stringify(theme));
  } catch {
    // Storage blocked: the theme lives as long as the page.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Another tab changed the theme.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    current = undefined;
    onChange();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

/** The static build renders the default look; the stored theme follows before the first paint. */
const useStoredTheme = () => useSyncExternalStore(subscribe, read, () => DEFAULT);
/** An own theme is the one saved on /colors: changed there, it changes here, and deleted there, the theme chosen before it is back. */
export function useTheme(): Theme {
  const theme = useStoredTheme();
  const saved = useSaved();
  return theme.own ? { ...theme, own: saved.find((each) => each.name === theme.own?.name) } : theme;
}

/** Create shows this theme from now on. Fonts and radius stay as they were. */
export const choose = (own: SavedTheme) => write({ ...read(), own });
