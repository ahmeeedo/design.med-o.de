'use client';

/**
 * Keeps the tab stop of a spec image only while the image scrolls sideways: rendered inside the image, it watches
 * its parent and removes or restores the tab stop the server gave. Nothing else of the image needs the browser, so
 * the drawing itself stays server HTML.
 */
import { useEffect, useRef } from 'react';

export function SpecImageFocus() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const image = ref.current?.parentElement;
    if (!image) return;
    const check = () => {
      if (image.scrollWidth > image.clientWidth + 1) image.tabIndex = 0;
      else image.removeAttribute('tabindex');
    };
    const observer = new ResizeObserver(check);
    observer.observe(image);
    check();
    return () => observer.disconnect();
  }, []);
  return <span ref={ref} hidden />;
}
