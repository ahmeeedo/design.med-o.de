/**
 * The wall of live examples on Home and in the frame of Create (components/examples/wall.tsx): cards in lanes of the
 * same width, each as high as its content and one gap below the card above it. Home shows the top of the wall and
 * lets it fade; Create shows all of it.
 */
import { expect, test, type Page } from '@playwright/test';

type Card = { title: string; x: number; y: number; w: number; h: number; inert: boolean; hidden: boolean };

/** The cards of the wall that take room, with their boxes on the page. */
const cards = (page: Page) =>
  page.locator('[data-wall] > *').evaluateAll((cells) =>
    cells
      .filter((cell) => cell.checkVisibility({ visibilityProperty: true }))
      .map((cell) => {
        const box = cell.getBoundingClientRect();
        return {
          title: cell.querySelector('h2, h3')?.textContent ?? '',
          x: Math.round(box.left),
          y: Math.round(box.top + scrollY),
          w: Math.round(box.width),
          h: Math.round(box.height),
          inert: (cell as HTMLElement).inert,
          hidden: cell.getAttribute('aria-hidden') === 'true',
        };
      }),
  );

/** Opens a page and waits until the wall has laid out its cards in that many lanes. */
async function open(page: Page, url: string, lanes: number) {
  await page.goto(url);
  await expect(page.locator('[data-wall]')).toHaveAttribute('data-lanes', String(lanes));
  await page.evaluate(() => document.fonts.ready);
}

const gapOf = (page: Page) => page.locator('[data-wall]').evaluate((wall) => parseFloat(getComputedStyle(wall).columnGap));

/** Every card stands one gap below the card above it in its lane; the rows of the grid are 2 px, so 2 px may be added. */
function expectPacked(all: Card[], gap: number) {
  const lanes = [...new Set(all.map((card) => card.x))];
  for (const lane of lanes) {
    const inLane = all.filter((card) => card.x <= lane && lane < card.x + card.w).sort((a, b) => a.y - b.y);
    for (let i = 1; i < inLane.length; i++) {
      const space = inLane[i].y - (inLane[i - 1].y + inLane[i - 1].h);
      expect(space, `${inLane[i - 1].title} above ${inLane[i].title}`).toBeGreaterThanOrEqual(gap - 1);
      expect(space, `${inLane[i - 1].title} above ${inLane[i].title}`).toBeLessThanOrEqual(gap + 3);
    }
  }
  return lanes.length;
}

test.describe('home, desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('the examples stand as a wall: four lanes, every card as high as its content, the table over two lanes', async ({ page }) => {
    await open(page, '/', 4);
    const all = await cards(page);
    const gap = await gapOf(page);
    expect(expectPacked(all, gap)).toBe(4);
    // No rows: the cards below the first ones start where the card above them ends, each at its own height.
    const top = Math.min(...all.map((card) => card.y));
    expect(new Set(all.filter((card) => card.y > top).map((card) => card.y)).size).toBeGreaterThan(2);
    // The table needs the room of two lanes. It stands at the top, at the right edge.
    const lane = Math.min(...all.map((card) => card.w));
    const orders = all.find((card) => card.title === 'Recent orders')!;
    expect(Math.abs(orders.w - (2 * lane + gap))).toBeLessThanOrEqual(2);
    expect(orders.y).toBe(top);
    expect(orders.x + orders.w).toBe(Math.max(...all.map((card) => card.x + card.w)));
    // The first card is the one with the chart.
    expect(all.find((card) => card.y === top && card.x === Math.min(...all.map((each) => each.x)))!.title).toBe('Revenue');
  });

  test('a card in full view works, a card that fades is a picture: no press, no focus, not read out', async ({ page }) => {
    await open(page, '/', 4);
    const all = await cards(page);
    const cut = await page.locator('[data-wall-cut]').evaluate((box) => Math.round(box.getBoundingClientRect().bottom + scrollY));
    const whole = all.filter((card) => card.y + card.h <= cut + 1);
    const fading = all.filter((card) => card.y + card.h > cut + 1);
    expect(whole.length).toBeGreaterThanOrEqual(6);
    expect(fading.length).toBeGreaterThanOrEqual(2);
    for (const card of whole) expect(card.inert || card.hidden, card.title).toBe(false);
    for (const card of fading) expect(card.inert && card.hidden, card.title).toBe(true);
    // Cards below the cut take no room in the tab order either.
    expect(await page.locator('[data-wall] > :not([inert]) ~ [inert]').count()).toBeGreaterThan(0);
    expect(await page.locator('[data-wall] > *').evaluateAll((cells, line) => cells.filter((cell) => cell.getBoundingClientRect().top + scrollY >= line && !(cell as HTMLElement).inert).length, cut)).toBe(0);
    // The way on stands free below the wall: nothing of a card lies under it.
    const link = page.getByRole('link', { name: 'Create your theme' });
    await link.scrollIntoViewIfNeeded();
    const box = (await link.boundingBox())!;
    expect(box.y + (await page.evaluate(() => scrollY))).toBeGreaterThanOrEqual(cut);
    // A control of a card in full view answers.
    const month = page.getByRole('radio', { name: 'Month' });
    await month.click();
    await expect(month).toBeChecked();
  });
});

for (const [width, lanes] of [
  [1024, 3],
  [768, 2],
] as const) {
  test(`home at ${width} px: ${lanes} lanes, packed, and at least one card fades`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, '/', lanes);
    const all = await cards(page);
    expect(expectPacked(all, await gapOf(page))).toBe(lanes);
    expect(all.some((card) => card.inert)).toBe(true);
    expect(all.filter((card) => !card.inert).length).toBeGreaterThanOrEqual(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

for (const width of [390, 320]) {
  test(`home on a phone of ${width} px: one lane, the chart first, no sideways scrolling`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await open(page, '/', 1);
    const all = await cards(page);
    expect(new Set(all.map((card) => card.x)).size).toBe(1);
    expect(all[0].title).toBe('Revenue');
    expect(all[0].inert).toBe(false);
    expect(all.at(-1)!.inert).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

for (const url of ['/', '/create/preview']) {
  test(`${url}: the wall measures its cards without a layout loop, also while the window changes`, async ({ page }) => {
    // A ResizeObserver that changes what it observes reports "loop completed with undelivered notifications" to the
    // window: an error in the monitoring of a product, and one frame late on the screen.
    await page.addInitScript(() => {
      const errors: string[] = [];
      addEventListener('error', (event) => errors.push(event.message));
      Object.assign(window, { wallErrors: errors });
    });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(url);
    await expect(page.locator('[data-wall]')).toHaveAttribute('data-lanes', /\d/);
    for (const width of [1100, 800, 390, 900, 1700]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(300);
    }
    expect(await page.evaluate(() => (window as unknown as { wallErrors: string[] }).wallErrors)).toEqual([]);
    // After all those widths the wall is packed for the one it has now.
    expectPacked(await cards(page), await gapOf(page));
  });
}

test.describe('create', () => {
  test('the patterns are the same wall, whole: three lanes in the frame of a desktop, every card works', async ({ page }) => {
    await page.setViewportSize({ width: 1150, height: 900 });
    await open(page, '/create/preview', 3);
    const all = await cards(page);
    expect(all).toHaveLength(12);
    const gap = await gapOf(page);
    expect(expectPacked(all, gap)).toBe(3);
    expect(all.some((card) => card.inert || card.hidden)).toBe(false);
    const orders = all.find((card) => card.title === 'Recent orders')!;
    const lane = Math.min(...all.map((card) => card.w));
    expect(Math.abs(orders.w - (2 * lane + gap))).toBeLessThanOrEqual(2);
    expect(orders.y).toBe(Math.min(...all.map((card) => card.y)));
  });

  test('a wider frame gives four lanes, a narrower one two', async ({ page }) => {
    await page.setViewportSize({ width: 1500, height: 900 });
    await open(page, '/create/preview', 4);
    expect(expectPacked(await cards(page), await gapOf(page))).toBe(4);
    await page.setViewportSize({ width: 800, height: 900 });
    await expect(page.locator('[data-wall]')).toHaveAttribute('data-lanes', '2');
    expect(expectPacked(await cards(page), await gapOf(page))).toBe(2);
  });

  test('the wall follows a card that grows: larger text keeps one gap between the cards', async ({ page }) => {
    await page.setViewportSize({ width: 1150, height: 900 });
    await open(page, '/create/preview', 3);
    await page.addStyleTag({ content: '[data-wall] .medo-card__subtitle { padding-block-end: 3rem; }' });
    await expect
      .poll(async () => {
        try {
          expectPacked(await cards(page), await gapOf(page));
          return 'packed';
        } catch {
          return 'not yet';
        }
      })
      .toBe('packed');
  });

  for (const width of [390, 320]) {
    test(`on a phone of ${width} px the patterns are one lane without sideways scrolling`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await open(page, '/create/preview', 1);
      const all = await cards(page);
      expect(all).toHaveLength(12);
      expect(new Set(all.map((card) => card.x)).size).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });
  }
});
