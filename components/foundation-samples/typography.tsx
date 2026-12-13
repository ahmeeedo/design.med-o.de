/**
 * Typography samples for the Typography foundation, server-rendered: the type scale, a specimen of each typeface and
 * one line in a given text style for the do and don't samples. Every sample is set with the library's own class
 * (medo-text-<style>) and every number is read from @med-o/design-tokens: size, line height and weight from the token
 * docs, the letter spacing from the token source, where the composite style names it. An unknown style or family
 * fails the build, so a renamed token never shows an empty sample. Nothing here reaches the browser.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { CSSProperties } from 'react';
import { getTokenGroup, type DocToken } from '../tokens';
import styles from './typography.module.css';

const SOURCE = 'node_modules/@med-o/design-tokens/src/typography.json';

interface TextStyle {
  /** display/xl, caption … – the token name without "typography/". */
  name: string;
  /** medo-text-display-xl */
  className: string;
  sizePx: number;
  lineHeightPx: number;
  weight: string;
  /** The tracking token's name (tight, snug) when it is not normal. */
  tracking?: string;
}

type Source = { typography: Record<string, unknown> };

/** The letter spacing reference of every composite style, e.g. "display/xl" → "tight". */
async function trackingByStyle(): Promise<Map<string, string>> {
  const source = JSON.parse(await readFile(path.join(process.cwd(), SOURCE), 'utf8')) as Source;
  const result = new Map<string, string>();
  const walk = (node: unknown, names: string[]) => {
    if (typeof node !== 'object' || node === null) return;
    const value = (node as { $value?: { letterSpacing?: unknown } }).$value;
    if (value) {
      const ref = typeof value.letterSpacing === 'string' ? /^\{font\.tracking\.([\w-]+)\}$/.exec(value.letterSpacing)?.[1] : undefined;
      if (ref) result.set(names.join('/'), ref);
      return;
    }
    for (const [key, child] of Object.entries(node)) if (!key.startsWith('$')) walk(child, [...names, key]);
  };
  walk(source.typography, []);
  return result;
}

/** "600 4rem/1.0625 'DM Sans', …" → weight, size and line height of one text style. */
function parseStyle(token: DocToken, weights: DocToken[], tracking: Map<string, string>): TextStyle {
  const match = /^(\d+) (\d*\.?\d+)rem\/(\d*\.?\d+) /.exec(String(token.light));
  if (!match) throw new Error(`Type scale: cannot read the value of ${token.name}: ${String(token.light)}`);
  const [, weightValue, rem, ratio] = match;
  const name = token.name.replace(/^typography\//, '');
  const weight = weights.find((w) => String(w.light) === weightValue)?.path.at(-1);
  if (!weight) throw new Error(`Type scale: ${token.name} uses weight ${weightValue}, which has no font/weight token`);
  const sizePx = Number(rem) * 16;
  const track = tracking.get(name);
  return {
    name,
    className: `medo-text-${name.replaceAll('/', '-')}`,
    sizePx,
    lineHeightPx: Math.round(sizePx * Number(ratio)),
    weight: weight[0].toUpperCase() + weight.slice(1),
    tracking: track && track !== 'normal' ? track : undefined,
  };
}

/** Every text style of the scale (Avatar's own styles left out), in token order. */
async function textStyles(): Promise<TextStyle[]> {
  const [typography, font, tracking] = await Promise.all([getTokenGroup('typography'), getTokenGroup('font'), trackingByStyle()]);
  const weights = font.tokens.filter((t) => t.name.startsWith('font/weight/'));
  return typography.tokens.filter((t) => !t.name.startsWith('typography/avatar/')).map((t) => parseStyle(t, weights, tracking));
}

const meta = (style: TextStyle) =>
  [`${style.sizePx} / ${style.lineHeightPx} px`, style.weight, style.tracking && `tracking ${style.tracking}`].filter(Boolean).join(' · ');

export interface TypeScaleProps {
  /** Styles whose name starts with one of these, e.g. ['display', 'heading'] or ['caption', 'overline']. */
  only: string[];
  /** The sample line. Default "Design for everyone"; code styles show their own token in CSS. */
  text?: string;
}

/** A part of the type scale: each style set in its own class, with its name, class, size, line height and weight. */
export async function TypeScale({ only, text }: TypeScaleProps) {
  const list = (await textStyles()).filter((s) => only.some((prefix) => s.name === prefix || s.name.startsWith(`${prefix}/`)));
  if (!list.length) throw new Error(`Type scale: no text style starts with ${only.join(', ')}`);

  return (
    <ul className={styles.scale} aria-label={`Text styles: ${only.join(', ')}`}>
      {list.map((style) => (
        <li key={style.name} className={styles.row}>
          <div className={styles.meta}>
            <span className="medo-text-label-md-strong" translate="no">
              {style.name}
            </span>
            <span className="medo-text-code-sm medo-text-secondary" translate="no">
              {style.className}
            </span>
            <span className="medo-text-caption medo-text-secondary">{meta(style)}</span>
          </div>
          <p className={`${style.className} ${styles.sample}`} translate={style.name.startsWith('code/') ? 'no' : undefined}>
            {text ?? (style.name.startsWith('code/') ? `font: var(--medo-typography-${style.name.replaceAll('/', '-')});` : 'Design for everyone')}
          </p>
        </li>
      ))}
    </ul>
  );
}

const FAMILY_SAMPLE = 'Sphinx of black quartz, judge my vow. 0123456789';

/**
 * One typeface: its name, a large "Aa" and one line per weight given, each set with the family and weight tokens.
 * `weights` are font/weight names; DM Mono comes only in regular, the weight of the code styles.
 */
export async function TypefaceSpecimen({ family, label, weights }: { family: 'sans' | 'mono'; label: string; weights: string[] }) {
  const font = await getTokenGroup('font');
  const familyToken = font.tokens.find((t) => t.name === `font/family/${family}`);
  if (!familyToken) throw new Error(`Typeface specimen: no token font/family/${family}`);
  const lines = weights.map((name) => {
    const token = font.tokens.find((t) => t.name === `font/weight/${name}`);
    if (!token) throw new Error(`Typeface specimen: no token font/weight/${name}`);
    return { name: name[0].toUpperCase() + name.slice(1), value: String(token.light), cssVar: token.cssVar };
  });

  return (
    <figure className={styles.specimen} style={{ '--family': `var(${familyToken.cssVar})` } as CSSProperties}>
      <div className={styles.specimenHead}>
        <span className={styles.glyphs} aria-hidden="true">
          Aa
        </span>
        <figcaption className={styles.specimenName}>
          <span className={styles.name}>{label}</span>
          <span className="medo-text-code-sm medo-text-secondary" translate="no">
            font/family/{family}
          </span>
        </figcaption>
      </div>
      <ul className={styles.weights} aria-label={`${label} weights`}>
        {lines.map((line) => (
          <li key={line.name} className={styles.weight}>
            <span className={styles.line} style={{ fontWeight: `var(${line.cssVar})` }}>
              {FAMILY_SAMPLE}
            </span>
            <span className="medo-text-caption medo-text-secondary">
              {line.name} · {line.value}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** One line in one text style on a panel, with the style below it – the do and don't samples. */
export async function TypeSample({ textStyle, text }: { textStyle: string; text: string }) {
  const style = (await textStyles()).find((s) => s.name === textStyle);
  if (!style) throw new Error(`Type sample: no text style "${textStyle}" in @med-o/design-tokens`);
  return (
    <div className="medo-stack medo-gap-inline">
      <div className={styles.panel}>
        <p className={style.className}>{text}</p>
      </div>
      <p className="medo-text-code-sm medo-text-secondary" translate="no">
        {style.name} · {meta(style)}
      </p>
    </div>
  );
}
