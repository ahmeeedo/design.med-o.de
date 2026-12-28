'use client';

/**
 * The frame of a spec image (Anatomy, Measure): the real component – the specimen – with a drawing on top that is
 * placed by the positions of its parts in the browser. So the image is never out of date, follows Light, Dark and
 * the brand, and a part that no longer exists is reported instead of drawn in the wrong place.
 * The specimen is inert: it is a picture here, not a control, and the label of the frame says what it shows. The
 * drawing is hidden from screen readers; the text below the frame carries the same content.
 * The specimen keeps its width, and on a phone the sizes of the desktop (medo-keep-size): it shows them. In a narrower column the frame scrolls sideways and then takes the keyboard focus,
 * as a scrolling table does. The drawing appears after the first measurement, inside room the frame already has, so
 * nothing moves.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { type Box, type Targets, useTargets } from './use-targets';
import styles from './spec.module.css';

export interface Drawing {
  specimen: Box;
  /** One box per selector of the frame, in the same order. */
  boxes: Box[];
  room: Targets['room'];
  tokens: Targets['tokens'];
}

interface SpecFrameProps {
  label: string;
  kind: 'anatomy' | 'measure';
  /** CSS selectors inside the specimen. */
  selectors: string[];
  /** Tokens whose values the drawing compares with what it measures. */
  tokens?: string[];
  /** Called once every selector has a box. Returns the drawing and, optionally, problems to report. */
  draw: (drawing: Drawing) => { content: ReactNode; problems?: string[] };
  children: ReactNode;
}

/** True while the element is wider inside than outside. Starts as true: the server cannot measure (see StaticTable). */
function useScrollsSideways() {
  const ref = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(true);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const check = () => setScrolls(element.scrollWidth > element.clientWidth + 1);
    const observer = new ResizeObserver(check);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    check();
    return () => observer.disconnect();
  }, []);
  return [ref, scrolls] as const;
}

export function SpecFrame({ label, kind, selectors, tokens, draw, children }: SpecFrameProps) {
  const [frame, scrolls] = useScrollsSideways();
  const canvas = useRef<HTMLDivElement>(null);
  const { boxes, room, tokens: values, measured } = useTargets(canvas, [':scope', ...selectors], tokens);
  const missing = measured ? selectors.filter((_, index) => !boxes[index + 1]) : [];
  const [specimen, ...parts] = boxes;
  const drawing = measured && specimen && !missing.length ? draw({ specimen, boxes: parts as Box[], room, tokens: values }) : undefined;
  const problems = [...missing.map((selector) => `nothing is rendered for "${selector}"`), ...(drawing?.problems ?? [])];
  const report = problems.join('; ');

  // A spec image that points at nothing, or states a token the component does not use, is a wrong image: say so
  // loudly. The tests fail on the attribute. An example that loads after the page gets the time to arrive.
  useEffect(() => {
    if (!report) return;
    const wait = setTimeout(() => console.error(`Spec image "${label}": ${report}.`), 3000);
    return () => clearTimeout(wait);
  }, [label, report]);

  return (
    <div ref={frame} className={styles.frame} role="group" aria-label={label} tabIndex={scrolls ? 0 : undefined} data-spec={kind} data-spec-problem={report || undefined}>
      <div ref={canvas} className={`${styles.canvas} ${styles[kind]}`}>
        <div className={`${styles.specimen} medo-keep-size`} data-spec-specimen inert>
          {children}
        </div>
        {drawing && (
          <div className={styles.drawing} aria-hidden="true" data-spec-drawing>
            {drawing.content}
          </div>
        )}
      </div>
    </div>
  );
}
