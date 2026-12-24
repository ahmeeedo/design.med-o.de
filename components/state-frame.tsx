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
    if (!attribute || !target) return;
    const element = ref.current?.querySelector(target);
    if (!element) return console.error(`State "${name}": nothing is rendered for "${target}".`);
    element.setAttribute(attribute, 'true');
    return () => element.removeAttribute(attribute);
  }, [name, attribute, target]);
  return (
    <div ref={ref} className={className} inert>
      {children}
    </div>
  );
}
