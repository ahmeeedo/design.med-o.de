/** Says a result to people who cannot see it change: once the last change is a second old, so typing is not interrupted. */
'use client';

import { useEffect, useRef, useState } from 'react';

export function Spoken({ children }: { children: string }) {
  const [said, setSaid] = useState('');
  const first = useRef(children);
  useEffect(() => {
    // What stands on the page when it opens is read with the page.
    if (first.current === children && said === '') return;
    const timer = setTimeout(() => setSaid(children), 1000);
    return () => clearTimeout(timer);
  }, [children, said]);
  return (
    <p role="status" className="medo-visually-hidden">
      {said}
    </p>
  );
}
