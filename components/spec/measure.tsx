'use client';

/**
 * Measure: the component with dimension lines – a size, the gap between two parts, the padding of a part. Each line
 * shows the pixels the browser measured and the token that sets them, e.g. "48 px (size-control-lg)".
 *
 *   <Measure label="The header of an accordion, size md" lines={[
 *     { kind: 'size', target: '.medo-accordion__trigger', axis: 'block', token: 'space-12' },
 *     { kind: 'gap', from: '.medo-accordion__icon', to: '.medo-accordion__text', axis: 'inline', token: 'space-3' },
 *     { kind: 'padding', target: '.medo-accordion__panel', side: 'left', token: 'space-12', place: 'bottom' },
 *   ]}>
 *     <AccordionAnatomy />
 *   </Measure>
 *
 * Selectors work as in Anatomy. A line stands outside the example: above or below for a width, right or left for a
 * height (`place`). The token is checked: when the measured value is not the value of the token, the frame reports
 * it and the tests fail – the image cannot state a token with another value. A value that follows the
 * content has no token: leave it out.
 */
import type { ReactNode } from 'react';
import { type Drawing, SpecFrame } from './frame';
import type { Box, Side } from './use-targets';
import styles from './spec.module.css';

interface Common {
  /** Token name without the prefix: "space-3", "size-icon-md". */
  token?: string;
  /** The edge of the example the line stands at. */
  place?: Side;
}

export type MeasureLine =
  | ({ kind: 'size'; target: string; axis: 'block' | 'inline' } & Common)
  | ({ kind: 'gap'; from: string; to: string; axis: 'block' | 'inline' } & Common)
  | ({ kind: 'padding'; target: string; side: Side } & Common);

const selectorsOf = (line: MeasureLine) => (line.kind === 'gap' ? [line.from, line.to] : [line.target]);

interface Extent {
  horizontal: boolean;
  /** Start and end along the measured axis. */
  from: number;
  to: number;
  /** The measured area across that axis: what the extension lines reach, and the band of a gap or a padding. */
  across: [number, number];
  band: boolean;
}

function extentOf(line: MeasureLine, boxes: Box[]): Extent {
  if (line.kind === 'size') {
    const [box] = boxes;
    return line.axis === 'inline'
      ? { horizontal: true, from: box.left, to: box.right, across: [box.top, box.bottom], band: false }
      : { horizontal: false, from: box.top, to: box.bottom, across: [box.left, box.right], band: false };
  }
  if (line.kind === 'gap') {
    const [a, b] = boxes;
    if (line.axis === 'inline') {
      const [first, second] = a.left <= b.left ? [a, b] : [b, a];
      return { horizontal: true, from: first.right, to: second.left, across: [Math.min(a.top, b.top), Math.max(a.bottom, b.bottom)], band: true };
    }
    const [first, second] = a.top <= b.top ? [a, b] : [b, a];
    return { horizontal: false, from: first.bottom, to: second.top, across: [Math.min(a.left, b.left), Math.max(a.right, b.right)], band: true };
  }
  const [box] = boxes;
  const size = box.padding[line.side];
  if (line.side === 'left') return { horizontal: true, from: box.left, to: box.left + size, across: [box.top, box.bottom], band: true };
  if (line.side === 'right') return { horizontal: true, from: box.right - size, to: box.right, across: [box.top, box.bottom], band: true };
  if (line.side === 'top') return { horizontal: false, from: box.top, to: box.top + size, across: [box.left, box.right], band: true };
  return { horizontal: false, from: box.bottom - size, to: box.bottom, across: [box.left, box.right], band: true };
}

const TICK = 4;

export function Measure({ label, lines, children }: { label: string; lines: MeasureLine[]; children: ReactNode }) {
  return (
    <div className={styles.block} data-block="measure">
      <SpecFrame
        label={label}
        kind="measure"
        selectors={lines.flatMap(selectorsOf)}
        tokens={[...new Set(lines.flatMap((line) => (line.token ? [line.token] : [])))]}
        draw={({ specimen, boxes, room, tokens }: Drawing) => {
          const problems: string[] = [];
          let next = 0;
          const drawn = lines.map((line) => {
            const count = selectorsOf(line).length;
            const extent = extentOf(line, boxes.slice(next, next + count));
            next += count;
            const size = Math.round((extent.to - extent.from) * 100) / 100;
            if (line.token) {
              const expected = tokens[line.token];
              if (expected === undefined) problems.push(`there is no token "${line.token}"`);
              else if (Math.abs(expected - size) > 0.5) problems.push(`"${line.token}" is ${expected} px, measured ${size} px`);
            }
            const place = line.place ?? (extent.horizontal ? 'top' : 'right');
            if ((place === 'top' || place === 'bottom') !== extent.horizontal) {
              problems.push(`a ${extent.horizontal ? 'width' : 'height'} cannot stand at the ${place}; use ${extent.horizontal ? 'top or bottom' : 'left or right'}`);
            }
            // The line stands a part into the room, so its label has the rest.
            const position =
              place === 'top' ? specimen.top - room.top / 3 : place === 'bottom' ? specimen.bottom + room.bottom / 3 : place === 'left' ? specimen.left - room.left / 6 : specimen.right + room.right / 6;
            const near = place === 'top' || place === 'left' ? extent.across[0] : extent.across[1];
            const middle = (extent.from + extent.to) / 2;
            return { extent, size, place, position, near, middle, text: `${Math.round(size)} px${line.token ? ` (${line.token})` : ''}` };
          });
          return {
            problems,
            content: (
              <>
                <svg className={styles.lines}>
                  {drawn.map(({ extent, position, near }, index) => (
                    <g key={index} data-spec-line={index + 1}>
                      {extent.band &&
                        (extent.horizontal ? (
                          <rect className={styles.band} x={extent.from} y={extent.across[0]} width={Math.max(0, extent.to - extent.from)} height={extent.across[1] - extent.across[0]} />
                        ) : (
                          <rect className={styles.band} x={extent.across[0]} y={extent.from} width={extent.across[1] - extent.across[0]} height={Math.max(0, extent.to - extent.from)} />
                        ))}
                      {extent.horizontal ? (
                        <>
                          <line className={styles.extension} x1={extent.from} y1={near} x2={extent.from} y2={position} />
                          <line className={styles.extension} x1={extent.to} y1={near} x2={extent.to} y2={position} />
                          <line x1={extent.from} y1={position} x2={extent.to} y2={position} />
                          <line x1={extent.from} y1={position - TICK} x2={extent.from} y2={position + TICK} />
                          <line x1={extent.to} y1={position - TICK} x2={extent.to} y2={position + TICK} />
                        </>
                      ) : (
                        <>
                          <line className={styles.extension} x1={near} y1={extent.from} x2={position} y2={extent.from} />
                          <line className={styles.extension} x1={near} y1={extent.to} x2={position} y2={extent.to} />
                          <line x1={position} y1={extent.from} x2={position} y2={extent.to} />
                          <line x1={position - TICK} y1={extent.from} x2={position + TICK} y2={extent.from} />
                          <line x1={position - TICK} y1={extent.to} x2={position + TICK} y2={extent.to} />
                        </>
                      )}
                    </g>
                  ))}
                </svg>
                {drawn.map(({ extent, place, position, middle, size, text }, index) => (
                  <span
                    key={index}
                    className={`${styles.value} ${styles[place]}`}
                    style={extent.horizontal ? { left: middle, top: position } : { left: position, top: middle }}
                    data-spec-value={index + 1}
                    data-size={size}
                  >
                    {text}
                  </span>
                ))}
              </>
            ),
          };
        }}
      >
        {children}
      </SpecFrame>
    </div>
  );
}
