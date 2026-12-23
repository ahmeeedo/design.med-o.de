/**
 * Copies the address of a section when its heading is clicked (heading.tsx). One listener for the whole site, so the
 * headings stay plain HTML. The browser follows the link as always; this only adds the copy and says so for a moment.
 */
'use client';

import { useEffect, useState } from 'react';

/** How long the note stays, as at the other copy buttons. */
const SHOWN = 2000;

export function HeadingLinks() {
  const [copied, setCopied] = useState('');

  useEffect(() => {
    let timer = 0;
    let shown: HTMLElement | undefined;
    const reset = () => {
      window.clearTimeout(timer);
      shown?.removeAttribute('data-copied');
      shown = undefined;
      setCopied('');
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[data-heading-link]');
      // A modified click opens a new tab, as with any link.
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      void navigator.clipboard?.writeText(link.href).then(
        () => {
          reset();
          shown = link;
          link.setAttribute('data-copied', '');
          setCopied(`Link to ${link.textContent} copied`);
          timer = window.setTimeout(reset, SHOWN);
        },
        // Without the permission to copy the address is in the URL.
        () => {},
      );
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      reset();
    };
  }, []);

  return (
    <span role="status" className="medo-visually-hidden">
      {copied}
    </span>
  );
}
