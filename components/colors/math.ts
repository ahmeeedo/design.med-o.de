/**
 * The arithmetic of colors for Create and Colors: contrast as WCAG measures it, and colors by lightness, chroma and
 * hue (OKLCH). Pure functions: they run at build time (create/theme-colors.ts) and in the browser (check.ts).
 */

/** The steps of a scale, from light to dark. */
export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

/** Chroma per step, relative to the peak of a brand color: light and dark steps carry less color. */
export const PROFILE = [0.12, 0.22, 0.42, 0.66, 0.92, 1, 0.94, 0.8, 0.64, 0.5, 0.34];
/**
 * In Dark the page is the step 950 and its cards are 900, so these two carry little color: the page of a product
 * takes the tone of its base color and stays calm, and fills and borders show the color.
 * Hue and chroma per step of the base colors that are not the gray of med.o. Tinted takes its hue from the brand color.
 */
export const GRAY_CHROMA: Record<string, { hue?: number; chroma: number[] }> = {
  gray: { hue: 0, chroma: STEPS.map(() => 0) },
  warm: { hue: 70, chroma: [0.002, 0.003, 0.005, 0.008, 0.012, 0.014, 0.014, 0.013, 0.01, 0.003, 0.002] },
  tinted: { chroma: [0.004, 0.007, 0.012, 0.02, 0.03, 0.034, 0.034, 0.032, 0.02, 0.004, 0.003] },
};

const toLinearChannel = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toChannel = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
export const luminanceOf = ([r, g, b]: number[]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
/** Linear RGB. A color with alpha lies over white, the worst case, as in the build of the tokens. */
const rgb = (hex: string) => {
  const alpha = hex.length === 9 ? parseInt(hex.slice(7, 9), 16) / 255 : 1;
  return [1, 3, 5].map((i) => toLinearChannel((parseInt(hex.slice(i, i + 2), 16) / 255) * alpha + 1 - alpha));
};
/** One check measures the same few colors hundreds of times, and looking for a color that works runs it again and again. */
const known = new Map<string, number>();
export function luminance(hex: string) {
  let value = known.get(hex);
  if (value === undefined) {
    if (known.size > 20_000) known.clear();
    known.set(hex, (value = luminanceOf(rgb(hex))));
  }
  return value;
}
/** Contrast with two decimals, rounded down: 4.496 is not 4.5, and WCAG does not round up. */
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)];
  return Math.floor(((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)) * 100 + 1e-6) / 100;
}

/** OKLab to linear RGB. */
function toLinear(L: number, a: number, b: number) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
/** Lightness, chroma and hue of a color (OKLCH). */
export function partsOf(hex: string) {
  const [r, g, b] = rgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(a, bb), h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 };
}
export const hueOf = (hex: string) => partsOf(hex).h;
const toHex = (linear: number[]) => '#' + linear.map((x) => Math.round(toChannel(Math.min(1, Math.max(0, x))) * 255).toString(16).padStart(2, '0')).join('');
/** Much faster than x ** 3. */
const cube = (x: number) => x * x * x;
/** What l, m and s in toLinear() add to the luminance of a color. */
const LIGHT = [
  0.2126 * 4.0767416621 - 0.7152 * 1.2684380046 - 0.0722 * 0.0041960863,
  -0.2126 * 3.3077115913 + 0.7152 * 2.6097574011 - 0.0722 * 0.7034186147,
  0.2126 * 0.2309699292 - 0.7152 * 0.3413193965 + 0.0722 * 1.707614701,
];
/** How much chroma gives way at a time. */
const LESS = 0.004;
/**
 * The color of one hue with exactly this luminance. The chroma gives way until the color exists on a screen: less of
 * it always fits better, so the first amount that fits is found by halving. Looking for a recommendation asks for
 * thousands of colors while somebody types or drags.
 */
export function colorAt(target: number, chroma: number, hue: number) {
  const [x, y] = [Math.cos((hue * Math.PI) / 180), Math.sin((hue * Math.PI) / 180)];
  const withChroma = (c: number) => {
    const [a, b] = [c * x, c * y];
    // toLinear() and luminanceOf() in one, without a list for each of the thirty tries.
    const [l, m, s] = [0.3963377774 * a + 0.2158037573 * b, -0.1055613458 * a - 0.0638541728 * b, -0.0894841775 * a - 1.291485548 * b];
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (LIGHT[0] * cube(mid + l) + LIGHT[1] * cube(mid + m) + LIGHT[2] * cube(mid + s) < target) lo = mid;
      else hi = mid;
    }
    return toLinear(lo, a, b);
  };
  const exists = (value: number[]) => value.every((x) => x >= -0.0005 && x <= 1.0005);
  let value = withChroma(Math.max(chroma, 0));
  if (exists(value)) return toHex(value);
  // No chroma at all is a gray, which always exists.
  let [tooMuch, enough] = [0, Math.ceil(chroma / LESS)];
  value = withChroma(0);
  while (enough - tooMuch > 1) {
    const steps = Math.floor((tooMuch + enough) / 2);
    const tried = withChroma(chroma - steps * LESS);
    if (exists(tried)) [enough, value] = [steps, tried];
    else tooMuch = steps;
  }
  return toHex(value);
}
/** A color of this hue and chroma with the lightness L (0 to 1). */
export const atLightness = (L: number, c: number, h: number) => colorAt(luminanceOf(toLinear(L, 0, 0)), c, h);
/** The steps of `base` in another hue: the luminance of each step stays. */
export const recolor = (base: string[], hue: number, chroma: number[]) => base.map((hex, i) => colorAt(luminance(hex), chroma[i], hue));
