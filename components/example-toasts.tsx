/**
 * The place for the toasts of the examples: Form, Switch. A page without a Toast of its own loads the region after it
 * has opened. Leaving the page closes its toasts, so an error does not come back on the next visit. Several on one page
 * are fine, the library shows one.
 */
'use client';

import dynamic from 'next/dynamic';

export const ExampleToasts = dynamic(
  async () => {
    const [{ useEffect }, { ToastRegion, toast }] = await Promise.all([import('react'), import('@med-o/ui/toast')]);
    return function PageToasts() {
      useEffect(() => () => toast.clear(), []);
      return <ToastRegion />;
    };
  },
  { ssr: false },
);
