/**
 * What to do when a color does not pass. A color of a brand is rarely free to change, so the first ways keep it and
 * change what stands on it: the text, or where the color is used. Changing the color itself comes last. Every way is a
 * whole choice, measured by the same check as any other, and is offered only when it helps.
 */
import { brandSteps, check, closest, isHex, painter, type Choice, type Result, type Rules, type Tokens } from './check';
import { STEPS, contrast, luminance, partsOf } from './math';

export interface Way {
  id: 'charts' | 'white-text' | 'dark-text' | 'neutral-buttons' | 'darker-buttons' | 'closest' | 'place' | 'closest-base';
  title: string;
  text: string;
  /** Your color stays as it is. */
  keeps: boolean;
  choice: Choice;
  result: Result;
}

const both = (ref: string) => ({ light: ref, dark: ref });
const WHITE = '#ffffff';
const INK = 'neutral:10';

/** Controls in a darker shade with a light check in Light, in your color with a dark check in Dark. */
const controls = (steps: string[]): Tokens => ({
  'action/control': { light: steps[6], dark: 'primary:6' },
  'action/control-hover': { light: steps[7], dark: 'primary:3' },
  'action/control-pressed': { light: steps[8], dark: 'primary:2' },
  'text/on-control': { light: WHITE, dark: INK },
});

/** Charts in a darker shade in Light. In Dark they keep the steps med.o gives them. */
const charts = (steps: string[]): Tokens => ({
  'data/1': { light: steps[6], dark: 'primary:4' },
  'data/muted': { light: steps[4], dark: 'primary:4' },
  'data/strong': { light: steps[6], dark: 'primary:2' },
});

/** A bold area in your color, as it is, with dark text on it, in both modes. */
const DARK_ON_AREA: Tokens = { 'surface/brand-bold': both('primary:6'), 'text/on-brand': both(INK), 'text/on-brand-secondary': both('neutral:9') };

export function advise(choice: Choice, rules: Rules): { theme: Way[]; base: Way[] } {
  const plain: Choice = { brand: choice.brand, gray: choice.gray };
  const own = isHex(choice.gray);
  const baseFails = own && check({ brand: rules.primary[6], gray: choice.gray }, rules).failed.length > 0;
  const base: Way[] = [];
  if (baseFails) {
    const at = (grayStep: number): Choice => ({ brand: rules.primary[6], gray: choice.gray, grayStep });
    const light = luminance(choice.gray);
    const near = [...STEPS.keys()].sort((a, b) => Math.abs(Math.log((luminance(rules.neutral[a]) + 0.05) / (light + 0.05))) - Math.abs(Math.log((luminance(rules.neutral[b]) + 0.05) / (light + 0.05))));
    const step = near.slice(0, 4).map((i) => STEPS[i]).find((each) => check(at(each), rules).failed.length === 0);
    if (step !== undefined) {
      base.push({ id: 'place', keeps: true, title: `Use your gray at step ${step}`, text: `It is ${light > luminance(rules.neutral[6]) ? 'too light' : 'too dark'} for quiet text, and right for step ${step}. It stays as it is, and the other steps follow its hue.`, choice: at(step), result: check(at(step), rules) });
    }
    const gray = closest(choice.gray, (hex) => check({ brand: rules.primary[6], gray: hex }, rules).failed.length === 0);
    if (gray) {
      const next = { brand: rules.primary[6], gray };
      base.push({ id: 'closest-base', keeps: false, title: `Change the base color to ${gray.toUpperCase()}`, text: 'The closest gray of the same hue that works at step 600.', choice: next, result: check(next, rules) });
    }
  }

  // A base color that fails on its own is not the fault of the theme color: it is measured beside the gray of med.o.
  const beside: Choice = baseFails && choice.grayStep === undefined ? { brand: choice.brand, gray: 'slate' } : { ...plain, grayStep: choice.grayStep };
  const now = check(beside, rules);
  if (now.failed.length === 0) return { theme: [], base };

  const shade = closest(choice.brand, (hex) => check({ ...beside, brand: hex }, rules).failed.length === 0);
  const steps = shade && brandSteps(shade, rules);
  // Lines and bars in a light color are lost on white.
  const pale = now.failed.some((pair) => pair.group === 'Charts') && steps ? charts(steps) : undefined;
  const dark: Tokens = {
    ...DARK_ON_AREA,
    'text/on-action': both(INK),
    'action/primary': both('primary:6'),
    'action/primary-hover': both('primary:3'),
    'action/primary-pressed': both('primary:2'),
  };
  // A light color is too faint for a checkbox on white, and some colors are strong enough for both.
  const faint = check({ ...beside, tokens: { ...dark, ...pale } }, rules).failed.length > 0;
  const also = pale ? ' Charts take a darker shade in Light.' : '';
  const ways: Omit<Way, 'result'>[] = [
    ...(pale
      ? [{ id: 'charts' as const, keeps: true, title: 'A darker shade for charts', text: 'Lines and bars take a darker shade of your color in Light, so they stand out from white. Everything else stays as it is.', choice: { ...beside, tokens: pale } }]
      : []),
    {
      id: 'white-text',
      keeps: true,
      title: 'White for the smaller text',
      text: `Smaller text on a bold area turns plain white. It was a light shade of your color.${also}`,
      choice: { ...beside, tokens: { 'text/on-brand-secondary': both(WHITE), ...pale } },
    },
    {
      id: 'dark-text',
      keeps: true,
      title: 'Dark text on your color',
      text: `Buttons and bold areas keep your color, and the text on them turns almost black.${faint ? ' Checkboxes, switches and charts get a darker shade in Light, so they stand out from white.' : also}`,
      choice: { ...beside, tokens: { ...dark, ...pale, ...(faint && steps && controls(steps)) } },
    },
    {
      id: 'neutral-buttons',
      keeps: true,
      title: 'Dark buttons, your color for large areas',
      text: `Bold areas show your color with dark text. Buttons and controls are almost black in Light, and your color in Dark.${also}`,
      choice: {
        ...beside,
        tokens: {
          ...DARK_ON_AREA,
          'action/primary': { light: 'neutral:9', dark: 'primary:6' },
          'action/primary-hover': { light: 'neutral:8', dark: 'primary:3' },
          'action/primary-pressed': { light: 'neutral:7', dark: 'primary:2' },
          ...pale,
        },
      },
    },
  ];
  if (shade && steps) {
    ways.push(
      {
        id: 'darker-buttons',
        keeps: true,
        title: 'Darker buttons, your color for large areas',
        text: `Bold areas show your color with dark text. Buttons and controls take ${shade.toUpperCase()} with white text in Light.${also}`,
        choice: {
          ...beside,
          tokens: {
            ...DARK_ON_AREA,
            'action/primary': { light: steps[6], dark: 'primary:4' },
            'action/primary-hover': { light: steps[7], dark: 'primary:3' },
            'action/primary-pressed': { light: steps[8], dark: 'primary:2' },
            ...pale,
          },
        },
      },
      {
        id: 'closest',
        keeps: false,
        title: `Change the color to ${shade.toUpperCase()}`,
        text: 'The closest color of the same hue that works everywhere with white text. This replaces your color.',
        choice: { ...beside, brand: shade },
      },
    );
  }
  const measured = ways.map((way): Way => ({ ...way, result: check(way.choice, rules) }));
  const smallest = measured.find((way) => (way.id === 'charts' || way.id === 'white-text') && way.result.failed.length === 0);
  const theme = measured
    // Only what passes everything is a recommendation.
    .filter((way) => way.result.failed.length === 0)
    // One small change that is enough makes the larger ones that rebuild the color needless.
    .filter((way) => !smallest || way === smallest || way.id === 'closest');
  return { theme, base };
}

/* ---------- Color blindness: what is left of the colors that carry a meaning ---------- */

/** Full color blindness of each kind, in linear RGB (Machado, Oliveira and Fernandes 2009). */
export const SIGHT = {
  protan: [0.152286, 1.052583, -0.204868, 0.114503, 0.786281, 0.099216, -0.003882, -0.048116, 1.051998],
  deutan: [0.367322, 0.860646, -0.227968, 0.280085, 0.672501, 0.047413, -0.01182, 0.04294, 0.968881],
  tritan: [1.255528, -0.076749, -0.178779, -0.078411, 0.930809, 0.147602, 0.004733, 0.691367, 0.3039],
};
export type Vision = keyof typeof SIGHT;
const channel = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const back = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
export function seenWith(hex: string, vision: Vision) {
  const rgb = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255));
  const m = SIGHT[vision];
  return `#${[0, 3, 6].map((row) => Math.round(back(Math.min(1, Math.max(0, m[row] * rgb[0] + m[row + 1] * rgb[1] + m[row + 2] * rgb[2]))) * 255).toString(16).padStart(2, '0')).join('')}`;
}

/* ---------- Good to know: nothing WCAG measures, and still something people trip over ---------- */

export interface Hint {
  id: 'like-danger' | 'like-warning' | 'like-success' | 'mixed-up' | 'same-hover';
  title: string;
  text: string;
  /** The tokens that solve it, where tokens can. Only these: the rest of the choice may still change. */
  tokens?: Tokens;
  action?: string;
}

/** How far two colors lie apart to the eye (OKLab). Below 0.08 people take them for the same color at a glance. */
export function distance(a: string, b: string) {
  const [x, y] = [a, b].map((hex) => {
    const { L, c, h } = partsOf(hex);
    return [L, c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)];
  });
  return Math.hypot(...x.map((value, i) => value - y[i]));
}
const ALIKE = 0.08;
const MEANINGS = [
  { id: 'like-danger', token: 'feedback/danger/solid', title: 'Your color looks like an error', text: 'A main button could be read as “Delete”. Give the button that deletes an icon and a clear word, and keep red messages short and with an icon.' },
  { id: 'like-warning', token: 'feedback/warning/solid', title: 'Your color looks like a warning', text: 'People may take a bold area for a warning. Give warnings their icon and a title, so the color does not have to carry the meaning alone.' },
  { id: 'like-success', token: 'feedback/success/solid', title: 'Your color looks like success', text: 'A green button may look as if something is done already. Say “Saved” in words, not only in green.' },
] as const;

export function hints(choice: Choice, rules: Rules): Hint[] {
  const paint = painter(choice, rules);
  const out: Hint[] = MEANINGS.filter(({ token }) => distance(choice.brand, paint(token, 'light')) < ALIKE).map(({ id, title, text }) => ({ id, title, text }));
  // Red-weak and green-weak sight together are about 1 in 12 men.
  const danger = paint('feedback/danger/solid', 'light');
  if (!out.some((hint) => hint.id === 'like-danger') && (['protan', 'deutan'] as const).some((vision) => distance(seenWith(choice.brand, vision), seenWith(danger, vision)) < ALIKE)) {
    out.push({ id: 'mixed-up', title: 'Color blind people see your color as the red of errors', text: 'About 1 in 12 men do not tell red and green apart. Never let the color alone say that something is wrong: add an icon and a word.' });
  }
  const [rest, hover] = [paint('action/primary', 'light'), paint('action/primary-hover', 'light')];
  if (contrast(rest, hover) < 1.15) {
    const tokens: Tokens = { 'action/primary-hover': { light: 'primary:5', dark: 'primary:3' }, 'action/primary-pressed': { light: 'primary:4', dark: 'primary:2' } };
    const helps = check({ ...choice, tokens: { ...choice.tokens, ...tokens } }, rules).failed.length <= check(choice, rules).failed.length;
    out.push({
      id: 'same-hover',
      title: 'Buttons hardly change under the pointer',
      text: 'The shade under the pointer lies too close to your color, so nothing seems to happen.',
      ...(helps && { tokens, action: 'Lighter under the pointer' }),
    });
  }
  return out;
}

/* ---------- Two colors alone (the contrast checker) ---------- */

export interface Fix {
  id: 'ink' | 'front' | 'back';
  front: string;
  back: string;
}
/** What makes two colors readable on each other. One of the two always stays. */
export function fixes(front: string, back: string, min = 4.5): Fix[] {
  if (contrast(front, back) >= min) return [];
  const ink = contrast('#000000', back) >= contrast(WHITE, back) ? '#000000' : '#FFFFFF';
  const darker = closest(front, (hex) => contrast(hex, back) >= min)?.toUpperCase();
  const ground = closest(back, (hex) => contrast(front, hex) >= min)?.toUpperCase();
  return [
    { id: 'ink' as const, front: ink, back },
    ...(darker && darker !== ink ? [{ id: 'front' as const, front: darker, back }] : []),
    ...(ground ? [{ id: 'back' as const, front, back: ground }] : []),
  ];
}
