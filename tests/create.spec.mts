/**
 * Create: the choices change the look of the preview and nothing else, and the code people copy is that look. The
 * preview is a page in a frame (components/create/preview.tsx), so each test reads the frame as the browser shows it.
 */
import { expect, test, type Page } from '@playwright/test';

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

/** Opens Create and waits until the page and the page in its frame listen. */
async function open(page: Page) {
  await page.goto('/create');
  await page.waitForFunction(() => {
    const hydrated = (element: Element | null | undefined) => !!element && Object.keys(element).some((key) => key.startsWith('__reactFiber'));
    return hydrated(document.querySelector('header')) && hydrated(document.querySelector('iframe')?.contentDocument?.querySelector('main'));
  });
}

const preview = (page: Page) => page.frameLocator('iframe[title="Components in your style"]');
/** A custom property as the page in the frame resolves it. */
const inPreview = (page: Page, name: string) =>
  page.locator('iframe').evaluate((frame: HTMLIFrameElement, property) => frame.contentWindow!.getComputedStyle(frame.contentDocument!.documentElement).getPropertyValue(property).trim(), name);
/** A custom property of the page around the frame: the site keeps the look of med.o. */
const onPage = (page: Page, name: string) => page.evaluate((property) => getComputedStyle(document.documentElement).getPropertyValue(property).trim(), name);

const choices = (page: Page) => page.getByRole('complementary', { name: 'Your style' });

/** Picks an option of a select of the choices. An option with a second line carries that line in its name. */
async function choose(page: Page, label: string, option: string) {
  await choices(page).getByRole('button', { name: new RegExp(`${label}$`) }).click();
  await page.getByRole('option', { name: new RegExp(`^${option}`) }).click();
}

test.describe('desktop', () => {
  test.use({ viewport: DESKTOP });

  test('a choice changes the preview at once, and the site around it keeps its look', async ({ page }) => {
    await open(page);
    const [brand, radius] = [await onPage(page, '--medo-color-primary-600'), await onPage(page, '--medo-radius-md')];
    expect(await inPreview(page, '--medo-color-primary-600')).toBe(brand);
    await choose(page, 'Theme', 'Blue');
    await choose(page, 'Radius', 'Large');
    await choose(page, 'Heading font', 'Space Grotesk');
    await expect.poll(() => inPreview(page, '--medo-color-primary-600')).not.toBe(brand);
    expect(await inPreview(page, '--medo-radius-md')).not.toBe(radius);
    expect(await inPreview(page, '--medo-font-family-heading')).toContain('Space Grotesk');
    expect(await onPage(page, '--medo-color-primary-600')).toBe(brand);
    expect(await onPage(page, '--medo-radius-md')).toBe(radius);
    // The font is one the site hosts: the heading of a card is drawn with it, not with a fallback.
    await expect(preview(page).getByRole('heading', { name: 'Revenue' })).toHaveCSS('font-family', /Space Grotesk/);
    const loaded = () =>
      page.locator('iframe').evaluate((frame: HTMLIFrameElement) => [...frame.contentDocument!.fonts].filter((face) => face.status === 'loaded').map((face) => `${face.family.replace(/["']/g, '')} ${face.weight}`));
    await expect.poll(loaded).toContain('Space Grotesk 600');
  });

  test('the code is the look of the preview, and the default look needs none', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Get the code' }).click();
    const dialog = page.getByRole('dialog', { name: 'Your theme' });
    await expect(dialog.locator('pre')).toHaveText('/* Nothing to add: this is the default look of med.o. */');
    await dialog.getByRole('button', { name: 'Close' }).last().click();
    await choose(page, 'Theme', 'Violet');
    await choose(page, 'Base color', 'Warm');
    await choose(page, 'Body font', 'Inter');
    await page.getByRole('button', { name: 'Get the code' }).click();
    const code = await dialog.locator('pre').innerText();
    const declared = Object.fromEntries([...code.matchAll(/^\s*(--medo-[\w-]+): (.+);$/gm)].map((match) => [match[1], match[2]]));
    // Eleven steps of the theme, eleven of the base color, the body font, and the heading font that now differs from it.
    expect(Object.keys(declared)).toHaveLength(24);
    for (const [name, value] of Object.entries(declared)) expect(await inPreview(page, name), name).toBe(value);
    await expect(dialog.getByText('Load Inter in your app as well.')).toBeVisible();
  });

  test('the theme stays after a reload, and Reset brings the look of med.o back', async ({ page }) => {
    await open(page);
    const brand = await onPage(page, '--medo-color-primary-600');
    await choose(page, 'Theme', 'Rust');
    await expect.poll(() => inPreview(page, '--medo-color-primary-600')).not.toBe(brand);
    const rust = await inPreview(page, '--medo-color-primary-600');
    await page.reload();
    await expect(choices(page).getByRole('button', { name: /Theme$/ })).toHaveText(/Rust/);
    await expect.poll(() => inPreview(page, '--medo-color-primary-600')).toBe(rust);
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect.poll(() => inPreview(page, '--medo-color-primary-600')).toBe(brand);
    await expect(choices(page).getByRole('button', { name: /Theme$/ })).toHaveText(/Green/);
  });

  test('the preview follows Light and Dark of the page', async ({ page }) => {
    await open(page);
    const root = page.locator('iframe').evaluate((frame: HTMLIFrameElement) => frame.contentDocument!.documentElement.getAttribute('data-theme'));
    expect(await root).toBeNull();
    const theme = page.getByRole('banner').getByRole('button', { name: /^Appearance: / });
    await theme.click();
    await page.getByRole('menuitemradio', { name: 'Dark' }).click();
    await expect(preview(page).locator('html')).toHaveAttribute('data-theme', 'dark');
    await theme.click();
    await page.getByRole('menuitemradio', { name: 'System' }).click();
    await expect(preview(page).locator('html')).not.toHaveAttribute('data-theme');
  });

  test('one component in the preview: its variants alone, in the look of the theme', async ({ page }) => {
    await open(page);
    await choose(page, 'Theme', 'Berry');
    const berry = await inPreview(page, '--medo-color-primary-600');
    const field = page.getByRole('combobox', { name: 'Preview' });
    await field.fill('Badge');
    await page.getByRole('option', { name: 'Badge', exact: true }).click();
    await expect(page.locator('iframe')).toHaveAttribute('src', '/docs/components/badge/preview');
    await expect(preview(page).getByRole('heading', { level: 1, name: 'Badge' })).toBeVisible();
    await expect(preview(page).getByRole('heading', { level: 3, name: 'Neutral' })).toBeVisible();
    // The page of the docs without the docs: no header, no sidebar, no tabs, no footer.
    for (const role of ['banner', 'contentinfo', 'navigation', 'tablist'] as const) await expect(preview(page).getByRole(role)).toHaveCount(0);
    // The new page takes the look before it shows.
    expect(await inPreview(page, '--medo-color-primary-600')).toBe(berry);
  });

  test('a device gives the preview the width of its screen and fits into the room', async ({ page }) => {
    await open(page);
    const width = () => page.locator('iframe').evaluate((frame: HTMLIFrameElement) => frame.contentWindow!.innerWidth);
    expect(await width()).toBe(DESKTOP.width - 320);
    await choose(page, 'Device', 'Phone');
    await expect.poll(width).toBe(393);
    await choose(page, 'Device', 'Tablet');
    await expect.poll(width).toBe(820);
    const [device, stage] = await Promise.all([page.locator('iframe').boundingBox(), page.getByRole('region', { name: 'Preview' }).boundingBox()]);
    expect(device!.y).toBeGreaterThan(stage!.y);
    expect(device!.y + device!.height).toBeLessThan(stage!.y + stage!.height);
  });

  test('the tool is one screen high, and the footer with the legal links follows it', async ({ page }) => {
    await open(page);
    const stage = await page.getByRole('region', { name: 'Preview' }).boundingBox();
    expect(Math.round(stage!.y + stage!.height)).toBe(DESKTOP.height);
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Imprint' })).toBeAttached();
    expect(await page.getByRole('heading', { level: 1 }).filter({ visible: true }).count()).toBe(1);
  });
});

for (const width of [PHONE.width, 320]) {
  test(`a phone of ${width} px: the choices open in a sheet, and the page scrolls, not the frame`, async ({ page }) => {
    await page.setViewportSize({ width, height: PHONE.height });
    await open(page);
    await expect(page.getByRole('complementary', { name: 'Your style' })).toBeHidden();
    // The frame is as high as the page in it, so only the page around it scrolls.
    await expect
      .poll(() => page.locator('iframe').evaluate((frame: HTMLIFrameElement) => frame.contentDocument!.documentElement.scrollHeight - frame.clientHeight))
      .toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect(await page.locator('iframe').evaluate((frame: HTMLIFrameElement) => frame.contentDocument!.documentElement.scrollWidth - frame.clientWidth)).toBe(0);
    const brand = await onPage(page, '--medo-color-primary-600');
    await page.getByRole('button', { name: 'Customize' }).click();
    const sheet = page.getByRole('dialog', { name: 'Your style' });
    // In a sheet on a phone a Select is the select of the system, not a second overlay.
    await sheet.getByRole('combobox', { name: 'Theme' }).selectOption({ label: 'Blue' });
    await sheet.getByRole('button', { name: 'Done' }).click();
    await expect(sheet).toBeHidden();
    await expect.poll(() => inPreview(page, '--medo-color-primary-600')).not.toBe(brand);
    // One device, the one in the hand.
    await page.getByRole('button', { name: 'Customize' }).click();
    await expect(sheet.getByRole('combobox', { name: 'Radius' })).toBeVisible();
    await expect(sheet.getByRole('combobox', { name: 'Device' })).toHaveCount(0);
  });
}

test('a preview opened on its own keeps the look of med.o and stays out of search engines', async ({ page }) => {
  for (const url of ['/create/preview', '/docs/components/button/preview']) {
    await page.goto(url);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    expect(await page.evaluate(() => document.documentElement.style.cssText)).toBe('');
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    for (const role of ['banner', 'contentinfo'] as const) await expect(page.getByRole(role)).toHaveCount(0);
    // Every font of the choice comes with the page, in the four weights the text styles use.
    const faces = await page.evaluate(() => [...document.fonts].map((face) => `${face.family.replace(/["']/g, '')} ${face.weight}`));
    for (const family of ['Inter', 'IBM Plex Sans', 'Space Grotesk', 'Source Serif 4']) {
      for (const weight of [400, 500, 600, 700]) expect(faces, url).toContain(`${family} ${weight}`);
    }
  }
});
