/**
 * Spec images follow the theme: their colors are token variables, not hex values. The page inlines each SVG
 * (components/mdx/spec-image.tsx), so `var(--medo-color-…)` resolves in Light, Dark and a custom brand.
 *
 *   node scripts/spec-svg.mjs <file.svg …>   converts an SVG in place: every color becomes the token below, the
 *                                             export's canvas rect goes. Run it on every new or updated export.
 *   node scripts/spec-svg.mjs --check        fails when a spec SVG under public/spec/ still has a raw color
 *                                             (part of npm run check:content).
 *
 * Any source works: a Figma export, a hand-drawn SVG (write the variables directly), another tool. A color the table
 * does not know fails the conversion with the file and the color: add it to COLORS with the token it stands for,
 * once. White has several roles, told apart by the layer names (WHITE_ROLES). Masks and clip paths keep their
 * colors – they are not paint.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/** Light value (as Figma exports it) → token. The spec images' own colors: markers and redlines in text/brand. */
const COLORS = {
  '#005f54': 'action/primary',
  '#004d44': 'text/brand',
  '#0f172b': 'text/primary',
  '#45556c': 'text/secondary',
  '#62748e': 'border/strong',
  '#90a1b9': 'text/disabled',
  '#e2e8f0': 'border/default',
  '#c10007': 'text/danger',
  '#f1f5f9': 'surface/subtle',
  '#f8fafc': 'surface/canvas',
  '#96bbb3': 'action/selected-pressed',
};
/** Black with an opacity is the overlay on media (the pause button on a video): overlay/media, opacity dropped. */
const BLACK = 'overlay/media';
/**
 * White by role, from the names of the layers around it (Figma exports them as ids): text and icons on a button are
 * text/on-action, on a video or image overlay text/on-media; everything else is surface/default.
 */
const WHITE_ROLES = [
  [/^Button(_\d+)?$/, 'text/on-action'],
  [/^(Video player|Pause|Play)(_\d+)?$/, 'text/on-media'],
];
const WHITE_DEFAULT = 'surface/default';
/** Figma's export background: the frame's canvas behind the image, not part of it. */
const CANVAS = '#f5f5f5';

const cssVar = (token) => `var(--medo-color-${token.replaceAll('/', '-')})`;
const RAW = /(fill|stroke|stop-color)="(#[0-9a-fA-F]{3,8}|white|black)"/;

/** The file with its colors as token variables; throws on a color COLORS does not list. */
export function tokenize(svg, file) {
  const stack = [];
  const unknown = new Set();
  let paintFree = 0; // depth inside <mask>, <clipPath>, <defs>
  const out = svg.replace(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g, (tag, close, name, attrs, self) => {
    if (close) {
      const top = stack.pop();
      if (top?.paintFree) paintFree--;
      return tag;
    }
    const id = /\bid="([^"]*)"/.exec(attrs)?.[1] ?? '';
    const isPaintFree = ['mask', 'clipPath', 'defs'].includes(name);
    let next = attrs;
    if (!paintFree && !isPaintFree) {
      const ids = [...stack.map((s) => s.id), id];
      const white = WHITE_ROLES.find(([pattern]) => ids.some((i) => pattern.test(i)))?.[1] ?? WHITE_DEFAULT;
      next = attrs.replace(new RegExp(RAW.source, 'g'), (match, attr, value) => {
        const hex = value.toLowerCase();
        if (hex === CANVAS) return `${attr}="none"`;
        if (hex === 'white' || hex === '#ffffff' || hex === '#fff') return `${attr}="${cssVar(white)}"`;
        if (hex === 'black' || hex === '#000000' || hex === '#000') return `${attr}="${cssVar(BLACK)}"`;
        if (COLORS[hex]) return `${attr}="${cssVar(COLORS[hex])}"`;
        unknown.add(value);
        return match;
      });
      // The token carries the overlay's opacity already.
      if (next.includes(cssVar(BLACK))) next = next.replace(/\s(fill|stroke)-opacity="[^"]*"/g, '');
    }
    if (!self) {
      stack.push({ id, paintFree: isPaintFree });
      if (isPaintFree) paintFree++;
    }
    return `<${name}${next}${self}>`;
  });
  if (unknown.size) throw new Error(`${file}: no token for ${[...unknown].join(', ')} – add it to COLORS in scripts/spec-svg.mjs`);
  return out;
}

/** Raw colors outside masks and clip paths, as "file: color" lines. */
function rawColors(svg, file) {
  try {
    const converted = tokenize(svg, file);
    return converted === svg ? [] : [`${file}: raw colors – run node scripts/spec-svg.mjs ${file}`];
  } catch (error) {
    return [error.message];
  }
}

const SPEC = 'public/spec';
const args = process.argv.slice(2);

if (args[0] === '--check') {
  const files = readdirSync(SPEC, { recursive: true }).filter((f) => String(f).endsWith('.svg')).map((f) => path.join(SPEC, String(f)));
  const problems = files.flatMap((file) => rawColors(readFileSync(file, 'utf8'), file));
  if (problems.length) {
    console.error(`${problems.join('\n')}\n\n× ${problems.length} spec image${problems.length > 1 ? 's' : ''} with raw colors`);
    process.exit(1);
  }
  console.log(`Spec images: ${files.length} SVGs, every color a token.`);
} else if (args.length) {
  for (const file of args) {
    writeFileSync(file, tokenize(readFileSync(file, 'utf8'), file));
    console.log(`${file}: colors are tokens`);
  }
} else {
  console.error('Usage: node scripts/spec-svg.mjs <file.svg …> | --check');
  process.exit(1);
}
