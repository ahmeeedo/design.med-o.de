/**
 * The frame of one state (states.tsx): the live component as a picture that takes no focus and no press. Hover,
 * pressed and focus are attributes React Aria sets while they last; here the browser sets the attribute once.
 * Because the example is inert, React Aria never changes it back.
 */
'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function StateFrame({ className, name, attribute, target, children }: { className: string; name: string; attribute?: string; target?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = ref.current;
    if (!frame || !attribute || !target) return;
    const show = () => attribute.split(' ').forEach((name) => frame.querySelector(target)?.setAttribute(name, 'true'));
    show();
    // A list of React Aria renders its items once more after the first paint, as new elements.
    const observer = new MutationObserver(show);
    observer.observe(frame, { childList: true, subtree: true });
    const check = setTimeout(() => {
      if (!frame.querySelector(target)) console.error(`State "${name}": nothing is rendered for "${target}".`);
    }, 3000);
    return () => {
      observer.disconnect();
      clearTimeout(check);
    };
  }, [name, attribute, target]);
  return (
    <div ref={ref} className={className} inert>
      {children}
    </div>
  );
}
