/**
 * A page that Create shows in its frame: the patterns (/create/preview) or the variants of one component
 * (<component page>/preview). It takes its look from the frame it stands in: the page around it writes the custom
 * properties of the theme on the frame (data-look), and Light or Dark is what that page shows. The script runs while
 * the browser reads the page, so a preview never shows in the default look first; after that every change of the
 * frame or of the page around it arrives at once. Opened on its own, the page keeps the look of med.o.
 * The fonts of the choice come with it, hosted by the site; the browser loads a file only when a text uses it.
 */
'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-500.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import '@fontsource/ibm-plex-sans/latin-700.css';
import '@fontsource/space-grotesk/latin-400.css';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-600.css';
import '@fontsource/space-grotesk/latin-700.css';
import '@fontsource/source-serif-4/latin-400.css';
import '@fontsource/source-serif-4/latin-500.css';
import '@fontsource/source-serif-4/latin-600.css';
import '@fontsource/source-serif-4/latin-700.css';

/** The attribute of the frame with the custom properties of the theme, written as the text of a style attribute. */
export const LOOK = 'data-look';
/** The event on the frame that tells the page around it how high the preview is (the number is its detail). */
export const HEIGHT = 'previewheight';

function takeLook() {
  const frame = window.frameElement;
  if (!frame) return;
  const root = document.documentElement;
  const mode = frame.ownerDocument.documentElement.getAttribute('data-theme');
  root.style.cssText = frame.getAttribute(LOOK) ?? '';
  if (mode) root.setAttribute('data-theme', mode);
  else root.removeAttribute('data-theme');
}

/** takeLook() for the time before React runs. A string, as in print-in-light.tsx: the server and the browser must write the same text. */
const script = `(function(){try{var f=window.frameElement;if(!f)return;var d=document.documentElement,t=f.ownerDocument.documentElement.getAttribute("data-theme");d.style.cssText=f.getAttribute("${LOOK}")||"";if(t)d.setAttribute("data-theme",t);else d.removeAttribute("data-theme")}catch(e){}})()`;

export function Preview({ children }: { children: ReactNode }) {
  const preview = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = window.frameElement;
    const element = preview.current;
    if (!frame || !element) return;
    const look = new MutationObserver(takeLook);
    // On a phone the page around the frame scrolls, not the frame: it has to know where this page ends. <main> grows
    // with the frame, so the end is measured at the content, and the room <main> leaves below it is added.
    const below = parseFloat(getComputedStyle(element.closest('main') ?? element).paddingBlockEnd) || 0;
    const tell = () => frame.dispatchEvent(new CustomEvent(HEIGHT, { detail: Math.ceil(element.getBoundingClientRect().bottom + window.scrollY + below) }));
    const size = new ResizeObserver(tell);
    const follow = () => {
      takeLook();
      look.observe(frame, { attributes: true, attributeFilter: [LOOK] });
      look.observe(frame.ownerDocument.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      size.observe(element);
    };
    const stop = () => {
      look.disconnect();
      size.disconnect();
    };
    follow();
    // The frame and the page around it outlive this page: what still watches them would keep every preview that was
    // shown in memory. React does not clean up when a frame goes to another page, so the page does it as it leaves.
    window.addEventListener('pagehide', stop);
    // Back in the browser can bring the page again as it was, without loading it.
    const onShow = (event: PageTransitionEvent) => event.persisted && follow();
    window.addEventListener('pageshow', onShow);
    return () => {
      stop();
      window.removeEventListener('pagehide', stop);
      window.removeEventListener('pageshow', onShow);
    };
  }, []);
  return (
    <div ref={preview} data-preview="">
      <script dangerouslySetInnerHTML={{ __html: script }} />
      {children}
    </div>
  );
}
