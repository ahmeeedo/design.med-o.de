/**
 * A theme of Create: five choices that stand for a few token values. A brand color replaces the steps of
 * color-primary, a base color the steps of color-neutral, and each step keeps the luminance of the step it replaces.
 * So every pair of text and background the design system checks holds for every choice: theme-colors.ts works the
 * colors out at build time and stops the build if one pair fails. A theme people made on /colors comes with its own
 * colors, which were checked there before they could be saved.
 */
import type { CodeToken, CodeTokens } from '@med-o/ui';
import { brandSteps, graySteps, isSaved, type SavedTheme, type Scales } from '../colors/check';
import { STEPS } from '../colors/math';

export { STEPS };

export interface Theme {
  brand: string;
  gray: string;
  radius: string;
  heading: string;
  font: string;
  /** A theme from /colors. It brings the brand color and the base color, and the choices above rest. */
  own?: SavedTheme;
}

export const DEFAULT: Theme = { brand: 'green', gray: 'slate', radius: 'default', heading: 'dm-sans', font: 'dm-sans' };

/** The brand colors by hue and chroma (OKLCH). The first one is the color of med.o as the tokens have it. */
export const BRANDS = [
  { id: 'green', name: 'Green' },
  { id: 'blue', name: 'Blue', hue: 258, chroma: 0.2 },
  { id: 'violet', name: 'Violet', hue: 296, chroma: 0.21 },
  { id: 'berry', name: 'Berry', hue: 352, chroma: 0.18 },
  { id: 'rust', name: 'Rust', hue: 44, chroma: 0.13 },
  { id: 'graphite', name: 'Graphite', hue: 262, chroma: 0.03 },
];

/** The base colors. Slate is the gray of med.o; Tinted takes the hue of the brand color. */
export const GRAYS = [
  { id: 'slate', name: 'Slate' },
  { id: 'gray', name: 'Gray' },
  { id: 'warm', name: 'Warm' },
  { id: 'tinted', name: 'Tinted with the theme' },
];

/** The radius of the steps sm, md, lg and xl, in px as the tokens write it. */
export const RADII = [
  { id: 'none', name: 'None', values: [0, 0, 0, 0] },
  { id: 'small', name: 'Small', values: [2, 4, 6, 8] },
  { id: 'default', name: 'Default', values: [4, 8, 12, 16] },
  { id: 'large', name: 'Large', values: [6, 12, 18, 24] },
];
const RADIUS_STEPS = ['sm', 'md', 'lg', 'xl'];

/** The fonts. The site hosts every one of them for the previews (frame-look.tsx). */
export const FONTS = [
  { id: 'dm-sans', name: 'DM Sans', stack: "'DM Sans', system-ui, sans-serif" },
  { id: 'inter', name: 'Inter', stack: "'Inter', system-ui, sans-serif" },
  { id: 'plex', name: 'IBM Plex Sans', stack: "'IBM Plex Sans', system-ui, sans-serif" },
  { id: 'grotesk', name: 'Space Grotesk', stack: "'Space Grotesk', system-ui, sans-serif" },
  { id: 'serif', name: 'Source Serif 4', stack: "'Source Serif 4', Georgia, serif" },
  { id: 'system', name: 'System font', stack: 'system-ui, sans-serif' },
];

/** What the build worked out: per brand color its steps and, per base color, the steps of the gray beside it. */
export interface Colors {
  /** How many pairs of text and background the design system checks. Each holds for every choice, in Light and Dark. */
  pairs: number;
  brands: Record<string, { ramp: string[]; grays: Record<string, string[]> }>;
}

const pick = <T,>(list: T[], id: string) => list.find((each) => (each as { id: string }).id === id) ?? list[0];

/** A theme with every choice known: what a stored or shared theme becomes before it is used. */
export const known = (theme: Partial<Theme>): Theme => ({
  brand: pick(BRANDS, theme.brand ?? '').id,
  gray: pick(GRAYS, theme.gray ?? '').id,
  radius: RADII.find((each) => each.id === theme.radius)?.id ?? DEFAULT.radius,
  heading: pick(FONTS, theme.heading ?? '').id,
  font: pick(FONTS, theme.font ?? '').id,
  ...(isSaved(theme.own) && { own: theme.own }),
});

/** The steps med.o has, which the colors of an own theme start from. */
const scales = (colors: Colors): Scales => ({ primary: colors.brands[DEFAULT.brand].ramp, neutral: colors.brands[DEFAULT.brand].grays[DEFAULT.gray] });
/** The steps of the brand color and of the base color. */
export function stepsOf(theme: Theme, colors: Colors) {
  const brand = colors.brands[theme.brand];
  return theme.own ? { ramp: brandSteps(theme.own.brand, scales(colors)), gray: graySteps(theme.own, scales(colors)) } : { ramp: brand.ramp, gray: brand.grays[theme.gray] };
}
/** A color as an own theme names it: a value, a step ("primary:6") or another token ("action/primary"). */
function cssOf(ref: string) {
  if (ref.startsWith('#')) return ref;
  const [scale, step] = ref.split(':');
  return step === undefined ? `var(--medo-color-${ref.replaceAll('/', '-')})` : `var(--medo-color-${scale}-${STEPS[Number(step)]})`;
}

interface Group {
  title: string;
  vars: [string, string][];
  /** The values in Dark, for all of them: a token that is left out would take the value med.o has in Dark. */
  dark?: [string, string][];
}

/** What differs from the default look, as groups of custom properties. */
export function groups(theme: Theme, colors: Colors) {
  const out: Group[] = [];
  const { ramp, gray } = stepsOf(theme, colors);
  const { own } = theme;
  if (own || theme.brand !== DEFAULT.brand) out.push({ title: 'Theme', vars: STEPS.map((step, i) => [`--medo-color-primary-${step}`, ramp[i]]) });
  if (own ? own.gray !== DEFAULT.gray : theme.gray !== DEFAULT.gray) out.push({ title: 'Base color', vars: STEPS.map((step, i) => [`--medo-color-neutral-${step}`, gray[i]]) });
  if (own?.tokens) {
    const tokens = Object.entries(own.tokens).map(([token, { light, dark }]) => ({ name: `--medo-color-${token.replaceAll('/', '-')}`, light: cssOf(light), dark: cssOf(dark) }));
    out.push({
      title: 'Where your color needs it',
      vars: tokens.map(({ name, light }) => [name, light]),
      dark: tokens.map(({ name, dark }) => [name, dark]),
    });
  }
  if (theme.radius !== DEFAULT.radius) {
    const { values } = pick(RADII, theme.radius);
    out.push({ title: 'Radius', vars: RADIUS_STEPS.map((step, i) => [`--medo-radius-${step}`, `${values[i]}px`]) });
  }
  const fonts: [string, string][] = [];
  if (theme.font !== DEFAULT.font) fonts.push(['--medo-font-family-sans', pick(FONTS, theme.font).stack]);
  if (theme.heading !== theme.font) fonts.push(['--medo-font-family-heading', pick(FONTS, theme.heading).stack]);
  if (fonts.length) out.push({ title: 'Fonts', vars: fonts });
  return out;
}

/** The custom properties of a theme, for the root element of the preview. */
export function vars(theme: Theme, colors: Colors): Record<string, string> {
  const all = groups(theme, colors);
  const dark = Object.fromEntries(all.flatMap((group) => group.dark ?? []));
  return Object.fromEntries(all.flatMap((group) => group.vars.map(([name, value]) => [name, name in dark && dark[name] !== value ? `light-dark(${value}, ${dark[name]})` : value])));
}

const plain = (content: string): CodeToken => ({ content });
/** A value as Shiki colors it in CSS: a hex color and a number are constants, a unit is a keyword, a font name in quotes a string. */
function valueTokens(value: string): CodeToken[] {
  const other = value.match(/^var\((.+)\)$/);
  if (other) return [{ content: 'var', role: 'function' }, { content: `(${other[1]})`, role: 'constant' }];
  const size = value.match(/^(\d+)(px)$/);
  if (size) return [{ content: size[1], role: 'constant' }, { content: size[2], role: 'keyword' }];
  return value.split(',').flatMap((part, i): CodeToken[] => {
    const name = part.trim();
    const colored: CodeToken = { content: i ? ` ${name}` : name, role: name.startsWith("'") ? 'string' : 'constant' };
    return i ? [{ content: ',', role: 'punctuation' }, colored] : [colored];
  });
}

const inMode = (mode: 'light' | 'dark'): CodeToken[] => [plain('['), { content: 'data-theme', role: 'function' }, { content: '=', role: 'keyword' }, { content: `"${mode}"`, role: 'string' }, plain(']')];

/**
 * The theme as the lines people copy, in pieces with their roles, as highlight() of @med-o/ui gives them: the code is
 * made here, in the browser, and no highlighting code should load for it. app/create/page.tsx compares the pieces
 * with highlight() at build time.
 */
export function cssTokens(theme: Theme, colors: Colors): CodeTokens {
  const all = groups(theme, colors);
  if (all.length === 0) return [[{ content: '/* Nothing to add: this is the default look of med.o. */', role: 'comment' }]];
  const line =
    (indent: string) =>
    ([name, value]: [string, string]): CodeToken[] => [plain(`${indent}${name}`), { content: ':', role: 'keyword' }, plain(' '), ...valueTokens(value), plain(';')];
  const dark = all.flatMap((group) => group.dark ?? []);
  return [
    // As the package does it: an area with data-theme keeps its mode, and paper is always Light.
    ...(dark.length ? [[{ content: ':root', role: 'function' as const }, { content: ',', role: 'punctuation' as const }], [...inMode('light'), plain(' {')]] : [[{ content: ':root', role: 'function' as const }, plain(' {')]]),
    ...all.flatMap((group, i): CodeTokens => [
      ...(i ? [[]] : []),
      [plain('  '), { content: `/* ${group.title} */`, role: 'comment' }],
      ...group.vars.map(line('  ')),
    ]),
    [plain('}')],
    // Dark by the switch of the app, and Dark by the system while the app has not chosen Light.
    ...(dark.length
      ? [
          [],
          [{ content: '@media', role: 'keyword' as const }, plain(' '), { content: 'screen', role: 'constant' as const }, plain(' {')],
          [plain('  '), ...inMode('dark'), plain(' {')],
          ...dark.map(line('    ')),
          [plain('  }')],
          [plain('}')],
          [],
          [{ content: '@media', role: 'keyword' as const }, plain(' '), { content: 'screen', role: 'constant' as const }, plain(' '), { content: 'and', role: 'keyword' as const }, plain(' (prefers-color-scheme'), { content: ':', role: 'keyword' as const }, plain(' dark) {')],
          [plain('  '), { content: ':root:not', role: 'function' as const }, plain('('), ...inMode('light'), plain(') {')],
          ...dark.map(line('    ')),
          [plain('  }')],
          [plain('}')],
        ]
      : []),
  ];
}

/** The text of the pieces. */
export const textOf = (tokens: CodeTokens) => tokens.map((line) => line.map((token) => token.content).join('')).join('\n');

/** The fonts of a theme that an app has to load itself: every one but the font of med.o and the font of the system. */
export const fontsToLoad = (theme: Theme) =>
  [...new Set([theme.heading, theme.font])].filter((id) => id !== DEFAULT.font && id !== 'system').map((id) => pick(FONTS, id).name);

/** Another theme by chance. Body text stays without serifs. */
export function shuffle(theme: Theme): Theme {
  const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
  return {
    brand: any(BRANDS.filter((brand) => brand.id !== theme.brand)).id,
    gray: any(GRAYS).id,
    radius: any(RADII).id,
    heading: any(FONTS).id,
    font: any(FONTS.filter((font) => font.id !== 'serif')).id,
  };
}
