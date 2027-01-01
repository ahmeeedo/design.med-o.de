/**
 * The advice of /colors (components/colors/check.ts and advice.ts), as plain functions: what fails, and which ways
 * make a color work. Every way that is offered is measured by the same check, so none is a guess.
 */
import { expect, test } from '@playwright/test';
import { advise, fixes, hints, seenWith } from '../components/colors/advice';
import { brandSteps, check, painter, ratioOf, type Choice } from '../components/colors/check';
import { getRules } from '../components/create/theme-colors';

const ways = async (choice: Choice) => {
  const rules = await getRules();
  return advise(choice, rules);
};

test('the look of med.o passes every criterion: text at 4.5, controls at 3', async () => {
  const rules = await getRules();
  const result = check({ brand: rules.primary[6], gray: 'slate' }, rules);
  expect(result.failed).toEqual([]);
  expect(result.pairs.some((pair) => pair.min === 3)).toBe(true);
});

test('a light yellow: dark text on the color comes first, keeps it, and passes everything with darker controls', async () => {
  const rules = await getRules();
  const { theme } = advise({ brand: '#F5C542', gray: 'slate' }, rules);
  expect(theme[0].id).toBe('dark-text');
  expect(theme[0].keeps).toBe(true);
  expect(theme[0].result.failed).toEqual([]);
  // The button stays yellow, only the controls are darker.
  const paint = painter(theme[0].choice, rules);
  expect(paint('action/primary', 'light').toUpperCase()).toBe('#F5C542');
  expect(paint('action/control', 'light').toUpperCase()).not.toBe('#F5C542');
});

test('a token that follows another one takes its color, until it gets its own', async () => {
  const rules = await getRules();
  const choice = { brand: '#395ED8', gray: 'slate', tokens: { 'action/primary': { light: '#111111', dark: '#eeeeee' } } };
  expect(painter(choice, rules)('action/control', 'light')).toBe('#111111');
  expect(painter(choice, rules)('action/control', 'dark')).toBe('#eeeeee');
});

test('a light yellow with dark text: the buttons still change under the pointer', async () => {
  const rules = await getRules();
  const dark = advise({ brand: '#F5C542', gray: 'slate' }, rules).theme.find((way) => way.id === 'dark-text')!;
  expect(hints(dark.choice, rules).map((hint) => hint.id)).not.toContain('same-hover');
});

test('a light yellow: everything that is recommended passes, and giving up the color comes last', async () => {
  const { theme } = await ways({ brand: '#F5C542', gray: 'slate' });
  expect(theme.map((way) => way.id)).toEqual(['dark-text', 'neutral-buttons', 'darker-buttons', 'closest']);
  expect(theme.every((way) => way.result.failed.length === 0)).toBe(true);
  expect(theme.at(-1)!.keeps).toBe(false);
});

test('a blue that fails in one place gets the smallest change: white for the smaller text', async () => {
  const { theme } = await ways({ brand: '#3D63DD', gray: 'slate' });
  expect(theme[0].id).toBe('white-text');
  expect(theme[0].keeps).toBe(true);
  expect(theme[0].result.failed).toEqual([]);
});

test('charts count: a light color gets darker lines and bars, and when only they fail, only they change', async () => {
  const rules = await getRules();
  const yellow = advise({ brand: '#FFE600', gray: 'slate' }, rules).theme.find((way) => way.id === 'dark-text')!;
  const paint = painter(yellow.choice, rules);
  for (const token of ['data/1', 'data/muted', 'data/strong']) expect(ratioOf(paint(token, 'light'), '#ffffff'), token).toBeGreaterThanOrEqual(3);
  // The strongest bar stands out from the quiet ones, in both modes.
  for (const mode of ['light', 'dark'] as const) expect(paint('data/strong', mode)).not.toBe(paint('data/muted', mode));
  expect(check({ brand: '#FFE600', gray: 'slate' }, rules).failed.some((pair) => pair.group === 'Charts')).toBe(true);
});

test('a contrast just below the minimum does not count as the minimum', () => {
  // 4.4994 : 1, which two decimals would round up to 4.50.
  expect(ratioOf('#0876DF', '#FFFFFF')).toBeLessThan(4.5);
});

test('a color that passes needs no advice', async () => {
  expect((await ways({ brand: '#395ED8', gray: 'slate' })).theme).toEqual([]);
});

test('a light gray of your own keeps its color at the step where it fits', async () => {
  const { base } = await ways({ brand: '#005F54', gray: '#A08F7A' });
  expect(base[0].id).toBe('place');
  expect(base[0].keeps).toBe(true);
  expect(base[0].result.failed).toEqual([]);
});

test('every color gets at least one recommendation, and every recommendation passes', async () => {
  const rules = await getRules();
  for (const brand of ['#FFFFFF', '#FFFF00', '#00FF00', '#FF0000', '#0000FF', '#E07A5F', '#808080', '#FFB3C7', '#00C2FF', '#000000']) {
    const choice = { brand, gray: 'slate' };
    const { theme } = advise(choice, rules);
    if (check(choice, rules).failed.length === 0) expect(theme, brand).toEqual([]);
    else expect(theme.length, brand).toBeGreaterThan(0);
    for (const way of theme) expect(check(way.choice, rules).failed, `${brand} ${way.id}`).toEqual([]);
  }
});

test('hints: a red looks like an error, a black button does not change under the pointer, a blue needs none of both', async () => {
  const rules = await getRules();
  const ids = (brand: string) => hints({ brand, gray: 'slate' }, rules).map((hint) => hint.id);
  expect(ids('#D32F2F')).toContain('like-danger');
  expect(ids('#000000')).toContain('same-hover');
  expect(ids('#395ED8')).toEqual([]);
});

test('two colors that fail: a new foreground, a new background, or black or white text, and each one passes', () => {
  const ways = fixes('#FFFFFF', '#F5C542');
  expect(ways.map((way) => way.id)).toEqual(['ink', 'front', 'back']);
  expect(ways[0].front).toBe('#000000');
  for (const way of ways) expect(ratioOf(way.front, way.back), way.id).toBeGreaterThanOrEqual(4.5);
  // One of the two colors always stays.
  expect(ways.every((way) => way.front === '#FFFFFF' || way.back === '#F5C542')).toBe(true);
  expect(fixes('#000000', '#FFFFFF')).toEqual([]);
});

test('color blindness: gray stays gray, and red and green come close without green', () => {
  expect(seenWith('#808080', 'deutan')).toBe('#808080');
  const [red, green] = [seenWith('#D32F2F', 'deutan'), seenWith('#5B7F1E', 'deutan')];
  expect(Math.abs(parseInt(red.slice(1, 3), 16) - parseInt(green.slice(1, 3), 16))).toBeLessThan(40);
});

test('hints: a green that turns into the red of errors for people who are color blind is named', async () => {
  const rules = await getRules();
  const ids = (brand: string) => hints({ brand, gray: 'slate' }, rules).map((hint) => hint.id);
  expect(ids('#7A7A00')).toContain('mixed-up');
  expect(ids('#395ED8')).not.toContain('mixed-up');
});

test('the steps of any color run from light to dark, and a chosen area stands out from a card', async () => {
  const rules = await getRules();
  for (const brand of ['#F5C542', '#FFB3C7', '#00C2FF', '#E07A5F', '#16A34A', '#395ED8', '#3D63DD']) {
    const light = brandSteps(brand, rules).map((color) => ratioOf(color, '#000000'));
    for (const [i, value] of light.entries()) if (i) expect(value, `${brand}, step ${i}`).toBeLessThan(light[i - 1]);
    // Step 100 is the surface of what is chosen. On white it must not vanish.
    expect(ratioOf(brandSteps(brand, rules)[1], '#FFFFFF'), brand).toBeGreaterThan(1.03);
  }
  // A color that is almost white has no room for lighter steps: the surfaces matter more than the order.
  expect(ratioOf(brandSteps('#FFFF00', rules)[1], '#FFFFFF')).toBeGreaterThan(1.03);
});
