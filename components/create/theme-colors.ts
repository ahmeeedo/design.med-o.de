/**
 * The colors of Create, worked out at build time from the installed @med-o/design-tokens: the steps of every theme
 * color and of every base color beside it. A step keeps the luminance of the med.o step it replaces, so its contrast
 * to every other step stays what the design system checked. checkColors() proves it: every pair of text and
 * background of the package (dist/docs/contrast.json) is measured again for every choice, in Light and Dark, and a
 * pair below the minimum stops the build. So Create can say that every choice is accessible. Runs in Node only.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { BRANDS, GRAYS, STEPS, type Colors } from './theme';

/** Chroma per step, relative to the peak of a theme color: light and dark steps carry less color. */
const PROFILE = [0.12, 0.22, 0.42, 0.66, 0.92, 1, 0.94, 0.8, 0.64, 0.5, 0.34];
/**
 * In Dark the page is the step 950 and its cards are 900, so these two carry little color: the page of a product
 * takes the tone of its base color and stays calm, and fills and borders show the color.
 * Hue and chroma per step of the base colors that are not the gray of med.o. Tinted takes its hue from the theme color.
 */
const GRAY_CHROMA: Record<string, { hue?: number; chroma: number[] }> = {
  gray: { hue: 0, chroma: STEPS.map(() => 0) },
  warm: { hue: 70, chroma: [0.002, 0.003, 0.005, 0.008, 0.012, 0.014, 0.014, 0.013, 0.01, 0.003, 0.002] },
  tinted: { chroma: [0.004, 0.007, 0.012, 0.02, 0.03, 0.034, 0.034, 0.032, 0.02, 0.004, 0.003] },
};

const toLinearChannel = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toChannel = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const luminanceOf = ([r, g, b]: number[]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
/** Linear RGB. A color with alpha lies over white, the worst case, as in the build of the tokens. */
const rgb = (hex: string) => {
  const alpha = hex.length === 9 ? parseInt(hex.slice(7, 9), 16) / 255 : 1;
  return [1, 3, 5].map((i) => toLinearChannel((parseInt(hex.slice(i, i + 2), 16) / 255) * alpha + 1 - alpha));
};
const luminance = (hex: string) => luminanceOf(rgb(hex));
/** Contrast as the build of the tokens rounds it. */
export function contrast(a: string, b: string) {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

/** OKLCH to linear RGB. */
function toLinear(L: number, C: number, h: number) {
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
/** The hue of a color (OKLCH). */
function hueOf(hex: string) {
  const [r, g, b] = rgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return ((Math.atan2(0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s) * 180) / Math.PI + 360) % 360;
}
const toHex = (linear: number[]) => '#' + linear.map((x) => Math.round(toChannel(Math.min(1, Math.max(0, x))) * 255).toString(16).padStart(2, '0')).join('');
/** The color of one hue with exactly this luminance. The chroma gives way until the color exists on a screen. */
function colorAt(target: number, chroma: number, hue: number) {
  for (let c = chroma; ; c -= 0.004) {
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (luminanceOf(toLinear(mid, Math.max(c, 0), hue)) < target) lo = mid;
      else hi = mid;
    }
    const value = toLinear(lo, Math.max(c, 0), hue);
    if (c <= 0 || value.every((x) => x >= -0.0005 && x <= 1.0005)) return toHex(value);
  }
}
/** The steps of `base` in another hue: the luminance of each step stays. */
const recolor = (base: string[], hue: number, chroma: number[]) => base.map((hex, i) => colorAt(luminance(hex), chroma[i], hue));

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
  pairs: { surface: string; text: string }[];
}

async function readTokens(): Promise<Tokens> {
  const [primitive, alias, light, dark, checked] = await Promise.all(['src/color/primitive.json', 'src/color/alias.json', 'src/color/light.json', 'src/color/dark.json', 'dist/docs/contrast.json'].map(read));
  const { min, groups } = checked as { min: number; groups: { pairs: { surface: string; text: string }[] }[] };
  return {
    min,
    palette: Object.fromEntries([...flat(primitive as Tree), ...flat(alias as Tree)]),
    light: Object.fromEntries(flat(light as Tree)),
    dark: Object.fromEntries(flat(dark as Tree)),
    pairs: groups.flatMap((group) => group.pairs),
  };
}

const stepsOf = (tokens: Tokens, name: string) =>
  STEPS.map((step) => {
    let value = tokens.palette[`color.${name}.${step}`];
    while (value?.startsWith('{')) value = tokens.palette[value.slice(1, -1)];
    if (!value) throw new Error(`@med-o/design-tokens has no color.${name}.${step}`);
    return value;
  });

/** The color behind a token, with the steps of primary and neutral replaced. */
function resolve(value: string, tokens: Tokens, primary: string[], neutral: string[]): string {
  const key = value.match(/^\{(.+)\}$/)?.[1];
  if (!key) return value;
  const [, name, step] = key.split('.');
  if (name === 'primary') return primary[STEPS.indexOf(Number(step))];
  if (name === 'neutral') return neutral[STEPS.indexOf(Number(step))];
  if (!(key in tokens.palette)) throw new Error(`@med-o/design-tokens has no ${key}`);
  return resolve(tokens.palette[key], tokens, primary, neutral);
}

/** The pairs that fall below the minimum with these steps, as sentences. */
function failures(tokens: Tokens, primary: string[], neutral: string[]) {
  return (['light', 'dark'] as const).flatMap((mode) =>
    tokens.pairs.flatMap(({ surface, text }) => {
      const [front, back] = [text, surface].map((name) => {
        const value = tokens[mode][`color.${name.replaceAll('/', '.')}`];
        if (!value) throw new Error(`@med-o/design-tokens has no color ${name} in ${mode}`);
        return resolve(value, tokens, primary, neutral);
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
