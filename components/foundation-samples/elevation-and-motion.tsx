/**
 * Samples for the Elevation & motion foundation, server-rendered: the four elevation levels in Light and Dark, one
 * floating panel for the do and don't samples, the shadow and spring token tables, and the motion curves (the replay
 * itself is the small client part in elevation-and-motion-demo.tsx). Every shadow, curve and duration is the token's own CSS variable, found in the
 * token docs of @med-o/design-tokens, so an unknown or renamed token fails the build instead of showing an empty
 * sample. Colors and sizes come from --medo-* tokens only; see elevation-and-motion.module.css.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { CSSProperties } from 'react';
import { StaticTable } from '@med-o/ui';
import { getTokenGroup, type DocToken } from '../tokens';
import { MotionDemo, type MotionCurve } from './elevation-and-motion-demo';
import styles from './elevation-and-motion.module.css';

/** A token by name from one token group; a build error names a token that does not exist. */
async function token(group: string, name: string): Promise<DocToken> {
  const found = (await getTokenGroup(group)).tokens.find((t) => t.name === name);
  if (!found) throw new Error(`Elevation & motion sample: no token "${name}" in @med-o/design-tokens`);
  return found;
}

/** The elevation tokens (shadow/elevation/1 … 4) in the order of the token docs. */
async function elevationTokens(): Promise<DocToken[]> {
  const levels = (await getTokenGroup('shadow')).tokens.filter((t) => t.name.startsWith('shadow/elevation/'));
  if (!levels.length) throw new Error('Elevation sample: no shadow/elevation tokens in @med-o/design-tokens');
  return levels;
}

const shadowOf = (t: DocToken) => ({ '--shadow': `var(${t.cssVar})` }) as CSSProperties;

/**
 * Every elevation level on surface/raised, in a Light and a Dark scope side by side, so both themes show at once
 * whatever the page theme is. Each tile names its level and token in text.
 */
export async function ElevationLevels() {
  const levels = await elevationTokens();
  return (
    <div className={styles.stages}>
      {(['light', 'dark'] as const).map((theme) => (
        <div key={theme} data-theme={theme} className={styles.stage}>
          <p className="medo-text-label-md-strong">{theme === 'light' ? 'Light' : 'Dark'}</p>
          <ul className={styles.levels} aria-label={`Elevation levels in ${theme === 'light' ? 'Light' : 'Dark'}`}>
            {levels.map((level) => (
              <li key={level.name} className={styles.tile} style={shadowOf(level)}>
                <span className="medo-text-label-md-strong">Level {level.path.at(-1)}</span>
                <span className="medo-text-code-sm medo-text-secondary" translate="no">
                  {level.name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export interface ElevationExampleProps {
  /** The shadow token of the panel, e.g. "shadow/elevation/2". */
  shadow: string;
  /** The panel's surface token. Default surface/raised. */
  surface?: string;
  /** What the sample shows, as one line on the panel and as its name for screen readers. */
  label: string;
}

/** One panel with a given shadow on the page background – a do or don't sample, exposed as an image named by its line. */
export async function ElevationExample({ shadow, surface = 'surface/raised', label }: ElevationExampleProps) {
  const [shadowToken, surfaceToken] = await Promise.all([token('shadow', shadow), token(surface.split('/')[0], surface)]);
  const style = { ...shadowOf(shadowToken), '--surface': `var(${surfaceToken.cssVar})` } as CSSProperties;
  return (
    <div className={styles.example} role="img" aria-label={label}>
      <div className={styles.panel} style={style}>
        <p className="medo-text-body-sm" aria-hidden="true">
          {label}
        </p>
      </div>
    </div>
  );
}

/*
 * Token tables for the two kinds of tokens whose value is too long for a TokenTable row: shadows (two layers with
 * resolved Light colors) and springs (a linear() curve of about 40 points). Same layout as TokenTable, with the value
 * shown as what it is made of; every figure is read from the package, never typed here.
 */

const EFFECT_SOURCE = 'node_modules/@med-o/design-tokens/src/effect.json';

interface Dimension {
  value: number;
  unit: string;
}

interface ShadowLayer {
  color: string;
  offsetX: Dimension;
  offsetY: Dimension;
  blur: Dimension;
  spread: Dimension;
  inset?: boolean;
}

/** The layers of one shadow token from the token source, e.g. shadow/elevation/2 → its two layers. */
async function shadowLayers(name: string): Promise<ShadowLayer[]> {
  const source = JSON.parse(await readFile(path.join(process.cwd(), EFFECT_SOURCE), 'utf8')) as Record<string, unknown>;
  const node = name.split('/').reduce<unknown>((n, key) => (n as Record<string, unknown> | undefined)?.[key], source) as
    | { $value?: ShadowLayer[] }
    | undefined;
  if (!Array.isArray(node?.$value)) throw new Error(`Shadow table: no layers for "${name}" in ${EFFECT_SOURCE}`);
  return node.$value;
}

const dimension = (d: Dimension) => (d.value === 0 ? '0' : `${d.value}${d.unit}`);

/** "{color.shadow.ambient}" → "shadow/ambient" */
const colorName = (ref: string) => ref.replace(/^\{color\.|\}$/g, '').replaceAll('.', '/');

/** One layer as x, y, blur, spread and its color token: "0 4px 8px -2px · shadow/key". */
const layerText = (layer: ShadowLayer) =>
  `${layer.inset ? 'inset ' : ''}${[layer.offsetX, layer.offsetY, layer.blur, layer.spread].map(dimension).join(' ')} · ${colorName(layer.color)}`;

/** The shadow tokens under a prefix (shadow/elevation, shadow/focus): Token · Layers, one line per layer. */
export async function ShadowTokens({ prefix, label }: { prefix: string; label: string }) {
  const tokens = (await getTokenGroup('shadow')).tokens.filter((t) => t.type !== 'color' && t.name.startsWith(`${prefix}/`));
  if (!tokens.length) throw new Error(`Shadow table "${label}": no tokens under "${prefix}"`);
  const rows = await Promise.all(tokens.map(async (t) => ({ token: t, layers: await shadowLayers(t.name) })));
  return (
    <StaticTable variant="content" caption={label} captionHidden>
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col">Layers: x, y, blur, spread · color</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ token: t, layers }) => (
          <tr key={t.name}>
            <td className="medo-table__cell--code">{t.name}</td>
            <td className="medo-text-code-sm medo-text-secondary" translate="no">
              {layers.map((layer, index) => (
                <span key={index} className={styles.layer}>
                  {layerText(layer)}
                </span>
              ))}
            </td>
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}

/** The first sentence of a description, as in TokenTable. */
const usage = (description = '') => /^.*?[.!?](?=\s|$)/.exec(description)?.[0] ?? description;

/** A spring curve as its kind and size; the CSS variable holds the full curve. Durations as they are. */
const springValue = (value: string | number) => {
  const text = String(value);
  return text.startsWith('linear(') ? `linear() · ${text.split(',').length} points` : text;
};

/** The spring tokens (curves and settle times): Token · Value · Usage. */
export async function SpringTokens({ label }: { label: string }) {
  const tokens = (await getTokenGroup('motion')).tokens.filter((t) => t.name.startsWith('motion/spring/'));
  if (!tokens.length) throw new Error(`Spring table "${label}": no motion/spring tokens in @med-o/design-tokens`);
  return (
    <StaticTable variant="content" caption={label} captionHidden>
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col">Value</th>
          <th scope="col">Usage</th>
        </tr>
      </thead>
      <tbody>
        {tokens.map((t) => (
          <tr key={t.name}>
            <td className="medo-table__cell--code">{t.name}</td>
            <td className="medo-table__cell--code medo-text-secondary">{springValue(t.light)}</td>
            <td className="medo-text-secondary">{usage(t.description)}</td>
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}

/** "0.35s" → 350 */
const ms = (value: string | number) => Math.round(parseFloat(String(value)) * 1000);

/**
 * The five curves side by side, each moving one dot the same distance: the easings over motion/duration/slow, the
 * springs over their own settle time. Nothing moves until the reader presses Play.
 */
export async function MotionCurves() {
  const slow = await token('motion', 'motion/duration/slow');
  const curves = await Promise.all(
    [
      ['motion/easing/standard', slow],
      ['motion/easing/enter', slow],
      ['motion/easing/exit', slow],
      ['motion/spring/smooth', 'motion/spring/smooth-duration'],
      ['motion/spring/snappy', 'motion/spring/snappy-duration'],
    ].map(async ([name, duration]): Promise<MotionCurve> => {
      const curve = await token('motion', name as string);
      const time = typeof duration === 'string' ? await token('motion', duration) : duration;
      return {
        name: curve.name,
        timing: `var(${time.cssVar}) var(${curve.cssVar})`,
        duration: `${ms(time.light)} ms`,
      };
    }),
  );
  return <MotionDemo curves={curves} />;
}
