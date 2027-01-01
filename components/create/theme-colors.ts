/**
 * The colors of Create, worked out at build time from the installed @med-o/design-tokens: the steps of every theme
 * color and of every base color beside it. A step keeps the luminance of the med.o step it replaces, so its contrast
 * to every other step stays what the design system checked. checkColors() proves it: every pair of text and
 * background of the package (dist/docs/contrast.json) is measured again for every choice, in Light and Dark, and a
 * pair below the minimum stops the build. So Create can say that every choice is accessible. Runs in Node only.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { GRAY_CHROMA, PROFILE, contrast, hueOf, recolor } from '../colors/math';
import type { Rules } from '../colors/check';
import { BRANDS, GRAYS, STEPS, type Colors } from './theme';

interface Leaf {
  $value: string;
}
type Tree = { [key: string]: Tree | Leaf | string };
/** The values of a token file by their path: { 'color.primary.600': '{color.brand.600}' }. */
const flat = (node: Tree, at: string[] = []): [string, string][] =>
  Object.entries(node).flatMap(([key, value]) => (key.startsWith('$') || typeof value === 'string' ? [] : typeof value.$value === 'string' ? [[[...at, key].join('.'), value.$value]] : flat(value as Tree, [...at, key])));

const PACKAGE = path.join(process.cwd(), 'node_modules/@med-o/design-tokens');
const read = async (file: string) => JSON.parse(await readFile(path.join(PACKAGE, file), 'utf8')) as unknown;

interface Tokens {
  min: number;
  /** Primitive colors and their aliases. */
  palette: Record<string, string>;
  light: Record<string, string>;
  dark: Record<string, string>;
  pairs: { surface: string; text: string; group: string }[];
}

async function readTokens(): Promise<Tokens> {
  const [primitive, alias, light, dark, checked] = await Promise.all(['src/color/primitive.json', 'src/color/alias.json', 'src/color/light.json', 'src/color/dark.json', 'dist/docs/contrast.json'].map(read));
  const { min, groups } = checked as { min: number; groups: { name: string; pairs: { surface: string; text: string }[] }[] };
  return {
    min,
    palette: Object.fromEntries([...flat(primitive as Tree), ...flat(alias as Tree)]),
    light: Object.fromEntries(flat(light as Tree)),
    dark: Object.fromEntries(flat(dark as Tree)),
    pairs: groups.flatMap((group) => group.pairs.map(({ surface, text }) => ({ surface, text, group: group.name }))),
  };
}

const stepsOf = (tokens: Tokens, name: string) =>
  STEPS.map((step) => {
    let value = tokens.palette[`color.${name}.${step}`];
    while (value?.startsWith('{')) value = tokens.palette[value.slice(1, -1)];
    if (!value) throw new Error(`@med-o/design-tokens has no color.${name}.${step}`);
    return value;
  });

type Mode = 'light' | 'dark';
/** The color behind a token, with the steps of primary and neutral replaced. A token can also follow another one. */
function resolve(value: string, tokens: Tokens, mode: Mode, primary: string[], neutral: string[]): string {
  const key = value.match(/^\{(.+)\}$/)?.[1];
  if (!key) return value;
  if (key in tokens[mode]) return resolve(tokens[mode][key], tokens, mode, primary, neutral);
  const [, name, step] = key.split('.');
  if (name === 'primary') return primary[STEPS.indexOf(Number(step))];
  if (name === 'neutral') return neutral[STEPS.indexOf(Number(step))];
  if (!(key in tokens.palette)) throw new Error(`@med-o/design-tokens has no ${key}`);
  return resolve(tokens.palette[key], tokens, mode, primary, neutral);
}

/** The pairs that fall below the minimum with these steps, as sentences. */
function failures(tokens: Tokens, primary: string[], neutral: string[]) {
  return (['light', 'dark'] as const).flatMap((mode) =>
    tokens.pairs.flatMap(({ surface, text }) => {
      const [front, back] = [text, surface].map((name) => {
        const value = tokens[mode][`color.${name.replaceAll('/', '.')}`];
        if (!value) throw new Error(`@med-o/design-tokens has no color ${name} in ${mode}`);
        return resolve(value, tokens, mode, primary, neutral);
      });
      const ratio = contrast(front, back);
      return ratio < tokens.min ? [`${text} on ${surface} in ${mode}: ${ratio} : 1`] : [];
    }),
  );
}

let colors: Promise<Colors> | undefined;

/** The colors of every choice, checked. */
export function getColors(): Promise<Colors> {
  colors ??= (async () => {
    const tokens = await readTokens();
    const [brand, slate] = [stepsOf(tokens, 'primary'), stepsOf(tokens, 'neutral')];
    const problems: string[] = [];
    const brands = Object.fromEntries(
      BRANDS.map(({ id, hue, chroma }) => {
        const ramp = hue === undefined ? brand : recolor(brand, hue, PROFILE.map((part) => part * chroma));
        const grays = Object.fromEntries(
          GRAYS.map((gray) => {
            const tint = GRAY_CHROMA[gray.id];
            const steps = tint ? recolor(slate, tint.hue ?? hueOf(ramp[5]), tint.chroma) : slate;
            problems.push(...failures(tokens, ramp, steps).map((problem) => `${id} with ${gray.id}: ${problem}`));
            return [gray.id, steps];
          }),
        );
        return [id, { ramp, grays }];
      }),
    );
    if (problems.length) throw new Error(`Create offers colors that are not accessible (minimum ${tokens.min} : 1):\n${problems.map((problem) => `  ${problem}`).join('\n')}`);
    return { pairs: tokens.pairs.length, brands };
  })();
  return colors;
}

/** What a chart or a rating is drawn with. They stand on every surface for content, and WCAG 1.4.11 asks for 3 : 1. */
const DATA_GROUNDS = ['surface/canvas', 'surface/default', 'surface/raised', 'surface/subtle'];
const dataColors = (tokens: Tokens) => Object.keys(tokens.light).filter((key) => key.startsWith('color.data.')).map((key) => key.slice(6).replaceAll('.', '/'));
/** What a control is drawn with, and where it stands: 3 : 1 as well. */
const CONTROLS = ['action/control', 'border/strong', 'action/toggle-off'];
const GROUNDS = ['surface/canvas', 'surface/default', 'surface/raised'];

/**
 * The same check for the browser, where people bring colors of their own (/colors): every pair of text and background,
 * and every control and every color of a chart on its ground, with the tokens both modes give them. A color is a value, a step of the two scales
 * that change ("primary:6"), or another token it follows ("action/primary").
 */
export async function getRules(): Promise<Rules> {
  const tokens = await readTokens();
  const place = (name: string) => STEPS.map((_, i) => `${name}:${i}`);
  const pairs = [
    ...tokens.pairs.map((pair) => ({ ...pair, min: tokens.min })),
    ...GROUNDS.flatMap((surface) => CONTROLS.map((text) => ({ surface, text, group: 'Controls', min: 3 }))),
    ...DATA_GROUNDS.flatMap((surface) => dataColors(tokens).map((text) => ({ surface, text, group: 'Charts', min: 3 }))),
  ];
  const names = [...new Set(pairs.flatMap((pair) => [pair.surface, pair.text])), 'feedback/danger/solid', 'feedback/warning/solid', 'feedback/success/solid'];
  const refs = (mode: Mode) =>
    Object.fromEntries(
      names.map((name) => {
        const value = tokens[mode][`color.${name.replaceAll('/', '.')}`];
        if (!value) throw new Error(`@med-o/design-tokens has no color ${name} in ${mode}`);
        const other = names.find((each) => value === `{color.${each.replaceAll('/', '.')}}`);
        return [name, other ?? resolve(value, tokens, mode, place('primary'), place('neutral'))];
      }),
    );
  return { min: tokens.min, primary: stepsOf(tokens, 'primary'), neutral: stepsOf(tokens, 'neutral'), pairs, light: refs('light'), dark: refs('dark') };
}
