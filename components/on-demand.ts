/**
 * Loads a part of the page when people are about to use it, so no page carries it before: the list of the theme
 * select, the resources, the docs menu of a tablet. `prepare` belongs on hover and focus of the trigger, so the part
 * is mostly there when the press comes; `load` on the press itself. `part` is null until then. A failed download
 * changes nothing, and the next press tries again.
 */
import { useState } from 'react';

export function useOnDemand<T>(fetchPart: () => Promise<T>) {
  const [part, setPart] = useState<T | null>(null);
  const ignore = () => {};
  return {
    part,
    prepare: () => void fetchPart().catch(ignore),
    // The part can be a component, and React would call a function that is passed to it directly.
    load: () => void fetchPart().then((loaded) => setPart(() => loaded), ignore),
  };
}
