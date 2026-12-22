'use client';

/**
 * Anatomy: the component with a numbered marker at each part, and the parts as a numbered list below.
 *
 *   <Anatomy label="An accordion with one open section" parts={[
 *     { target: '.medo-accordion', name: 'Group', text: 'The container that holds the sections.', side: 'left' },
 *     { target: '.medo-accordion__title', name: 'Title', text: 'Says what is inside the section.' },
 *   ]}>
 *     <AccordionAnatomy />
 *   </Anatomy>
 *
 * `target` is a CSS selector inside the example; the first match counts. `side` is the edge of the example the
 * marker stands at (default top); `at` moves the point on that edge of the part (0 to 1, default 0.5: the middle).
 * Markers that would touch move apart. Inline code in the text goes in backticks.
 */
import type { ReactNode } from 'react';
import { List, ListItem } from '@med-o/ui';
import { RichText } from '../rich-text';
import { type Drawing, SpecFrame } from './frame';
import type { Side } from './use-targets';
import styles from './spec.module.css';

export interface AnatomyPart {
  /** CSS selector inside the example. */
  target: string;
  name: string;
  text: string;
  side?: Side;
  at?: number;
}

interface Point {
  x: number;
  y: number;
}

/** Where each marker stands and where its line ends, in the order of the parts. */
function place(parts: AnatomyPart[], { specimen, boxes, room }: Drawing): { marker: Point; end: Point }[] {
  const placed = parts.map((part, index) => {
    const box = boxes[index];
    const side = part.side ?? 'top';
    const at = part.at ?? 0.5;
    const along = { x: box.left + box.width * at, y: box.top + box.height * at };
    const end: Point = side === 'top' ? { x: along.x, y: box.top } : side === 'bottom' ? { x: along.x, y: box.bottom } : side === 'left' ? { x: box.left, y: along.y } : { x: box.right, y: along.y };
    const marker: Point =
      side === 'top'
        ? { x: along.x, y: specimen.top - room.top / 2 }
        : side === 'bottom'
          ? { x: along.x, y: specimen.bottom + room.bottom / 2 }
          : side === 'left'
            ? { x: specimen.left - room.left / 2, y: along.y }
            : { x: specimen.right + room.right / 2, y: along.y };
    return { side, marker, end };
  });
  // Markers on one side keep a distance: the room is made for one row of markers, so they move along the edge.
  for (const side of ['top', 'right', 'bottom', 'left'] as const) {
    const axis = side === 'top' || side === 'bottom' ? 'x' : 'y';
    const distance = 0.7 * room[side];
    const row = placed.filter((item) => item.side === side).sort((a, b) => a.marker[axis] - b.marker[axis]);
    for (let i = 1; i < row.length; i++) row[i].marker[axis] = Math.max(row[i].marker[axis], row[i - 1].marker[axis] + distance);
  }
  return placed;
}

export function Anatomy({ label, parts, children }: { label: string; parts: AnatomyPart[]; children: ReactNode }) {
  return (
    <div className={styles.block} data-block="anatomy">
      <SpecFrame
        label={label}
        kind="anatomy"
        selectors={parts.map((part) => part.target)}
        draw={(drawing) => {
          const placed = place(parts, drawing);
          return {
            content: (
              <>
                <svg className={styles.lines}>
                  {placed.map(({ marker, end }, index) => (
                    <g key={index} data-spec-leader={index + 1}>
                      <line x1={marker.x} y1={marker.y} x2={end.x} y2={end.y} data-end-x={end.x} data-end-y={end.y} />
                      <circle cx={end.x} cy={end.y} r="2.5" />
                    </g>
                  ))}
                </svg>
                {placed.map(({ marker }, index) => (
                  <span key={index} className={styles.marker} style={{ left: marker.x, top: marker.y }} data-spec-marker={index + 1}>
                    {index + 1}
                  </span>
                ))}
              </>
            ),
          };
        }}
      >
        {children}
      </SpecFrame>
      <List type="number" size="md">
        {parts.map((part) => (
          <ListItem key={part.name}>
            <strong>{part.name}</strong> – <RichText text={part.text} />
          </ListItem>
        ))}
      </List>
    </div>
  );
}
