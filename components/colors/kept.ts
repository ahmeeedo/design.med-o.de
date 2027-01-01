/**
 * State of a tool of /colors that outlives it: each tool has its own address, so it leaves the page when people open
 * the other one. Their colors are there again when they come back. Lives as long as the page is not reloaded.
 */
import { useCallback, useState } from 'react';

const kept = new Map<string, unknown>();

export function useKept<T>(key: string, initial: T) {
  const [value, set] = useState<T>(() => (kept.has(key) ? (kept.get(key) as T) : initial));
  const keep = useCallback(
    (next: T) => {
      kept.set(key, next);
      set(next);
    },
    [key],
  );
  return [value, keep] as const;
}
