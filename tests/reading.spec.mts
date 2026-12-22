/**
 * Reading: the measures that make a docs page easy to read – the width of the text column, the distance between
 * sections, one title style on every page type. Measured in the built pages, so a changed token or a lost class
 * fails here.
 */
import { expect, test, type Page } from '@playwright/test';

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };
const TEXT_PAGE = '/docs/overview/getting-started';
/** container/prose: the longest line that still reads well. */
const PROSE = 680;

const fontSize = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontSize);

/** Distances between the sections of the page, bottom edge to top edge. */
const sectionGaps = (page: Page) =>
  page.locator('section.medo-prose').evaluateAll((sections) =>
    sections.slice(1).map((section) => Math.round(section.getBoundingClientRect().top - section.previousElementSibling!.getBoundingClientRect().bottom)),
  );

for (const width of [1280, 1440, 1920]) {
  test(`text ends at the prose width, blocks keep the column, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(TEXT_PAGE);
    const text = await page.locator('section.medo-prose > :is(p, ul, ol, h2, h3, h4)').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width));
    expect(text.length).toBeGreaterThan(5);
    expect(Math.max(...text)).toBeLessThanOrEqual(PROSE);
    // A code block is a block: as wide as the column, wider than the text once the column is.
    const [block, column] = await page
      .locator('section.medo-prose pre')
      .first()
      .evaluate((el) => [el.closest('section > *')!.getBoundingClientRect().width, el.closest('section')!.getBoundingClientRect().width]);
    expect(block).toBe(column);
    if (width > 1280) expect(block).toBeGreaterThan(PROSE);
  });
}

test('one page title style on every page type', async ({ page }) => {
  for (const url of ['/docs/components/button', '/docs/overview/getting-started', '/showcase', '/updates', '/imprint', '/nope']) {
    await page.setViewportSize(DESKTOP);
    await page.goto(url);
    expect(await fontSize(page, 'h1'), `${url} at desktop width`).toBe('48px');
    await page.setViewportSize(PHONE);
    expect(await fontSize(page, 'h1'), `${url} at phone width`).toBe('36px');
  }
});

test('sections stand 64 px apart, 48 px on a phone', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto(TEXT_PAGE);
  const desktop = await sectionGaps(page);
  expect(desktop.length).toBeGreaterThan(2);
  expect(new Set(desktop)).toEqual(new Set([64]));
  await page.setViewportSize(PHONE);
  expect(new Set(await sectionGaps(page))).toEqual(new Set([48]));
});

test('do and don’t: equal frames side by side, each side in one piece on a phone', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/docs/components/button');
  const block = page.locator('[data-block="do-dont"]');
  await expect(block).toHaveCount(1);
  const box = (selector: string) => block.locator(selector).evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect));
  const frames = await box('[data-part="example"]');
  expect(frames).toHaveLength(2);
  expect(frames[0].height).toBe(frames[1].height);
  expect(frames[0].top).toBe(frames[1].top);
  // Each list is named by its label; the don't list marks every item with a cross.
  const dont = block.getByRole('list', { name: 'Don’t' });
  await expect(dont).toBeVisible();
  await expect(block.getByRole('list', { name: 'Do', exact: true })).toBeVisible();
  expect(await dont.locator('li').count()).toBeGreaterThan(0);
  expect(await dont.locator('li:not(:has(svg))').count()).toBe(0);
  // Phone: frame, list, frame, list – one side after the other.
  await page.setViewportSize(PHONE);
  const tops = [...(await box('[data-part="example"]')), ...(await box('ul'))].map((rect) => rect.top);
  const [doFrame, dontFrame, doList, dontList] = tops;
  expect(doFrame).toBeLessThan(doList);
  expect(doList).toBeLessThan(dontFrame);
  expect(dontFrame).toBeLessThan(dontList);
  // A page without a pair shows the two lists alone, side by side, with no empty frame row above them.
  await page.setViewportSize(DESKTOP);
  await page.goto('/docs/components/dialog');
  const lists = page.locator('[data-block="do-dont"]');
  await expect(lists.locator('[data-part="example"]')).toHaveCount(0);
  const [first, second] = await lists.locator('ul').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect));
  expect(first.top).toBe(second.top);
  expect(second.left).toBeGreaterThan(first.right);
});

test('variants: rows keep a column for the example, full variants use the width', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  // Rows: the example is 320 px wide (size/width/xl), the text stands beside it.
  await page.goto('/docs/components/button');
  const row = page.locator('[data-block="variants"] [data-part="variant"]').first();
  const [example, text] = await row.evaluate((el) => [...el.children].map((child) => child.getBoundingClientRect().toJSON() as DOMRect));
  expect(example.width).toBe(320);
  expect(text.left).toBeGreaterThan(example.right);
  // Full: a banner needs the width of the column; its title stands above it.
  await page.goto('/docs/components/alert');
  const full = page.locator('[data-block="variants"] [data-part="variant"]').first();
  const [title, frame] = await full.evaluate((el) => [...el.children].map((child) => child.getBoundingClientRect().toJSON() as DOMRect));
  expect(frame.width).toBeGreaterThan(600);
  expect(title.bottom).toBeLessThanOrEqual(frame.top);
  // Phone: the text of a row goes under its example.
  await page.setViewportSize(PHONE);
  await page.goto('/docs/components/button');
  const [phoneExample, phoneText] = await row.evaluate((el) => [...el.children].map((child) => child.getBoundingClientRect().toJSON() as DOMRect));
  expect(phoneText.top).toBeGreaterThanOrEqual(phoneExample.bottom);
});

test('tables of one kind have the same columns on every page', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  const firstColumn = async (url: string, header: string) => {
    await page.goto(url);
    const table = page.locator('table', { has: page.getByRole('columnheader', { name: header, exact: true }) }).first();
    return table.locator('thead th').evaluateAll((cells) => cells.map((cell) => Math.round(cell.getBoundingClientRect().width)));
  };
  // Content tables: Element 20 %, Text style 20 %, Rule 60 %.
  const button = await firstColumn('/docs/components/button', 'Text style');
  const accordion = await firstColumn('/docs/components/accordion', 'Text style');
  expect(button).toEqual(accordion);
  expect(button[2]).toBeGreaterThan(2.5 * button[0]);
  // Keyboard tables: the key column is the same too.
  const keys = await firstColumn('/docs/components/button/accessibility', 'Key');
  expect(keys).toEqual(await firstColumn('/docs/components/accordion/accessibility', 'Key'));
});

test('playground controls stand on a grid and stack on a phone', async ({ page }) => {
  const controls = () =>
    page.locator('[data-block="playground-controls"] > * > *').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect));
  await page.setViewportSize(DESKTOP);
  await page.goto('/docs/components/alert');
  const wide = await controls();
  expect(wide.length).toBeGreaterThan(2);
  // Every control starts on a column of the grid: few distinct left edges, shared by the rows.
  const columns = [...new Set(wide.map((rect) => Math.round(rect.left)))];
  expect(columns.length).toBeLessThanOrEqual(3);
  await page.setViewportSize(PHONE);
  const narrow = await controls();
  expect(new Set(narrow.map((rect) => Math.round(rect.left))).size).toBe(1);
  expect(Math.max(...narrow.map((rect) => rect.right))).toBeLessThanOrEqual(PHONE.width);
  // No control runs into its neighbor: a segmented group that is wider than a column takes two.
  const overflow = () =>
    page.locator('[data-block="playground-controls"] > * > *').evaluateAll((cells) =>
      cells.flatMap((cell) => {
        const inner = Math.max(...[...cell.querySelectorAll('*')].map((el) => el.getBoundingClientRect().right));
        return inner > cell.getBoundingClientRect().right + 1 ? [cell.textContent ?? ''] : [];
      }),
    );
  for (const url of ['/docs/components/alert', '/docs/components/icon-button', '/docs/components/breadcrumbs']) {
    await page.goto(url);
    for (const width of [1440, 1920, 700]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await overflow(), `${url} at ${width} px`).toEqual([]);
    }
  }
});

test('a spec image keeps a readable size on a phone and scrolls', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/docs/patterns/form');
  const image = page.getByRole('img').filter({ has: page.locator('svg') }).first();
  await expect(image).toBeVisible();
  expect(await image.locator('svg').evaluate((svg) => svg.getBoundingClientRect().width)).toBeGreaterThanOrEqual(600);
  expect(await image.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  await expect(image).toHaveAttribute('tabindex', '0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  // On a wide screen nothing scrolls, and the image is no tab stop.
  await page.setViewportSize(DESKTOP);
  await expect(image).not.toHaveAttribute('tabindex');
});

test('previous and next: the neighbor pages in sidebar order', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Previous and next page' });
  await page.goto('/docs/overview/getting-started');
  await expect(nav.getByRole('link')).toHaveText(['Introduction', 'Changelog']);
  await expect(nav.getByRole('link', { name: 'Changelog' })).toHaveAttribute('href', /\/docs\/overview\/changelog\/?$/);
  // The first page of the docs has no previous one.
  await page.goto('/docs/overview/introduction');
  await expect(nav.getByRole('link')).toHaveText(['Getting started']);
  // A tab is a part of its page: it links to the neighbor pages, not to the next tab.
  await page.goto('/docs/components/button/styling');
  await expect(nav.getByRole('link')).toHaveText(['Stack', 'Icon Button']);
});

test('when to use has checks, when not to use has crosses, each list named by its heading', async ({ page }) => {
  for (const url of ['/docs/components/accordion', '/docs/patterns/form']) {
    await page.goto(url);
    const not = page.getByRole('list', { name: 'When not to use' });
    await expect(not, url).toHaveClass(/medo-list--cross/);
    expect(await not.locator('li:not(:has(svg))').count(), url).toBe(0);
    await expect(page.getByRole('list', { name: 'When to use', exact: true }), url).toHaveClass(/medo-list--check/);
  }
});
