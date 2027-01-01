/** Themes people saved on /colors: a name, the two colors and the way they work, kept in the browser. */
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
    saved = Array.isArray(stored) ? stored.filter(isSaved) : NONE;
  } catch {
    saved = NONE;
  }
  return saved;
}
/** False when the browser does not store anything: then the themes live as long as the page. */
function write(next: SavedTheme[]) {
  saved = next;
  let kept = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    kept = false;
  }
  listeners.forEach((listener) => listener());
  return kept;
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
/** A theme of the same name is replaced where it stands. */
export const save = (theme: SavedTheme) => write(read().some((each) => each.name === theme.name) ? read().map((each) => (each.name === theme.name ? theme : each)) : [...read(), theme]);
export const remove = (name: string) => write(read().filter((each) => each.name !== name));
