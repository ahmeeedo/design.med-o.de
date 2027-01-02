/**
 * The check of colors people bring (/colors). A color of your own stands at step 600 as it is, and the other steps
 * follow its hue: for the theme that is the color of buttons in Light, for the base color the color of quiet text.
 * Then every pair of text and background the design system checks for itself is measured with these steps, in Light
 * and Dark. When a pair fails, closest() looks for the color nearest to the one that was chosen with which all hold.
 */
import { GRAY_CHROMA, PROFILE, STEPS, atLightness, colorAt, contrast, hueOf, luminance, partsOf, recolor } from './math';

export type Mode = 'light' | 'dark';
/** What the build hands to the browser (getRules in create/theme-colors.ts). */
export interface Rules {
  min: number;
  primary: string[];
  neutral: string[];
  pairs: { surface: string; text: string; group: string; min: number }[];
  /** The color of every token in the pairs: a value, a step of a scale ("primary:6"), or a token it follows. */
  light: Record<string, string>;
  dark: Record<string, string>;
}
/** Tokens a theme sets itself, because its color needs it: dark text on a light color, for example. */
export type Tokens = Record<string, { light: string; dark: string }>;
export interface Choice {
  brand: string;
  /** slate, gray, warm, tinted, or a color of your own as hex. */
  gray: string;
  tokens?: Tokens;
  /** The step your own base color stands at: 600 when it is not given. */
  grayStep?: number;
}
export interface Pair {
  group: string;
  surface: string;
  text: string;
  mode: Mode;
  colors: [string, string];
  ratio: number;
  /** What WCAG asks for: 4.5 for text, 3 for controls and charts. */
  min: number;
}
export interface Result {
  pairs: Pair[];
  failed: Pair[];
  lowest: Pair;
  level: 'success' | 'warning' | 'danger';
}

/** Large text and parts of the interface need 3 : 1 (WCAG 1.4.3 and 1.4.11). Below that a pair works for nothing. */
export const LARGE = 3;
export const isHex = (value: string) => /^#[0-9a-f]{6}$/i.test(value);
const OWN = STEPS.indexOf(600);

/** The steps around a color of your own: it stays as it is, and its neighbors keep the distance med.o has. */
function around(hex: string, base: string[], chroma: number[], own = OWN) {
  const light = base.map(luminance);
  const hue = hueOf(hex);
  const steps = base.map((_, i) => (i === own ? hex.toLowerCase() : ''));
  let at = luminance(hex);
  for (let i = own + 1; i < base.length; i++) {
    at = Math.max(0, Math.min(light[i], ((at + 0.05) * (light[i] + 0.05)) / (light[i - 1] + 0.05) - 0.05));
    steps[i] = colorAt(at, chroma[i], hue);
  }
  // Lighter steps stay where med.o has them, from the first one that is clearly lighter than the color. Those between
  // share the way evenly, so a light color still gets tints that differ from each other and from white.
  const start = luminance(hex) + 0.05;
  let first = own - 1;
  while (first > 0 && light[first] + 0.05 < start * 1.12 ** (own - first)) first--;
  const end = Math.max(light[first] + 0.05, Math.min(1.05, start * 1.02 ** (own - first)));
  for (let i = own - 1; i >= 0; i--) {
    const next = i < first ? light[i] : start * (end / start) ** ((own - i) / (own - first)) - 0.05;
    // The steps 50 and 100 are surfaces on white, such as what is chosen: never lighter than in med.o, or they vanish.
    steps[i] = colorAt(i < 2 ? Math.min(next, light[i]) : next, chroma[i], hue);
  }
  return steps;
}

/** The steps of med.o every own color starts from. */
export type Scales = Pick<Rules, 'primary' | 'neutral'>;
export function brandSteps(brand: string, rules: Scales) {
  const { c } = partsOf(brand);
  const peak = c < 0.02 ? 0 : Math.min(0.24, Math.max(0.06, c * 1.05));
  return around(brand, rules.primary, PROFILE.map((part) => part * peak));
}
export function graySteps({ brand, gray, grayStep = 600 }: Choice, rules: Scales) {
  const tint = GRAY_CHROMA[gray];
  if (tint) return recolor(rules.neutral, tint.hue ?? hueOf(brandSteps(brand, rules)[5]), tint.chroma);
  if (!isHex(gray)) return rules.neutral;
  // As strong as the color that was chosen, and never stronger than a gray can be.
  const strength = Math.min(1.4, partsOf(gray).c / 0.034);
  return around(gray, rules.neutral, GRAY_CHROMA.tinted.chroma.map((part) => part * strength), STEPS.indexOf(grayStep));
}

export const ratioOf = contrast;
/** The color behind a reference, with the steps of a choice. */
export function painter(choice: Choice, rules: Rules) {
  const scales: Record<string, string[]> = { primary: brandSteps(choice.brand, rules), neutral: graySteps(choice, rules) };
  const paint = (token: string, mode: Mode): string => {
    const ref = choice.tokens?.[token]?.[mode] ?? rules[mode][token];
    if (ref in rules[mode]) return paint(ref, mode);
    const [scale, step] = ref.split(':');
    return step === undefined ? ref : scales[scale][Number(step)];
  };
  return paint;
}
export function check(choice: Choice, rules: Rules): Result {
  const paint = painter(choice, rules);
  const pairs = (['light', 'dark'] as const).flatMap((mode) =>
    rules.pairs.map((pair): Pair => {
      const colors: [string, string] = [paint(pair.text, mode), paint(pair.surface, mode)];
      return { ...pair, mode, colors, ratio: contrast(...colors) };
    }),
  );
  // The worst first: how much of what it needs a pair has.
  const failed = pairs.filter((pair) => pair.ratio < pair.min).sort((a, b) => a.ratio / a.min - b.ratio / b.min);
  const lowest = failed[0] ?? pairs.reduce((a, b) => (b.ratio / b.min < a.ratio / a.min ? b : a));
  // A warning: every text can be read at least when it is large, or only controls are faint.
  const level = failed.length === 0 ? 'success' : failed.some((pair) => pair.min > LARGE && pair.ratio < LARGE) ? 'danger' : 'warning';
  return { pairs, failed, lowest, level };
}

/**
 * Whether every pair of a choice passes, without measuring the rest after the first that fails. What failed for one
 * color mostly fails for the next one too, so those pairs come first. For closest(), which asks for many colors.
 */
export function passer(rules: Rules) {
  const order = (['light', 'dark'] as const).flatMap((mode) => rules.pairs.map((pair) => ({ ...pair, mode })));
  return (choice: Choice) => {
    const paint = painter(choice, rules);
    const at = order.findIndex((pair) => contrast(paint(pair.text, pair.mode), paint(pair.surface, pair.mode)) < pair.min);
    if (at > 0) order.unshift(...order.splice(at, 1));
    return at < 0;
  };
}

/** The same hue and strength, as near in lightness as it can be while `holds` is true. Looks both ways. */
export function closest(hex: string, holds: (hex: string) => boolean) {
  const { L, c, h } = partsOf(hex);
  for (let away = 0.005; away < 1; away += 0.005) {
    for (const lightness of [L - away, L + away]) {
      if (lightness < 0.05 || lightness > 1) continue;
      const color = atLightness(lightness, c, h);
      if (holds(color)) return color;
    }
  }
  return undefined;
}

/** A theme people saved (saved.ts). */
export interface SavedTheme extends Choice {
  name: string;
}
/** A color as a theme names it: a value, a step ("primary:6") or another token ("action/primary"). */
const isRef = (value: unknown) => typeof value === 'string' && (isHex(value) || /^(primary|neutral):([0-9]|10)$/.test(value) || /^[a-z0-9-]+(\/[a-z0-9-]+)+$/.test(value));
/** A theme as it was stored: everything else in the storage of the browser is left out, and nothing in it reaches a style unchecked. */
export const isSaved = (each: unknown): each is SavedTheme => {
  const theme = each as SavedTheme | null;
  if (typeof theme?.name !== 'string' || !isHex(String(theme.brand)) || !/^([a-z]+|#[0-9a-f]{6})$/i.test(String(theme.gray))) return false;
  if (theme.grayStep !== undefined && !STEPS.includes(theme.grayStep)) return false;
  if (theme.tokens === undefined) return true;
  return typeof theme.tokens === 'object' && theme.tokens !== null && Object.entries(theme.tokens).every(([token, value]) => /^[a-z0-9/-]+$/.test(token) && isRef(value?.light) && isRef(value?.dark));
};
