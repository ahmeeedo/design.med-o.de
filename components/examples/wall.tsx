/**
 * A wall of cards: lanes of the same width, every card as high as its content, the next card in the lane that is
 * free first. Home and the patterns of Create show their live examples this way.
 *
 * Browsers do not pack cards like this by themselves yet: CSS has `display: grid-lanes` for it, and so far it runs in
 * Safari alone. So the wall measures. Its grid has thin rows without a gap, and a card spans as many rows as it and
 * the gap below it are high; the grid then puts each card into the first place that is free, which is the top of
 * the shortest lane. A card that changes its height (other text, another font, a list that grows) is measured again.
 * With one lane there is nothing to pack, and the wall is a plain stack.
 *
 * `cut` shows the top of the wall only (Home). The wall ends a little below a card that is whole. Cards that reach
 * over that line fade out from their own top: they are a picture of what comes next, so they take no press and no
 * focus, and assistive technology leaves them out. Cards in full view work.
 */
'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { ExampleSandbox } from '../example-sandbox';
import { c } from './home-cards';

export type WallCard = { key: string; card: ReactNode; wide?: boolean };

/** How much of a fading card shows below the last whole card, in gaps of the wall. */
const PEEK = 4;

function layOut(wall: HTMLElement, frame: HTMLElement | null) {
  const cells = [...wall.children] as HTMLElement[];
  const lanes = getComputedStyle(wall).gridTemplateColumns.split(' ').length;
  // The number of lanes switches the rows of the grid on, so it is written before they are read.
  if (wall.dataset.lanes !== String(lanes)) wall.dataset.lanes = String(lanes);
  const style = getComputedStyle(wall);
  const gap = parseFloat(style.columnGap) || 0;
  const row = parseFloat(style.gridAutoRows);

  if (lanes > 1 && row > 0) {
    // Read every height first, then write: one layout for the whole wall.
    const heights = cells.map((cell) => (cell.firstElementChild ?? cell).getBoundingClientRect().height);
    cells.forEach((cell, i) => {
      const rows = String(Math.ceil((heights[i] + gap) / row));
      if (cell.style.getPropertyValue('--_rows') !== rows) cell.style.setProperty('--_rows', rows);
    });
  }
  if (!frame) return;

  // Where the wall ends: a little below the lowest card that is whole inside the room the frame may take.
  const top = wall.getBoundingClientRect().top;
  const boxes = cells.map((cell) => {
    const box = cell.getBoundingClientRect();
    return { top: box.top - top, bottom: box.bottom - top };
  });
  const most = parseFloat(getComputedStyle(frame).maxBlockSize) || Infinity;
  const end = Math.max(0, ...boxes.map((box) => box.bottom));
  const peek = PEEK * gap;
  const whole = Math.max(0, ...boxes.map((box) => box.bottom).filter((bottom) => bottom <= most - peek));
  // A wall that fits is shown whole.
  const cut = end <= most ? null : Math.round(whole > 0 ? whole + peek : most);
  const size = cut === null ? '' : `${cut}px`;
  if (frame.style.blockSize !== size) frame.style.blockSize = size;
  cells.forEach((cell, i) => {
    const { top: from, bottom } = boxes[i];
    const state = cut === null || bottom <= cut + 1 ? null : from >= cut - gap ? 'out' : 'fade';
    if (state === null) {
      if (cell.dataset.fade !== undefined) {
        delete cell.dataset.fade;
        cell.inert = false;
        cell.removeAttribute('aria-hidden');
      }
      return;
    }
    if (cell.dataset.fade !== state) cell.dataset.fade = state;
    if (!cell.inert) cell.inert = true;
    if (cell.getAttribute('aria-hidden') !== 'true') cell.setAttribute('aria-hidden', 'true');
    const length = `${Math.max(0, Math.round(cut! - from))}px`;
    if (cell.style.getPropertyValue('--_fade') !== length) cell.style.setProperty('--_fade', length);
  });
}

export function Wall({ cards, cut = false }: { cards: WallCard[]; cut?: boolean }) {
  const wall = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = wall.current!;
    const update = () => layOut(element, frame.current);
    // The cards are observed, not the wall: a wall that gets another width gives its cards another width, and what
    // the wall writes changes no card. An observer on the wall itself would answer its own change of height.
    const observer = new ResizeObserver(update);
    for (const cell of element.children) observer.observe(cell.firstElementChild ?? cell);
    update();
    return () => observer.disconnect();
  }, [cards.length]);

  const grid = (
    <div ref={wall} className={c('wall')} data-wall="">
      {cards.map(({ key, card, wide }) => (
        <div key={key} className={c('wall__cell')} data-wide={wide ? '' : undefined}>
          {card}
        </div>
      ))}
    </div>
  );
  return (
    <ExampleSandbox className={c('wall-box')}>
      {cut ? (
        <div ref={frame} className={c('wall-cut')} data-wall-cut="">
          {grid}
        </div>
      ) : (
        grid
      )}
    </ExampleSandbox>
  );
}
