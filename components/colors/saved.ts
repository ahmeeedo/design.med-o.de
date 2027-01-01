/** Themes people saved on /colors: a name, the two colors and the way they work, kept in the browser. Twelve at most. */
import { useSyncExternalStore } from 'react';
import { isSaved, type SavedTheme } from './check';

const KEY = 'medo-themes';
const NONE: SavedTheme[] = [];
let saved: SavedTheme[] | undefined;
const listeners = new Set<() => void>();

function read() {
  if (saved) return saved;
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    saved = Array.isArray(stored) ? stored.filter(isSaved).slice(0, 12) : NONE;
  } catch {
    saved = NONE;
  }
  return saved;
}
function write(next: SavedTheme[]) {
  saved = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage blocked: the themes live as long as the page.
  }
  listeners.forEach((listener) => listener());
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  // Another tab saved or deleted a theme.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    saved = undefined;
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
};
export const useSaved = () => useSyncExternalStore(subscribe, read, () => NONE);
export const save = (theme: SavedTheme) => write([...read().filter((each) => each.name !== theme.name), theme].slice(-12));
export const remove = (name: string) => write(read().filter((each) => each.name !== name));
