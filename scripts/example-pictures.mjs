/**
 * The pictures of the Carousel, the Avatar and the screens of the patterns, as public/example-pictures/<name>.svg: nine
 * album covers, a portrait, a harbor and two products, drawn for this site, so no example needs the rights to a real one. The colors are primitive tokens of the
 * installed package, written as values, because a file in an <img> cannot read the variables of the page.
 * Runs before `dev` and `build`, like facts.mjs.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = `${ROOT}public/example-pictures/`;
const css = readFileSync(`${ROOT}node_modules/@med-o/design-tokens/dist/css/tokens.css`, 'utf8');

/** The value of a primitive color token: color('brand-500'). */
const color = (name) => {
  const value = css.match(new RegExp(`--medo-color-${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];
  if (!value) throw new Error(`example-pictures.mjs: --medo-color-${name} is not a color in tokens.css`);
  return value;
};
const rect = (name, x = 0, y = 0, width = 600, height = 600) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color(name)}"/>`;
const circle = (name, cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color(name)}"/>`;
const shape = (name, d) => `<path d="${d}" fill="${color(name)}"/>`;
const line = (name, d, width) => `<path d="${d}" fill="none" stroke="${color(name)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const times = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');

const PICTURES = {
  // Hills in three layers under a low sun.
  'slow-tide': rect('brand-100') + circle('amber-300', 420, 210, 92) + shape('brand-300', 'M0 340Q150 250 320 340T600 320V600H0Z') + shape('brand-500', 'M0 430Q180 340 340 430T600 410V600H0Z') + shape('brand-800', 'M0 520Q160 450 330 515T600 500V600H0Z'),
  // Rings that widen from one corner.
  'paper-moons': rect('slate-900') + times(6, (i) => circle(['sky-900', 'sky-700', 'sky-500', 'sky-300', 'sky-100', 'slate-900'][i], 130 + i * 28, 470 - i * 28, 450 - i * 78)),
  // Leaning bars, like a street at night.
  'north-avenue': rect('pink-950') + times(7, (i) => shape(['pink-900', 'pink-700', 'pink-500', 'amber-300', 'pink-400', 'pink-600', 'pink-800'][i], `M${i * 90 - 20} 600L${i * 90 + 90} ${120 + Math.abs(3 - i) * 70}H${i * 90 + 150}L${i * 90 + 40} 600Z`)),
  // Quarter circles in a grid of three.
  'small-rooms': rect('amber-50') + times(9, (i) => { const x = (i % 3) * 200; const y = Math.floor(i / 3) * 200; const name = ['red-500', 'amber-400', 'slate-800', 'amber-400', 'slate-800', 'red-500', 'slate-800', 'red-500', 'amber-400'][i]; return i % 2 ? shape(name, `M${x} ${y}H${x + 200}A200 200 0 0 1 ${x} ${y + 200}Z`) : shape(name, `M${x + 200} ${y + 200}H${x}A200 200 0 0 1 ${x + 200} ${y}Z`); }),
  // One long wave, repeated.
  'glass-river': rect('sky-700') + times(9, (i) => line(['sky-200', 'sky-300', 'sky-400'][i % 3], `M-20 ${70 + i * 58}Q130 ${10 + i * 58} 300 ${70 + i * 58}T620 ${70 + i * 58}`, 16)),
  // A circle cut in half and moved.
  'half-awake': rect('red-100') + shape('red-600', 'M300 120A180 180 0 0 0 300 480Z') + shape('slate-900', 'M300 180A180 180 0 0 1 300 540Z'),
  // Dots that grow from the top to the bottom.
  'first-snow': rect('slate-200') + times(36, (i) => circle('slate-700', 75 + (i % 6) * 90, 75 + Math.floor(i / 6) * 90, 6 + Math.floor(i / 6) * 7)),
  // Stairs.
  'upstairs': rect('green-900') + times(5, (i) => rect(['green-700', 'green-600', 'green-500', 'green-300', 'green-100'][i], i * 120, 480 - i * 95, 600 - i * 120, 120 + i * 95)),
  // Three leaves.
  'garden-tapes': rect('amber-400') + shape('brand-800', 'M300 540C120 430 110 230 300 60C490 230 480 430 300 540Z') + shape('brand-500', 'M300 540C60 520 20 360 60 250C210 270 300 380 300 540Z') + shape('brand-300', 'M300 540C540 520 580 360 540 250C390 270 300 380 300 540Z'),
  // A person from the shoulders up, for a round frame.
  portrait: rect('brand-200') + '<g transform="translate(-72 -50) scale(1.24)">' + shape('slate-900', 'M172 300C150 130 230 82 304 82C390 82 452 140 430 300C426 372 440 412 452 442H150C162 412 178 372 172 300Z') + shape('amber-200', 'M250 380H350V470C350 500 250 500 250 470Z') + shape('brand-600', 'M70 600C80 500 160 462 250 446C268 484 332 484 350 446C440 462 520 500 530 600Z') + shape('amber-100', 'M204 268C204 190 244 160 300 160C356 160 396 190 396 268C396 356 352 412 300 412C248 412 204 356 204 268Z') + shape('slate-900', 'M196 278C196 170 240 130 306 130C372 130 406 176 404 278C392 238 372 214 344 196C306 226 246 226 214 226C204 240 198 258 196 278Z') + circle('slate-900', 262, 284, 9) + circle('slate-900', 338, 284, 9) + line('slate-900', 'M268 346Q300 372 332 346', 9) + '</g>',
  // A sail boat in front of a low sun: the brand picture of the screens. Everything that counts is in the middle, so a narrow panel can cut the sides.
  harbor: rect('brand-300') + circle('brand-200', 300, 262, 210) + circle('amber-100', 300, 262, 128) + shape('brand-400', 'M0 372Q120 300 230 352T430 330T600 350V600H0Z') + shape('slate-50', 'M308 128V398H176C246 330 292 236 308 128Z') + shape('amber-400', 'M324 196C392 240 430 314 442 398H324Z') + shape('brand-950', 'M170 414H462C446 448 414 464 374 464H250C212 464 184 448 170 414Z') + shape('brand-600', 'M0 452Q75 424 150 452T300 452T450 452T600 452V600H0Z') + shape('brand-800', 'M0 508Q75 480 150 508T300 508T450 508T600 508V600H0Z') + shape('brand-950', 'M0 560Q75 534 150 560T300 560T450 560T600 560V600H0Z'),
  // Two products for a cart.
  'desk-lamp': rect('amber-50') + line('slate-800', 'M250 470L190 300L330 190', 22) + circle('slate-800', 190, 300, 20) + shape('amber-400', 'M296 150L420 96L470 236L322 226Z') + circle('amber-200', 408, 246, 34) + shape('slate-800', 'M160 470H340Q356 470 356 500H144Q144 470 160 470Z'),
  notebook: rect('sky-100') + '<g transform="rotate(-8 300 300)">' + shape('sky-700', 'M180 110H420Q444 110 444 134V466Q444 490 420 490H180Q156 490 156 466V134Q156 110 180 110Z') + rect('sky-900', 156, 134, 44, 332) + rect('slate-50', 244, 184, 150, 78) + rect('amber-400', 372, 110, 24, 412) + '</g>',
};

mkdirSync(OUT, { recursive: true });
for (const [name, content] of Object.entries(PICTURES)) {
  writeFileSync(`${OUT}${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">${content}</svg>\n`);
}
console.log(`public/example-pictures: ${Object.keys(PICTURES).length} pictures`);
