/**
 * Loads a part of the page when people are about to use it, so no page carries it before: the list of the theme
 * select, the resources, the docs menu of a tablet, the search and the sheets of a phone. `prepare` belongs on hover
 * and focus of the trigger, so the part is mostly there when the press comes; `load` on the press itself. `part` is
 * null until then. When the script is gone, because a new release went online, the page loads again once
 * (fresh-page.ts). Any other failed download changes nothing, and the next press tries again. `load` answers whether
 * the part is there.
 */
import { useCallback, useState } from 'react';
import { isScriptGone, renewPage } from './fresh-page';

/** `fetchPart` stands outside of the component, so `prepare` and `load` stay the same functions. */
export function useOnDemand<T>(fetchPart: () => Promise<T>) {
  const [part, setPart] = useState<T | null>(null);
  const prepare = useCallback(() => void fetchPart().catch(() => {}), [fetchPart]);
  const load = useCallback(
    () =>
      fetchPart().then(
        (loaded) => {
          // The part can be a component, and React would call a function that is passed to it directly.
          setPart(() => loaded);
          return true;
        },
        (error: unknown) => {
          if (isScriptGone(error)) void renewPage();
          return false;
        },
      ),
    [fetchPart],
  );
  return { part, prepare, load };
}
