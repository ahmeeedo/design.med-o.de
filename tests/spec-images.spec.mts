/**
 * Spec images (components/spec): Anatomy and Measure draw on the live component, placed by the positions of its
 * parts. Checked on the Accordion page: every marker and line stands where its part is, at every width, in Light and
 * Dark; a measured value is the value of its token; a narrow column scrolls the image and leaves its size alone.
 * A part that is no longer rendered, or a token whose value is not the measured one, sets data-spec-problem – no
 * page that shows a spec image has one.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const PAGE = '/docs/components/accordion';
const ANATOMY = '[data-spec="anatomy"]';
const MEASURE = '[data-spec="measure"]';

/** Opens the page and waits until every spec image has measured and drawn. */
async function open(page: Page, url = PAGE) {
  await page.goto(url);
  const frames = page.locator('[data-spec]');
  await expect(frames.first()).toBeVisible();
  for (const frame of await frames.all()) await expect(frame.locator('[data-spec-drawing]')).toBeAttached();
}

/** Where the leader of a marker ends and the box of the part it names, both in page coordinates. */
const leaderAndPart = (page: Page, number: number, part: string) =>
  page.locator(ANATOMY).evaluate(
    (frame, [number, part]) => {
      const canvas = frame.firstElementChild!.getBoundingClientRect();
      const line = frame.querySelector(`[data-spec-leader="${number}"] line`)!;
      const box = frame.querySelector(`[data-spec-specimen] ${part}`)!.getBoundingClientRect();
      return {
        end: { x: canvas.left + Number(line.getAttribute('x2')), y: canvas.top + Number(line.getAttribute('y2')) },
        box: { left: box.left, top: box.top, right: box.right, bottom: box.bottom },
      };
    },
    [number, part] as const,
  );

/** Every built page that shows a spec image, as its URL. */
const PAGES = readdirSync('out', { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.html') && readFileSync(`out/${file}`, 'utf8').includes('data-spec='))
  .map((file) => `/${file.replaceAll('\\', '/').replace(/(?:\/index)?\.html$/, '')}`);

test('the model page has spec images', () => {
  expect(PAGES).toContain(PAGE);
});

// A test per page: together they take longer than one test may.
for (const url of PAGES) {
  test(`no spec image reports a problem: ${url}`, async ({ page }) => {
    // 1280 px is the narrowest desktop column (680 px): no image scrolls there, so none is a tab stop.
    for (const width of [1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, url);
      // Drawn means measured: only then a problem would show. An example can load after the page.
      await expect(page.locator('[data-spec-drawing]')).toHaveCount(await page.locator('[data-spec]').count());
      await expect(page.locator('[data-spec-problem]')).toHaveCount(0);
      await expect(page.locator('[data-spec][tabindex]'), `at ${width} px`).toHaveCount(0);
    }
  });
}

test('anatomy: a marker per part, each leader ends on its part', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await expect(page.locator('[data-spec-problem]')).toHaveCount(0);
  await expect(page.locator(`${ANATOMY} [data-spec-marker]`)).toHaveCount(8);
  // The list below names the same parts in the same order.
  const items = page.locator('[data-block="anatomy"] ol > li');
  await expect(items).toHaveCount(8);
  await expect(items.nth(1)).toContainText('Header');

  for (const width of [1440, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    // Marker 2 is the header, on the left: its leader ends on the left edge of the header, inside its height.
    await expect
      .poll(async () => {
        const { end, box } = await leaderAndPart(page, 2, '.medo-accordion__trigger');
        return Math.abs(end.x - box.left) < 2 && end.y >= box.top && end.y <= box.bottom;
      }, { message: `leader 2 ends on the header at ${width} px` })
      .toBe(true);
    // Marker 4 is the title, from above: its leader ends on the top edge of the title.
    const { end, box } = await leaderAndPart(page, 4, '.medo-accordion__title');
    expect(Math.abs(end.y - box.top)).toBeLessThan(2);
    expect(end.x).toBeGreaterThanOrEqual(box.left);
    expect(end.x).toBeLessThanOrEqual(box.right);
  }
});

test('anatomy: the example is a picture – inert, named, and its drawing hidden from screen readers', async ({ page }) => {
  await open(page);
  const frame = page.locator(ANATOMY);
  await expect(frame).toHaveRole('group');
  await expect(frame).toHaveAccessibleName(/accordion/i);
  expect(await frame.locator('[data-spec-specimen]').evaluate((el) => (el as HTMLElement).inert)).toBe(true);
  await expect(frame.locator('[data-spec-drawing]')).toHaveAttribute('aria-hidden', 'true');
});

test('measure: the value is what the browser measures, with the token that sets it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const md = page.locator(MEASURE).first();
  await expect(md.locator('[data-spec-value="1"]')).toHaveText('48 px (space-12)');
  expect(await md.locator('[data-spec-specimen] .medo-accordion__trigger').first().evaluate((el) => el.getBoundingClientRect().height)).toBe(48);
  await expect(md.locator('[data-spec-value="2"]')).toHaveText('20 px (size-icon-md)');
  // The line of the header height is as long as the header is high.
  const [line, header] = await md.evaluate((frame) => {
    const line = frame.querySelectorAll('[data-spec-line="1"] line')[2];
    const header = frame.querySelector('[data-spec-specimen] .medo-accordion__trigger')!.getBoundingClientRect();
    return [Number(line.getAttribute('y2')) - Number(line.getAttribute('y1')), header.height];
  });
  expect(Math.abs(line - header)).toBeLessThan(1);
});

test('a token with another value than the measured one is reported', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const md = page.locator(MEASURE).first();
  await expect(md).not.toHaveAttribute('data-spec-problem');
  // The header gets higher, as after a change in the design system: the image still says space-12.
  await md.locator('[data-spec-specimen] .medo-accordion__trigger').first().evaluate((el: HTMLElement) => (el.style.minBlockSize = '60px'));
  await expect(md).toHaveAttribute('data-spec-problem', /"space-12" is 48 px, measured 60 px/);
  await expect(md.locator('[data-spec-value="1"]')).toHaveText('60 px (space-12)');
});

test('a narrow column scrolls the image; the example keeps its size', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const specimen = page.locator(`${ANATOMY} [data-spec-specimen]`);
  const wide = await specimen.evaluate((el) => el.getBoundingClientRect().width);
  await page.setViewportSize({ width: 320, height: 800 });
  const frame = page.locator(ANATOMY);
  await expect.poll(() => frame.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  expect(await specimen.evaluate((el) => el.getBoundingClientRect().width)).toBe(wide);
  // A scrolling frame takes the keyboard focus, so it can be scrolled without a mouse.
  await expect(frame).toHaveAttribute('tabindex', '0');
  // The markers scroll with the example: after scrolling to the end the leader still ends on its part.
  await frame.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
  const { end, box } = await leaderAndPart(page, 4, '.medo-accordion__title');
  expect(Math.abs(end.y - box.top)).toBeLessThan(2);
  expect(end.x).toBeGreaterThanOrEqual(box.left);
  expect(end.x).toBeLessThanOrEqual(box.right);
  // The page itself does not scroll sideways.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the drawing takes its colors from the tokens in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await open(page);
    const [marker, token] = await page.locator(`${ANATOMY} [data-spec-marker="1"]`).evaluate((el) => {
      const probe = document.createElement('span');
      probe.style.backgroundColor = 'var(--medo-color-action-primary)';
      el.parentElement!.append(probe);
      const token = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return [getComputedStyle(el).backgroundColor, token];
    });
    expect(marker).toBe(token);
  });
}

test('a part that does not exist is reported, not drawn', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await open(page);
  // The title loses its class, as after a rename in the design system: the image measures again and reports it.
  await page.locator(`${ANATOMY} [data-spec-specimen]`).evaluate((specimen) => {
    for (const title of specimen.querySelectorAll<HTMLElement>('.medo-accordion__title')) {
      title.setAttribute('class', 'renamed');
      title.style.fontSize = '2em';
    }
  });
  const frame = page.locator(ANATOMY);
  await expect(frame).toHaveAttribute('data-spec-problem', /medo-accordion__title/);
  await expect(frame.locator('[data-spec-marker]')).toHaveCount(0);
  await expect.poll(() => errors.join('\n')).toContain('nothing is rendered for ".medo-accordion__title"');
});
