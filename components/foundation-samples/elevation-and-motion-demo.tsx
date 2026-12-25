/**
 * The motion replay of the Elevation & motion foundation: one dot per curve, moved across its track when the reader
 * presses Play and back on the next press. Nothing moves on page load. The curves and their durations come in as CSS
 * variables from MotionCurves (elevation-and-motion.tsx), so this file holds no token values. With reduced motion the
 * dots do not slide: they appear at the other end with a short cross-fade (motion-duration-fast), as the components do.
 */
'use client';

import { useState, type CSSProperties } from 'react';
import { Button } from '@med-o/ui';
import styles from './elevation-and-motion.module.css';

export interface MotionCurve {
  /** The curve's token name, e.g. motion-spring-smooth. */
  name: string;
  /** Duration and curve as CSS variables: "var(--medo-motion-duration-slow) var(--medo-motion-easing-standard)". */
  timing: string;
  /** The duration for the label, e.g. "350 ms". */
  duration: string;
}

export function MotionDemo({ curves }: { curves: MotionCurve[] }) {
  // How often Play was pressed: odd moves the dots to the end, even brings them back. 0 is the still page.
  const [plays, setPlays] = useState(0);
  const atEnd = plays % 2 === 1;

  return (
    <div className={styles.demo}>
      <div className={styles.demoBar}>
        <Button size="sm" variant="secondary" onPress={() => setPlays((n) => n + 1)}>
          {atEnd ? 'Play back' : 'Play'}
        </Button>
        <p className={`medo-text-body-sm medo-text-secondary ${styles.reducedNote}`}>
          Reduced motion is on: the dots cross-fade instead of sliding.
        </p>
      </div>
      <ul className={styles.curves} aria-label="Motion curves">
        {curves.map((curve) => (
          <li key={curve.name} className={styles.curve}>
            <span className={styles.curveLabel}>
              <span className="medo-text-code-sm" translate="no">
                {curve.name}
              </span>
              <span className="medo-text-caption medo-text-secondary">{curve.duration}</span>
            </span>
            <span className={styles.track} aria-hidden="true">
              <span className={styles.rail} data-end={atEnd || undefined} style={{ '--timing': curve.timing } as CSSProperties}>
                {/* A new key after each press restarts the reduced-motion fade; the first render has no fade. */}
                <span key={plays} className={styles.dot} data-played={plays > 0 || undefined} />
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
