/**
 * Reading: the measures that make a docs page easy to read – the width of the text column, the distance between
 * sections, one title style on every page type. Measured in the built pages, so a changed token or a lost class
 * fails here.
 */
import { expect, test, type Page } from '@playwright/test';

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };
const TEXT_PAGE = '/docs/overview/getting-started';
/** container-prose: the longest line that still reads well. */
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
  for (const url of ['/docs/components/button', '/docs/overview/getting-started', '/imprint', '/nope']) {
    await page.setViewportSize(DESKTOP);
    await page.goto(url);
    expect(await fontSize(page, 'h1'), `${url} at desktop width`).toBe('48px');
    await page.setViewportSize(PHONE);
    expect(await fontSize(page, 'h1'), `${url} at phone width`).toBe('36px');
  }
});

test('sections stand 64 px apart, on a phone too', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto(TEXT_PAGE);
  const desktop = await sectionGaps(page);
  expect(desktop.length).toBeGreaterThan(2);
  expect(new Set(desktop)).toEqual(new Set([64]));
  await page.setViewportSize(PHONE);
  expect(new Set(await sectionGaps(page))).toEqual(new Set([64]));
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
  await page.goto('/docs/components/container');
  const lists = page.locator('[data-block="do-dont"]');
  await expect(lists.locator('[data-part="example"]')).toHaveCount(0);
  const [first, second] = await lists.locator('ul').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect));
  expect(first.top).toBe(second.top);
  expect(second.left).toBeGreaterThan(first.right);
});

test('variants: rows keep a column for the example, full variants use the width', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  // Rows: the example is 320 px wide (size-width-xl), the text stands beside it.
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
  // What belongs together stands closer than the next variant, at least three times.
  const next = await page.locator('[data-block="variants"] [data-part="variant"]').nth(1).boundingBox();
  expect(next!.y - phoneText.bottom).toBeGreaterThanOrEqual(3 * (phoneText.top - phoneExample.bottom));
});

test('states: every state shows as a picture, the ones no prop can set too', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/docs/components/button');
  const states = page.locator('[data-block="states"] [data-part="state"]');
  await expect(states).toHaveCount(6);
  const shown = (name: string) => states.filter({ hasText: name }).first().locator('.medo-button');
  await expect(shown('Hover')).toHaveAttribute('data-hovered');
  await expect(shown('Pressed')).toHaveAttribute('data-pressed');
  await expect(shown('Focus')).toHaveAttribute('data-focus-visible');
  // Each one looks different from the button at rest.
  const color = (name: string) => shown(name).evaluate((button) => getComputedStyle(button).backgroundColor);
  const rest = await color('Default');
  for (const name of ['Hover', 'Pressed', 'Disabled']) await expect.poll(() => color(name), { message: name }).not.toBe(rest);
  // Pictures: nothing in them takes the focus. The grid is as wide as the column, not as the running text.
  expect(await states.evaluateAll((all) => all.every((state) => (state.firstElementChild as HTMLElement).inert))).toBe(true);
  const [grid, variants] = await Promise.all(['states', 'variants'].map((block) => page.locator(`[data-block="${block}"]`).first().boundingBox()));
  expect(grid!.width).toBe(variants!.width);
  // The items of a menu are rendered once more after the first paint; the state still shows.
  await page.goto('/docs/components/menu');
  await expect(states.filter({ hasText: 'Hover' }).first().locator('.medo-menu-item')).toHaveAttribute('data-hovered');
  await expect.poll(() => states.filter({ hasText: 'Hover' }).first().locator('.medo-menu-item').evaluate((item) => getComputedStyle(item).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');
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

/** The code of a Playground starts with what has to be imported. */
const BUTTON_IMPORT = "import { Button } from '@med-o/ui/button';\n\n";

test('playground: the main choice and one button in the bar, the other settings in a popover below it, the code as its own block', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/docs/components/button');
  const bar = page.locator('[data-block="playground-controls"]');
  const code = page.locator('[data-block="playground-controls"]').locator('xpath=../following-sibling::*').locator('code');
  // At rest: the variant, one button, and the code for the default.
  await expect(bar.getByRole('button', { name: /Variant/ })).toBeVisible();
  await expect(bar.getByRole('radiogroup')).toHaveCount(0);
  await expect(bar.getByRole('switch')).toHaveCount(0);
  await expect(code).toHaveText(`${BUTTON_IMPORT}<Button>Button</Button>`);
  const more = bar.getByRole('button', { name: 'More settings' });
  await more.click();
  const settings = page.getByRole('dialog', { name: 'More settings' });
  await expect(settings).toBeVisible();
  // It opens below the bar, so the stage stays free: the page has moved the Playground up for it.
  const [panel, barBox] = [await settings.boundingBox(), await bar.boundingBox()];
  expect(panel!.y).toBeGreaterThan(barBox!.y);
  expect(panel!.y + panel!.height).toBeLessThanOrEqual(DESKTOP.height);
  // A change shows in the code at once, and the button counts it.
  await settings.getByRole('radio', { name: 'lg' }).click();
  // The switch itself is the library's hidden input; people press its label.
  await settings.getByText('Disabled', { exact: true }).click();
  await expect(code).toHaveText(`${BUTTON_IMPORT}<Button size="lg" isDisabled>Button</Button>`);
  await expect(bar.getByRole('button', { name: 'More settings (2)' })).toBeVisible();
  await settings.getByRole('button', { name: 'Reset' }).click();
  await expect(code).toHaveText(`${BUTTON_IMPORT}<Button>Button</Button>`);
  // No control of the bar runs out of it, on pages with long choices too.
  for (const url of ['/docs/components/alert', '/docs/components/icon-button', '/docs/components/breadcrumbs']) {
    await page.goto(url);
    for (const width of [1440, 1920, 700]) {
      await page.setViewportSize({ width, height: 900 });
      const [inner, outer] = await bar.evaluate((el) => [Math.max(...[...el.querySelectorAll('*')].map((child) => child.getBoundingClientRect().right)), el.getBoundingClientRect().right]);
      expect(inner, `${url} at ${width} px`).toBeLessThanOrEqual(outer + 1);
    }
  }
});

test('playground on a phone: one Settings button, every setting in a sheet, choices as select fields', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/docs/components/button');
  const bar = page.locator('[data-block="playground-controls"]');
  await expect(bar.getByRole('button')).toHaveCount(1);
  const button = bar.getByRole('button', { name: 'Settings' });
  const box = await button.boundingBox();
  expect(box!.width).toBeGreaterThan(PHONE.width * 0.7);
  await button.click();
  const sheet = page.getByRole('dialog', { name: 'Settings' });
  await expect(sheet).toBeVisible();
  // Variant, size and icon are select fields here; on and off stays a switch.
  await expect(sheet.getByRole('radiogroup')).toHaveCount(0);
  await expect(sheet.getByRole('combobox')).toHaveCount(3);
  await expect(sheet.getByRole('switch', { name: 'Disabled' })).toBeVisible();
  await sheet.getByRole('combobox', { name: 'Size' }).selectOption('lg');
  await expect(page.locator('.medo-code-block code').first()).toHaveText(`${BUTTON_IMPORT}<Button size="lg">Button</Button>`);
});

test('a spec image keeps a readable size on a phone and scrolls', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/docs/foundations/colors');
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
  // Each link says its direction before the title, also to a screen reader: “Next: For designers”.
  await expect(nav.getByRole('link')).toHaveText([/Previous: Introduction$/, /Next: For designers$/]);
  await expect(nav.getByRole('link', { name: 'Next: For designers' })).toHaveAttribute('href', /\/docs\/overview\/for-designers\/?$/);
  // The first page of the docs has no previous one.
  await page.goto('/docs/overview/introduction');
  await expect(nav.getByRole('link')).toHaveText([/Next: Getting started$/]);
  // A tab is a part of its page: it links to the neighbor pages, not to the next tab.
  await page.goto('/docs/components/button/styling');
  await expect(nav.getByRole('link')).toHaveText([/Previous: Stack$/, /Next: Copy Button$/]);
});

test('overviews: every page of an area is a card, on the page and in the sidebar', async ({ page }) => {
  for (const area of ['components', 'foundations', 'guides', 'patterns']) {
    await page.goto(`/docs/${area}`);
    const tree = page.getByRole('navigation', { name: 'Docs', exact: true });
    await expect(tree.locator('[aria-current="page"]')).toHaveText(`All ${area}`);
    // The closed groups of the sidebar are in the HTML, so it is the list to compare with.
    const inTree = await tree.locator(`a[href^="/docs/${area}/"]`).evaluateAll((links) => links.map((link) => link.getAttribute('href')).sort());
    const cards = await page.locator('main .medo-card__link').evaluateAll((links) => links.map((link) => link.getAttribute('href')).sort());
    expect(cards.length).toBeGreaterThan(4);
    if (area !== 'components') expect(inTree).toEqual(cards);
  }
});

test('component overview: seven groups, a picture and a status per card, nothing in a picture takes focus', async ({ page }) => {
  await page.goto('/docs/components');
  await expect(page.locator('main h2')).toHaveText(['Layout', 'Actions', 'Forms', 'Overlays', 'Feedback', 'Navigation', 'Data display', 'Give feedback']);
  const cards = page.locator('main .medo-card:has(> * .medo-card__link)');
  const count = await cards.count();
  await expect(page.locator('main .medo-card__media > [inert][aria-hidden="true"]')).toHaveCount(count);
  await expect(page.locator('main .medo-card__footer .medo-badge')).toHaveCount(count);
  // Drawn with the installed package: a button is the library's button.
  await expect(page.locator('main .medo-card__media .medo-button--primary').first()).toBeVisible();
  // Two columns on a phone, with short cards.
  await page.setViewportSize({ width: 390, height: 844 });
  const [first, second] = await cards.evaluateAll((list) => list.slice(0, 2).map((card) => card.getBoundingClientRect().top));
  expect(first).toBe(second);
});

test('redirects: the docs, a first tab and a slash at the end lead to the page', async ({ request }) => {
  for (const [from, to] of [
    ['/docs', '/docs/overview/introduction'],
    ['/docs/components/button/guidelines', '/docs/components/button'],
    ['/docs/foundations/colors/overview', '/docs/foundations/colors'],
    ['/docs/components/', '/docs/components'],
  ]) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(301);
    expect(response.headers().location, from).toBe(to);
  }
});

test('the hero of a component leads to Figma, Storybook, the source and npm', async ({ page }) => {
  await page.goto('/docs/components/dialog');
  const links = page.locator('main header a');
  await expect(links).toHaveText([/^Figma/, /^Storybook/, /^Source/, /^npm/]);
  await expect(links.nth(2)).toHaveAttribute('href', /\/blob\/main\/packages\/ui\/src\/dialog\/Dialog\.tsx$/);
});

test('home: the two buttons stay on the site', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Browse components' }).click();
  await expect(page).toHaveURL(/\/docs\/components$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Components');
});

test('home: the chart of Revenue is one stop for the keyboard, and the arrow keys walk its points', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.medo-card', { has: page.getByRole('heading', { name: 'Revenue' }) }).first();
  const chart = card.getByRole('slider', { name: 'Revenue per day' });
  await chart.focus();
  await expect(chart).toHaveAttribute('aria-valuetext', 'Sun, €1,980');
  // No point takes a stop of its own: a row of points was up to twelve stops, each too narrow to hit.
  await expect(card.getByRole('button', { name: /^Mon, / })).toHaveCount(0);
  await page.keyboard.press('ArrowLeft');
  await expect(chart).toHaveAttribute('aria-valuetext', 'Sat, €2,890');
  // People who see the card read the same value in it.
  await expect(card.getByText('€2,890', { exact: true })).toBeVisible();
  await page.keyboard.press('Home');
  await expect(chart).toHaveAttribute('aria-valuetext', 'Mon, €1,420');
  await page.keyboard.press('ArrowLeft');
  await expect(chart).toHaveAttribute('aria-valuetext', 'Mon, €1,420');
  // A pointer shows the point it is nearest to: the middle of the chart is Thursday.
  const box = (await chart.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(chart).toHaveAttribute('aria-valuetext', 'Thu, €1,310');
});

test('migration: every breaking change says what to do, one section per version', async ({ page }) => {
  await page.goto('/docs/overview/migration');
  const versions = page.locator('main h2').filter({ hasText: /^\d/ });
  expect(await versions.count()).toBeGreaterThan(5);
  await expect(page.locator('main table')).toHaveCount(await versions.count());
  for (const cell of await page.locator('main tbody td:last-child').allTextContents()) expect(cell.trim()).not.toBe('');
});

test('when to use has checks, when not to use has crosses, each list named by its heading', async ({ page }) => {
  for (const url of ['/docs/components/accordion', '/docs/components/button']) {
    await page.goto(url);
    const not = page.getByRole('list', { name: 'When not to use' });
    await expect(not, url).toHaveClass(/medo-list--cross/);
    expect(await not.locator('li:not(:has(svg))').count(), url).toBe(0);
    await expect(page.getByRole('list', { name: 'When to use', exact: true }), url).toHaveClass(/medo-list--check/);
  }
});

test('show code: the code opens below its example, once loaded it closes and opens without a request', async ({ page }) => {
  await page.goto('/docs/components/button');
  const requests: string[] = [];
  page.on('request', (request) => request.url().includes('/example-code/') && requests.push(request.url()));

  const button = page.getByRole('button', { name: 'Show code for Ghost', exact: true });
  await button.click();
  await expect(page.getByText('<Button variant="ghost">Edit</Button>')).toBeVisible();

  await page.getByRole('button', { name: 'Hide code for Ghost', exact: true }).click();
  await expect(page.getByText('<Button variant="ghost">Edit</Button>')).toHaveCount(0);
  await button.click();
  await expect(page.getByText('<Button variant="ghost">Edit</Button>')).toBeVisible();
  expect(requests).toHaveLength(1);
});

test('show code: a file that does not load says so, and the next press tries again', async ({ page }) => {
  await page.route('**/example-code/button.json', (route) => route.abort());
  await page.goto('/docs/components/button');
  const button = page.getByRole('button', { name: 'Show code for Ghost', exact: true });
  await button.click();
  await expect(page.getByText('The code could not be loaded. Try again.')).toBeVisible();
  await page.unroute('**/example-code/button.json');
  await button.click();
  await expect(page.getByText('<Button variant="ghost">Edit</Button>')).toBeVisible();
});

test('playground: the settings are in the URL, a link opens them, Reset clears them', async ({ page }) => {
  await page.goto('/docs/components/button?size=lg&isDisabled=true&variant=unknown');
  const bar = page.locator('[data-block="playground-controls"]');
  await expect(page.getByText('<Button size="lg" isDisabled>Button</Button>')).toBeVisible();
  await bar.getByRole('button', { name: 'More settings (2)' }).click();
  const settings = page.getByRole('dialog', { name: 'More settings' });
  await settings.getByRole('radio', { name: 'sm' }).click();
  await expect(page).toHaveURL(/\?size=sm&isDisabled=true/);
  await settings.getByRole('button', { name: 'Reset' }).click();
  await expect(page).toHaveURL(/\/docs\/components\/button(\?variant=unknown)?$/);
  await expect(settings.getByRole('button', { name: 'Reset' })).toBeDisabled();
});

test('token names copy their CSS variable', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/docs/components/dialog/styling');
  await page.getByRole('button', { name: /^surface-raised as CSS variable/ }).first().click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('var(--medo-color-surface-raised)');
});

test('a long token name stands whole beside its copy icon', async ({ page }) => {
  // The column takes the width of the longest name; a name that gave way would lie under the icon.
  for (const url of ['/docs/foundations/colors/tokens', '/docs/components/dialog/styling']) {
    await page.goto(url);
    const names = page.locator('main .medo-copy-value__text');
    await expect(names.first()).toBeVisible();
    const cut = await names.evaluateAll((texts) => texts.filter((text) => text.scrollWidth > text.clientWidth + 1).map((text) => text.textContent));
    expect(cut, `token names under their icon on ${url}`).toEqual([]);
  }
});

test('code tab: five sections, and a part leads to its props', async ({ page }) => {
  await page.goto('/docs/components/menu/code');
  await expect(page.locator('main h2')).toHaveText(['Import', 'Parts', 'Usage', 'Props', 'Notes', 'Give feedback']);
  await page.getByRole('table').getByRole('link', { name: 'MenuItem', exact: true }).click();
  await expect(page).toHaveURL(/#props-menu-item$/);
  await expect(page.locator('#props-menu-item')).toBeInViewport();
});

test('code tab: every module has its own import block, and a part copies its own import', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await page.goto('/docs/components/date-and-time/code');
  const blocks = page.locator('section', { has: page.locator('#import') }).locator('figure');
  await expect(blocks).toHaveCount(3);
  await blocks.nth(1).getByRole('button', { name: /Copy/ }).click();
  expect((await clipboard()).trim()).toBe("import { Calendar, RangeCalendar } from '@med-o/ui/calendar';");
  await page.getByRole('button', { name: 'Copy import of DateField', exact: true }).click();
  expect(await clipboard()).toBe("import { DateField } from '@med-o/ui/date-field';");
});

test('overlay pages show what opens: a picture above every live trigger, and one that follows the Playground', async ({ page }) => {
  await page.goto('/docs/components/dialog');
  const playground = page.locator('main section').first();
  const picture = playground.locator('[inert] .medo-dialog');
  await expect(picture).toHaveClass(/medo-dialog--md/);
  await playground.getByRole('radio', { name: 'lg' }).click();
  await expect(picture).toHaveClass(/medo-dialog--lg/);
  // Every variant has one, and the trigger below it opens the real dialog.
  const variants = page.locator('[data-block="variants"] [data-opened]');
  expect(await variants.count()).toBeGreaterThan(8);
  await expect(variants.locator('[inert][aria-hidden="true"]')).toHaveCount(await variants.count());
  await variants.first().getByRole('button').click();
  await expect(page.getByRole('dialog')).toBeVisible();
});

test('a link in an example leads nowhere, also in what the example opens', async ({ page, context }) => {
  await page.goto('/docs/components/link');
  const url = page.url();
  for (const link of await page.locator('[data-part="variant"] a[href]:not([data-heading-link])').all()) await link.click();
  expect(page.url()).toBe(url);
  expect(context.pages()).toHaveLength(1);
  // The cards of Home and Create are examples too. The patterns of Create show the one with a link.
  await page.goto('/create/preview');
  await page.getByRole('link', { name: 'Track package' }).first().click();
  expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe('/create/preview');
});

test('every heading of a page has its own address, and a click copies it', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/docs/components/button');
  const ids = await page.locator('main :is(h2, h3)').evaluateAll((headings) => headings.map((heading) => heading.id).filter(Boolean));
  expect(ids.length).toBeGreaterThan(12);
  expect(new Set(ids).size).toBe(ids.length);
  await page.getByRole('heading', { name: 'When to use', exact: true }).getByRole('link').click();
  await expect(page.getByText('Link to When to use copied')).toBeAttached();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/docs\/components\/button#when-to-use$/);
  // The heading stands below the sticky header.
  await expect.poll(() => page.locator('#when-to-use').evaluate((heading) => Math.round(heading.getBoundingClientRect().top))).toBeGreaterThan(64);
});

test('the 404 page has the search and four ways on', async ({ page }) => {
  await page.goto('/docs/nothing-here');
  await expect(page.locator('main .medo-card__link')).toHaveText(['Introduction', 'Getting started', 'Components', 'Changelog']);
  await page.locator('main').getByRole('button', { name: 'Search…' }).click();
  await expect(page.getByRole('dialog', { name: 'Search the docs' })).toBeVisible();
});

test('the page holds on a low window, on a narrow phone and on a wide screen', async ({ page }) => {
  // Home: the intro shows whole in a low window, down to its two buttons. The examples follow below.
  await page.setViewportSize({ width: 1366, height: 650 });
  await page.goto('/');
  const buttons = await page.getByRole('link', { name: 'Browse components' }).evaluate((element) => element.getBoundingClientRect().bottom);
  expect(buttons).toBeLessThanOrEqual(650);
  // 320 px: all four tabs show, nothing scrolls sideways.
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/docs/components/button');
  for (const tab of await page.locator('[data-page-tabs] [role="tab"]').all()) {
    const { left, right } = await tab.evaluate((element) => element.getBoundingClientRect());
    expect(left).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(320);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  // Every width with a sidebar: it stands at the left edge, and the text keeps its distance from it and from the rail.
  for (const width of [1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    const x = (selector: string) => page.locator(selector).first().evaluate((element) => element.getBoundingClientRect().toJSON() as DOMRect);
    const [sidebar, column, rail] = [await x('aside'), await x('[data-pagefind-body]'), await x('[class*="rail"]')];
    expect(sidebar.left).toBe(0);
    expect(column.left - sidebar.right).toBeGreaterThanOrEqual(64);
    expect(rail.left - column.right).toBeGreaterThanOrEqual(64);
  }
});

test('screen reader tutorial: the keys and steps of the chosen screen reader, and the one of the phone first', async ({ page, browser }) => {
  await page.goto('/docs/components/dialog/accessibility');
  const tutorial = page.getByRole('region', { name: 'Test with a screen reader' }).or(page.locator('section:has(#test-with-a-screen-reader)')).first();
  await expect(tutorial.getByRole('tab', { name: 'NVDA' })).toHaveAttribute('aria-selected', 'true');
  await expect(tutorial.getByRole('cell', { name: 'Close or Esc' })).toBeVisible();
  // The tabs work once React has taken over the page.
  await expect(async () => {
    await tutorial.getByRole('tab', { name: 'TalkBack' }).click();
    await expect(tutorial.getByRole('heading', { name: 'Turn on TalkBack' })).toBeVisible({ timeout: 500 });
  }).toPass();
  await expect(tutorial.getByRole('link', { name: 'Report a result with TalkBack' })).toHaveAttribute('href', /component=Dialog&reader=TalkBack/);
  // A step for one screen reader stands on its tab only.
  await page.goto('/docs/components/tooltip/accessibility');
  await expect(page.getByRole('cell', { name: 'With NVDA: press Esc.' })).toBeVisible();
  await expect(async () => {
    await page.getByRole('tab', { name: 'VoiceOver' }).click();
    await expect(page.getByRole('cell', { name: 'With NVDA: press Esc.' })).toHaveCount(0, { timeout: 500 });
  }).toPass();
  // A component without closing needs no key for it.
  await page.goto('/docs/components/badge/accessibility');
  await expect(page.getByRole('cell', { name: 'Next or previous element' })).toBeVisible();
  await expect(page.getByRole('cell', { name: 'Close or Esc' })).toHaveCount(0);

  const phone = await browser.newContext({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X) Safari' });
  const onPhone = await phone.newPage();
  await onPhone.goto('/docs/components/badge/accessibility');
  await expect(onPhone.getByRole('tab', { name: 'VoiceOver' })).toHaveAttribute('aria-selected', 'true');
  await phone.close();
});

/** Every sample with every setting is type-checked by scripts/check-samples.mjs; this is what reaches the page. */
test('playground code: real content, its imports, and an option as the element it stands for', async ({ page }) => {
  const code = page.locator('section', { has: page.locator('#playground') }).locator('.medo-code-block code');
  await page.goto('/docs/components/card?footer=buttons&href=link');
  await expect(code).toContainText('href="/surveys/hillside"');
  await expect(code).toContainText('<ButtonGroup context="footer">');
  await expect(code).toContainText("import { Button, ButtonGroup } from '@med-o/ui/button';");
  await page.goto('/docs/components/button?icon=start');
  await expect(code).toContainText('startIcon={<Plus />}');
  await expect(code).toContainText("import { Plus } from 'lucide-react';");
  await page.goto('/docs/components/tooltip?placement=end');
  await expect(code).toContainText('<Tooltip placement="end">Copy link</Tooltip>');
});

test('playground code: Copy gives the code that shows, and nothing in it is a placeholder', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  for (const [path, part] of [
    ['accordion?size=lg', 'title="Notifications"'],
    ['select?selectionMode=multiple', '<Option id="de">Germany</Option>'],
    ['table', '<TableBody>'],
  ]) {
    await page.goto(`/docs/components/${path}`);
    const block = page.locator('section', { has: page.locator('#playground') }).locator('.medo-code-block');
    await expect(block).toContainText(part);
    let copied = '';
    await expect(async () => {
      await block.getByRole('button', { name: /^Copy/ }).click();
      copied = await page.evaluate(() => navigator.clipboard.readText());
      expect(copied).toContain(part);
    }).toPass();
    expect(copied).toMatch(/^import \{/);
    expect(copied).not.toContain('…');
  }
});

test('an iPhone keeps the size of code: the build keeps the property only Safari knows', async ({ page, request }) => {
  // Safari on an iPhone enlarges the text of blocks wider than the screen. No browser here does, so this reads the CSS.
  await page.goto('/docs/components/code-block');
  const files = await page.locator('link[rel="stylesheet"]').evaluateAll((links) => links.map((link) => (link as HTMLLinkElement).href));
  const css = (await Promise.all(files.map(async (file) => (await request.get(file)).text()))).join('');
  expect(css).toMatch(/html\{[^}]*-webkit-text-size-adjust:100%/);
  expect(css).toMatch(/\.medo-code-block\{[^}]*-webkit-text-size-adjust:100%/);
});

test('playground code: a component without content closes itself, and a function shows no code', async ({ page }) => {
  const code = page.locator('section', { has: page.locator('#playground') }).locator('.medo-code-block code');
  await page.goto('/docs/components/search?size=lg');
  await expect(code).toContainText('<SearchField label="Search invoices" placeholder="Number or customer" size="lg" />');
  await page.goto('/docs/components/toast');
  await expect(code).toHaveCount(0);
});

test('related pages: cards at the end of a page that has no Related section of its own, and only on its first tab', async ({ page }) => {
  await page.goto('/docs/foundations/tokens');
  const related = page.locator('section', { has: page.locator('#related') });
  await expect(related.getByRole('link', { name: 'Theming' })).toHaveAttribute('href', '/docs/guides/theming');
  await page.goto('/docs/foundations/colors/tokens');
  await expect(page.locator('#related')).toHaveCount(0);
});

test('the footer names the version and the license, and keeps the legal links', async ({ page }) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText(/Version \d+\.\d+\.\d+, open source under the MIT License/);
  for (const name of ['Imprint', 'Privacy', /GitHub/]) await expect(footer.getByRole('link', { name })).toBeVisible();
});
