'use client';

/**
 * The boxes of elements inside a spec canvas, relative to the canvas and kept current: measured after the first
 * render, when the canvas, the specimen or a target changes its size, when elements are added or have moved into
 * place, and once the fonts have loaded. A selector that matches nothing, or an element that is not rendered, gives null. ":scope" is the
 * specimen itself. With them the values of tokens, for comparing.
 */
import { useEffect, useState, type RefObject } from 'react';

export type Side = 'top' | 'right' | 'bottom' | 'left';

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
  /** The element's padding, for padding measures. */
  padding: Record<Side, number>;
}

export interface Targets {
  /** One box per selector, in the same order. Empty until the first measurement. */
  boxes: (Box | null)[];
  /** The room around the specimen: the padding of the canvas. */
  room: Record<Side, number>;
  /** The values of the asked tokens in px; a name that is no token has none. */
  tokens: Record<string, number | undefined>;
  measured: boolean;
}

export const SPECIMEN = '[data-spec-specimen]';
const NOT_MEASURED: Targets = { boxes: [], room: { top: 0, right: 0, bottom: 0, left: 0 }, tokens: {}, measured: false };

const sides = (style: CSSStyleDeclaration): Record<Side, number> => ({
  top: parseFloat(style.paddingTop),
  right: parseFloat(style.paddingRight),
  bottom: parseFloat(style.paddingBottom),
  left: parseFloat(style.paddingLeft),
});

/** The value of a token in px as the page resolves it, or undefined when there is no such token. */
function tokenPx(root: HTMLElement, token: string): number | undefined {
  if (getComputedStyle(root).getPropertyValue(`--medo-${token}`).trim() === '') return undefined;
  const probe = document.createElement('div');
  probe.style.cssText = `position:absolute;visibility:hidden;inline-size:var(--medo-${token})`;
  root.append(probe);
  const width = probe.getBoundingClientRect().width;
  probe.remove();
  return width;
}

export function useTargets(canvas: RefObject<HTMLElement | null>, selectors: string[], tokens: string[] = []): Targets {
  const [targets, setTargets] = useState(NOT_MEASURED);
  // The lists are written inline by the caller: compare them by content, not by identity.
  const key = selectors.join('\n');
  const tokenKey = tokens.join(' ');

  useEffect(() => {
    const root = canvas.current;
    const specimen = root?.querySelector<HTMLElement>(SPECIMEN);
    if (!root || !specimen) return;
    const find = (selector: string) => (selector === ':scope' ? specimen : specimen.querySelector<HTMLElement>(selector));
    const list = key ? key.split('\n') : [];

    const measure = () => {
      const origin = root.getBoundingClientRect();
      const boxes = list.map((selector) => {
        const element = find(selector);
        if (!element) return null;
        const rect = element.getBoundingClientRect();
        // In the page but not rendered (display: none, a closed panel): there is nothing to point at.
        if (rect.width === 0 && rect.height === 0) return null;
        const left = rect.left - origin.left - root.clientLeft;
        const top = rect.top - origin.top - root.clientTop;
        return { left, top, right: left + rect.width, bottom: top + rect.height, width: rect.width, height: rect.height, padding: sides(getComputedStyle(element)) };
      });
      const values = Object.fromEntries(tokenKey.split(' ').filter(Boolean).map((token) => [token, tokenPx(root, token)]));
      const next: Targets = { boxes, room: sides(getComputedStyle(root)), tokens: values, measured: true };
      // A new object only when something moved: a state update with equal numbers would measure again for nothing.
      setTargets((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
    };

    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(specimen);
    const watch = () => {
      for (const selector of list) {
        const element = find(selector);
        if (element) observer.observe(element);
      }
      measure();
    };
    watch();
    // An example that loads after the page (next/dynamic) puts its elements in later.
    const added = new MutationObserver(watch);
    added.observe(specimen, { childList: true, subtree: true });
    // A part that grows into its place (scale) changes no size an observer sees.
    const settled = () => measure();
    specimen.addEventListener('transitionend', settled);
    specimen.addEventListener('animationend', settled);
    let current = true;
    void document.fonts?.ready.then(() => current && measure());
    return () => {
      current = false;
      added.disconnect();
      specimen.removeEventListener('transitionend', settled);
      specimen.removeEventListener('animationend', settled);
      observer.disconnect();
    };
  }, [canvas, key, tokenKey]);

  return targets;
}
