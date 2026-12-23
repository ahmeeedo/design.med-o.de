/**
 * Samples of the Spacing & sizes foundation, server-rendered from @med-o/design-tokens: the six spacing rules and the
 * layout values per layout mode, the 4 px scale as a ruler, sizes and radii as shapes, the layout grid at the current
 * width and the rules nested on one mock page. Numbers come from the token docs and the package's layout mode files
 * (src/layout/*.json), the mode thresholds from the media queries of tokens.css – none is typed here. Every shape is
 * sized by its own token variable, so it shows what the browser uses at this width. Nothing here reaches the browser.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Grid, Stack, StaticTable, type SpacingRule } from '@med-o/ui';
import { getTokenDocs, getTokenGroup, type DocToken } from '../tokens';
import styles from './spacing-and-sizes.module.css';

const PACKAGE = 'node_modules/@med-o/design-tokens';
const MODES = ['mobile', 'tablet', 'desktop'] as const;
const MODE_LABELS = { mobile: 'Mobile', tablet: 'Tablet', desktop: 'Desktop' } as const;

type Mode = (typeof MODES)[number];
type ModeValue = number | string | { value: number; unit: string };
type ModeFile = Record<string, unknown>;

const readPackageFile = (file: string) => readFile(path.join(process.cwd(), PACKAGE, file), 'utf8');

/** A dimension as px at the 16 px root: "1.5rem" → 24, "4px" → 4, "0" → 0. */
function toPx(value: string | number): number {
  const match = /^(-?\d*\.?\d+)(rem|px)?$/.exec(String(value));
  if (!match) throw new Error(`Spacing sample: "${value}" is not a px or rem dimension`);
  return Number(match[1]) * (match[2] === 'rem' ? 16 : 1);
}

const px = (value: number) => `${value} px`;

/** A token's value as px text, e.g. "16 px". */
export const pxOf = (token: DocToken) => px(toPx(token.light));

async function allTokens(): Promise<Map<string, DocToken>> {
  return new Map((await getTokenDocs()).groups.flatMap((group) => group.tokens).map((token) => [token.name, token]));
}

/** One value of a mode file, with its references ({space.6}, {layout.gutter}) resolved: px for dimensions. */
function resolve(file: ModeFile, keys: string[], tokens: Map<string, DocToken>, mode: Mode): number {
  const node = keys.reduce<unknown>((at, key) => (at as Record<string, unknown> | undefined)?.[key], file) as { $value?: ModeValue } | undefined;
  const value = node?.$value;
  if (value === undefined) throw new Error(`${PACKAGE}/src/layout/${mode}.json has no ${keys.join('.')}`);
  if (typeof value === 'number') return value;
  if (typeof value === 'object') return toPx(`${value.value}${value.unit}`);
  const ref = /^\{(.+)\}$/.exec(value)?.[1]?.split('.');
  if (!ref) return toPx(value);
  if (ref[0] === 'layout') return resolve(file, ref, tokens, mode);
  const token = tokens.get(ref.join('/'));
  if (!token) throw new Error(`${PACKAGE}/src/layout/${mode}.json: ${keys.join('.')} points to an unknown token ${value}`);
  return toPx(token.light);
}

/** The width where each layout mode starts, from the media queries of tokens.css that set --medo-layout-columns. */
async function modeStarts(tokens: Map<string, DocToken>): Promise<Record<Mode, DocToken | undefined>> {
  const css = await readPackageFile('dist/css/tokens.css');
  const widths = [...css.matchAll(/@media \(min-width: ([\d.]+)em\) \{\s*:root \{\s*--medo-layout-columns:/g)].map((m) => `${Number(m[1]) * 16}px`);
  if (widths.length !== 2) throw new Error(`${PACKAGE}/dist/css/tokens.css: expected 2 layout mode queries, found ${widths.length}`);
  const breakpoint = (width: string) => {
    const token = [...tokens.values()].find((t) => t.path[0] === 'breakpoint' && t.light === width);
    if (!token) throw new Error(`Spacing sample: the layout mode at ${width} matches no breakpoint token`);
    return token;
  };
  return { mobile: undefined, tablet: breakpoint(widths[0]), desktop: breakpoint(widths[1]) };
}

interface LayoutRow {
  token: DocToken;
  values: Record<Mode, number>;
}

/** Every layout token in the order of the token docs, with its value in each mode. */
async function layoutRows(only?: string[]): Promise<LayoutRow[]> {
  const tokens = await allTokens();
  const files = Object.fromEntries(
    await Promise.all(MODES.map(async (mode) => [mode, JSON.parse(await readPackageFile(`src/layout/${mode}.json`)) as ModeFile])),
  ) as Record<Mode, ModeFile>;
  const rows = (await getTokenGroup('layout')).tokens
    .filter((t) => !only || only.some((prefix) => t.name === prefix || t.name.startsWith(`${prefix}/`)))
    .map((token) => ({
      token,
      values: Object.fromEntries(MODES.map((mode) => [mode, resolve(files[mode], token.path, tokens, mode)])) as Record<Mode, number>,
    }));
  if (!rows.length) throw new Error(`Spacing sample: no layout tokens for ${only?.join(', ')}`);
  return rows;
}

const isCount = (row: LayoutRow) => row.token.type === 'number';
const show = (row: LayoutRow, mode: Mode) => (isCount(row) ? String(row.values[mode]) : px(row.values[mode]));

/** "16 · 24 · 24 px", or "8 px" when the value is the same in every mode. */
function acrossModes(row: LayoutRow) {
  const values = MODES.map((mode) => row.values[mode]);
  return values.every((v) => v === values[0]) ? px(values[0]) : `${values.join(', ')} px`;
}

/** "Rule: cards and tiles in a grid or list. Equals …" → "Cards and tiles in a grid or list." */
function ruleUse(description = '') {
  const first = /^(?:Rule:\s*)?(.*?[.!?])(?=\s|$)/.exec(description)?.[1] ?? description;
  return first.charAt(0).toUpperCase() + first.slice(1);
}

/** The six spacing rules: what each is for, its value in Mobile · Tablet · Desktop, and a bar at today's width. */
export async function SpacingRules() {
  const rows = await layoutRows(['layout/gap']);
  return (
    <StaticTable variant="content" caption="The six spacing rules" captionHidden>
      <thead>
        <tr>
          <th scope="col">Rule</th>
          <th scope="col">Use for</th>
          <th scope="col">Mobile, Tablet, Desktop</th>
          <th scope="col">At this width</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.token.name}>
            <td className="medo-table__cell--code">{row.token.path.at(-1)}</td>
            <td className="medo-text-secondary">{ruleUse(row.token.description)}</td>
            <td className="medo-table__cell--code medo-text-secondary">{acrossModes(row)}</td>
            <td>
              <span aria-hidden="true" className={styles.bar} style={{ inlineSize: `var(${row.token.cssVar})` }} />
            </td>
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}

export interface LayoutModesProps {
  /** Only tokens whose name starts with one of these, e.g. ['layout/gap']. Default: every layout token. */
  only?: string[];
  /** Names the table for screen readers. */
  label: string;
}

/** Layout tokens per mode: Token · Mobile · Tablet · Desktop, with the width where each mode starts. */
export async function LayoutModes({ only, label }: LayoutModesProps) {
  const [rows, starts] = await Promise.all([layoutRows(only), allTokens().then(modeStarts)]);
  const heading = (mode: Mode) => {
    const start = starts[mode];
    return start ? `${MODE_LABELS[mode]} (from ${pxOf(start)})` : MODE_LABELS[mode];
  };
  return (
    <StaticTable variant="content" caption={label} captionHidden>
      <thead>
        <tr>
          <th scope="col">Token</th>
          {MODES.map((mode) => (
            <th key={mode} scope="col">
              {heading(mode)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.token.name}>
            <td className="medo-table__cell--code">{row.token.name}</td>
            {MODES.map((mode) => (
              <td key={mode} className="medo-table__cell--code medo-text-secondary">
                {show(row, mode)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}

/** The 4 px scale from the smallest step up: token, px and a bar of that width. */
export async function SpaceScale() {
  const tokens = [...(await getTokenGroup('space')).tokens].sort((a, b) => toPx(a.light) - toPx(b.light));
  return (
    <StaticTable variant="content" caption="The space scale" captionHidden>
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col">Value</th>
          <th scope="col">
            <span className="medo-visually-hidden">Bar</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {tokens.map((token) => (
          <tr key={token.name}>
            <td className="medo-table__cell--code">{token.name}</td>
            <td className="medo-table__cell--code medo-text-secondary">{pxOf(token)}</td>
            <td>
              <span aria-hidden="true" className={styles.bar} style={{ inlineSize: `var(${token.cssVar})` }} />
            </td>
          </tr>
        ))}
      </tbody>
    </StaticTable>
  );
}

async function tokensFor(prefix: string, group: string) {
  const tokens = (await getTokenGroup(group)).tokens.filter((t) => t.name.startsWith(`${prefix}/`));
  if (!tokens.length) throw new Error(`Spacing sample: no tokens start with ${prefix}/`);
  return tokens;
}

/** Squares as large as each token of one size group, e.g. prefix="size/control" or "size/icon". */
export async function SizeScale({ prefix, label }: { prefix: string; label: string }) {
  const tokens = await tokensFor(prefix, 'size');
  return (
    <ul className={styles.shapes} aria-label={label}>
      {tokens.map((token) => (
        <li key={token.name} className={styles.shape}>
          <span aria-hidden="true" className={styles.square} style={{ inlineSize: `var(${token.cssVar})`, blockSize: `var(${token.cssVar})` }} />
          <span className="medo-text-code-sm">{token.name}</span>
          <span className="medo-text-caption medo-text-secondary">{pxOf(token)}</span>
        </li>
      ))}
    </ul>
  );
}

/** One tile per radius token, each with that radius. */
export async function RadiusScale() {
  const tokens = (await getTokenGroup('radius')).tokens;
  return (
    <ul className={styles.shapes} aria-label="Radius steps">
      {tokens.map((token) => (
        <li key={token.name} className={styles.shape}>
          <span aria-hidden="true" className={styles.tile} style={{ borderRadius: `var(${token.cssVar})` }} />
          <span className="medo-text-code-sm">{token.name}</span>
          <span className="medo-text-caption medo-text-secondary">{pxOf(token)}</span>
        </li>
      ))}
    </ul>
  );
}

/** The layout grid at the current width: as many columns as the mode has, with its gutter, and a line naming both. */
export async function LayoutGrid() {
  const [rows, starts] = await Promise.all([layoutRows(['layout/columns', 'layout/gutter', 'layout/margin']), allTokens().then(modeStarts)]);
  const value = (name: string, mode: Mode) => rows.find((r) => r.token.name === name)!.values[mode];
  const most = Math.max(...MODES.map((mode) => value('layout/columns', mode)));
  return (
    <div className={styles.frame}>
      <Grid columns="layout" aria-hidden="true" className={styles.grid}>
        {Array.from({ length: most }, (_, index) => (
          <span key={index} className={styles.column}>
            {index + 1}
          </span>
        ))}
      </Grid>
      {MODES.map((mode) => {
        const start = starts[mode];
        return (
          <p key={mode} className={`medo-text-body-sm medo-text-secondary ${styles[mode]}`}>
            {`${MODE_LABELS[mode]}${start ? ` (from ${pxOf(start)})` : ''}: ${value('layout/columns', mode)} columns, ${px(value('layout/gutter', mode))} gutter, ${px(value('layout/margin', mode))} page margin.`}
          </p>
        );
      })}
    </div>
  );
}

const Block = ({ children, grow }: { children: string; grow?: boolean }) => (
  <span className={grow ? `${styles.block} ${styles.grow}` : styles.block}>{children}</span>
);

/**
 * A mock page built with the six rules. Blocks sit on a brand background, so every gap shows as a stripe of its own
 * width. It is one image for assistive technology; the list after it on the page names the gaps.
 */
export function SpacingNesting({ label }: { label: string }) {
  return (
    <Stack gap="section" role="img" aria-label={label} className={styles.nest}>
      <Stack>
        <Block>Heading</Block>
        <Block>Text</Block>
        <Stack direction="horizontal">
          <Block grow>Button</Block>
          <Block grow>Button</Block>
        </Stack>
      </Stack>
      <Stack gap="group">
        <Stack>
          <Block>Heading</Block>
          <Stack gap="fields">
            <Block>Field</Block>
            <Block>Field</Block>
          </Stack>
        </Stack>
        <Stack>
          <Block>Heading</Block>
          <Grid columns={3}>
            <Block>Card</Block>
            <Block>Card</Block>
            <Block>Card</Block>
          </Grid>
        </Stack>
      </Stack>
    </Stack>
  );
}

/** Three cards in a row with the given rules between them, on the same brand background: a do or don't sample. */
export function GapRow({ gaps, label }: { gaps: [SpacingRule, SpacingRule]; label: string }) {
  return (
    <div role="img" aria-label={label} className={styles.row}>
      <Block grow>Card</Block>
      {gaps.map((gap, index) => (
        <span key={index} className={`${styles.block} ${styles.grow}`} style={{ marginInlineStart: `var(--medo-layout-gap-${gap})` }}>
          Card
        </span>
      ))}
    </div>
  );
}
