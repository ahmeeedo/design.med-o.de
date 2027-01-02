/**
 * Create: the choices change the look of the preview and nothing else, and the code people copy is that look. The
 * preview is a page in a frame (components/create/preview.tsx), so each test reads the frame as the browser shows it.
 */
import { expect, test, type Page } from '@playwright/test';
import { advise } from '../components/colors/advice';
import { DEFAULT, cssTokens, textOf } from '../components/create/theme';
import { getColors, getRules } from '../components/create/theme-colors';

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

/** What the preview shows stands behind its own button, so the choices of the look have the room. */
const previewOptions = async (page: Page) => {
  const dialog = page.getByRole('dialog', { name: 'Preview' });
  if (!(await dialog.isVisible())) await choices(page).getByRole('button', { name: 'Preview' }).click();
  return dialog;
};
async function chooseDevice(page: Page, option: string) {
  await (await previewOptions(page)).getByRole('button', { name: /Device$/ }).click();
  await page.getByRole('option', { name: new RegExp(`^${option}`) }).click();
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await page.getByRole('dialog', { name: 'Preview' }).getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog', { name: 'Preview' })).toHaveCount(0);
}

test.describe('desktop', () => {
  test.use({ viewport: DESKTOP });

  test('a choice changes the preview at once, and the site around it keeps its look', async ({ page }) => {
    await open(page);
    const [brand, radius] = [await onPage(page, '--medo-color-primary-600'), await onPage(page, '--medo-radius-md')];
    expect(await inPreview(page, '--medo-color-primary-600')).toBe(brand);
    await choose(page, 'Brand color', 'Blue');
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
    await choose(page, 'Brand color', 'Violet');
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
    await choose(page, 'Brand color', 'Rust');
    await expect.poll(() => inPreview(page, '--medo-color-primary-600')).not.toBe(brand);
    const rust = await inPreview(page, '--medo-color-primary-600');
    await page.reload();
    await expect(choices(page).getByRole('button', { name: /Brand color$/ })).toHaveText(/Rust/);
    await expect.poll(() => inPreview(page, '--medo-color-primary-600')).toBe(rust);
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect.poll(() => inPreview(page, '--medo-color-primary-600')).toBe(brand);
    await expect(choices(page).getByRole('button', { name: /Brand color$/ })).toHaveText(/Green/);
  });

  test('the preview follows Light and Dark of the page', async ({ page }) => {
    await open(page);
    const root = page.locator('iframe').evaluate((frame: HTMLIFrameElement) => frame.contentDocument!.documentElement.getAttribute('data-theme'));
    expect(await root).toBeNull();
    const theme = page.getByRole('banner').getByRole('button', { name: /Appearance$/ });
    await theme.click();
    await page.getByRole('option', { name: 'Dark' }).click();
    await expect(preview(page).locator('html')).toHaveAttribute('data-theme', 'dark');
    await theme.click();
    await page.getByRole('option', { name: 'System' }).click();
    await expect(preview(page).locator('html')).not.toHaveAttribute('data-theme');
  });

  test('one component in the preview: its variants alone, in the look of the theme', async ({ page }) => {
    await open(page);
    await choose(page, 'Brand color', 'Berry');
    const berry = await inPreview(page, '--medo-color-primary-600');
    const field = (await previewOptions(page)).getByRole('combobox', { name: 'Show' });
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
    expect(await width()).toBe(DESKTOP.width - 320 - 2 * 24 - 2);
    await chooseDevice(page, 'Phone');
    await expect.poll(width).toBe(393);
    await chooseDevice(page, 'Tablet');
    await expect.poll(width).toBe(820);
    const [device, stage] = await Promise.all([page.locator('iframe').boundingBox(), page.getByRole('region', { name: 'Preview' }).boundingBox()]);
    expect(device!.y).toBeGreaterThan(stage!.y);
    expect(device!.y + device!.height).toBeLessThan(stage!.y + stage!.height);
  });

  test('the choices of the look fit without a scrollbar on a small laptop', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 720 });
    await open(page);
    for (const label of ['Base color', 'Brand color', 'Heading font', 'Body font', 'Radius']) await expect(choices(page).getByRole('button', { name: new RegExp(`${label}$`) })).toBeInViewport({ ratio: 1 });
    expect(await choices(page).evaluate((menu) => menu.firstElementChild!.scrollHeight - menu.firstElementChild!.clientHeight)).toBe(0);
  });

  test('the preview is a window of its own: it takes the background of the theme, and the site around it does not', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await open(page);
    const site = () => page.evaluate(() => [document.body, document.querySelector('header')!, document.querySelector('aside')!, document.querySelector('[data-device]')!].map((part) => getComputedStyle(part).backgroundColor).join());
    const product = () => preview(page).locator('.medo-card').first().evaluate((card) => getComputedStyle(card).backgroundColor);
    const [siteBefore, productBefore] = [await site(), await product()];
    await choose(page, 'Base color', 'Warm');
    await expect.poll(product).not.toBe(productBefore);
    expect(await site()).toBe(siteBefore);
    // The page of a product is surface-canvas, its cards are surface-default, in both modes.
    for (const colorScheme of ['dark', 'light'] as const) {
      await page.emulateMedia({ colorScheme });
      await expect
        .poll(() =>
          preview(page)
            .locator('[data-preview]')
            .evaluate((element) => {
              const color = (name: string) => {
                const probe = element.ownerDocument.body.appendChild(element.ownerDocument.createElement('i'));
                probe.style.background = `var(${name})`;
                const value = getComputedStyle(probe).backgroundColor;
                probe.remove();
                return value;
              };
              let ground: Element = element;
              while (getComputedStyle(ground).backgroundColor === 'rgba(0, 0, 0, 0)') ground = ground.parentElement!;
              const card = element.querySelector('.medo-card')!;
              return [getComputedStyle(ground).backgroundColor === color('--medo-color-surface-canvas'), getComputedStyle(card).backgroundColor === color('--medo-color-surface-default')];
            }),
        )
        .toEqual([true, true]);
    }
    // Room on every side sets the window off from the site.
    const [frame, stage] = await Promise.all([page.locator('iframe').boundingBox(), page.getByRole('region', { name: 'Preview' }).boundingBox()]);
    expect(frame!.x - stage!.x).toBeGreaterThanOrEqual(24);
    expect(frame!.y - stage!.y).toBeGreaterThanOrEqual(24);
    expect(stage!.y + stage!.height - frame!.y - frame!.height).toBeGreaterThanOrEqual(24);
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
    await sheet.getByRole('combobox', { name: 'Brand color' }).selectOption({ label: 'Blue' });
    await sheet.getByRole('button', { name: 'Done' }).click();
    await expect(sheet).toBeHidden();
    await expect.poll(() => inPreview(page, '--medo-color-primary-600')).not.toBe(brand);
    // One device, the one in the hand.
    await page.getByRole('button', { name: 'Customize' }).click();
    await expect(sheet.getByRole('combobox', { name: 'Radius' })).toBeVisible();
    await expect(sheet.getByRole('button', { name: /^Show/ })).toBeVisible();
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

test.describe('a theme from Colors', () => {
  test.use({ viewport: DESKTOP });

  test('a light yellow fails, a recommendation makes it pass, and Create shows the saved theme', async ({ page }) => {
    await page.goto('/colors');
    const field = page.getByRole('textbox', { name: 'Brand color' });
    await expect(async () => {
      await field.fill('#F5C542');
      await field.press('Enter');
      await expect(page.getByText('Your colors do not pass yet')).toBeVisible({ timeout: 1000 });
    }).toPass();
    const save = page.getByRole('button', { name: 'Save for Create' });
    await expect(save).toBeDisabled();
    // The recommendations come with a reason, and none is chosen for people.
    await expect(page.getByText(/has a contrast of 1\.\d+ : 1 in Light and needs 4\.5 : 1/)).toBeVisible();
    const ways = page.getByRole('radiogroup', { name: 'Recommendations for your brand color' });
    await expect(ways.getByRole('radio', { checked: true })).toHaveCount(0);
    // The label covers the whole card, so the press goes to it.
    await ways.getByText('Dark text on your color').click({ force: true });
    await expect(page.getByText('Your colors pass', { exact: true })).toBeVisible();
    await page.getByRole('textbox', { name: 'Name' }).fill('Sun');
    await save.click();
    // The link opens Create with the theme, and the fonts and the radius stay.
    await page.getByRole('status').filter({ hasText: 'Sun is saved.' }).getByRole('link', { name: 'See it in Create' }).click();
    await expect(page).toHaveURL(/\/create$/);
    await expect(choices(page).getByRole('button', { name: /Brand color$/ })).toHaveText(/Sun/);
    await expect.poll(() => inPreview(page, '--medo-color-primary-600')).toBe('#f5c542');
    await expect(choices(page).getByRole('button', { name: /Base color$/ })).toBeDisabled();
    // The button is yellow with dark text, the checkbox darker with a light check.
    const button = preview(page).locator('.medo-button--primary').first();
    await expect(button).toHaveCSS('background-color', 'rgb(245, 197, 66)');
    await page.getByRole('button', { name: 'Get the code' }).click();
    const code = await page.getByRole('dialog', { name: 'Your theme' }).locator('pre').innerText();
    expect(code).toContain('--medo-color-text-on-action: var(--medo-color-neutral-950);');
    // Every token stands in Dark too, also those with the same value in both modes: the package sets its own there.
    const [light, byHand, bySystem] = ['[data-theme="light"] {', '[data-theme="dark"] {', ':root:not([data-theme="light"]) {'].map((start) => [...code.split(start)[1].split('}')[0].matchAll(/--medo-color-[a-z]+-[a-z0-9-]+(?=:)/g)].map(([token]) => token).filter((token) => !/-(primary|neutral)-\d+$/.test(token)));
    expect(light.length).toBeGreaterThan(8);
    expect(byHand).toEqual(light);
    expect(bySystem).toEqual(light);
    await page.getByRole('button', { name: 'Close' }).last().click();
    // It stays after a reload, and a theme of med.o takes its place.
    await page.reload();
    await expect(choices(page).getByRole('button', { name: /Brand color$/ })).toHaveText(/Sun/);
    await choose(page, 'Brand color', 'Blue');
    await expect(choices(page).getByRole('button', { name: /Base color$/ })).toBeEnabled();
  });

  test('a theme that is deleted in Colors is gone from Create, and a saved one opens again after a reload', async ({ page }) => {
    await page.addInitScript(() => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', 'yes');
      localStorage.setItem('medo-themes', JSON.stringify([{ name: 'Ocean', brand: '#395ED8', gray: 'slate' }, { name: 'Plum', brand: '#7139BF', gray: 'warm' }]));
    });
    await open(page);
    await choose(page, 'Brand color', 'Ocean');
    await expect.poll(() => inPreview(page, '--medo-color-primary-600')).toBe('#395ed8');

    await page.goto('/colors');
    const saved = page.getByRole('grid', { name: 'Saved themes' });
    await saved.getByRole('row', { name: 'Plum' }).click();
    await expect(page.getByRole('textbox', { name: 'Brand color' })).toHaveValue('#7139BF');
    await page.reload();
    await saved.getByRole('row', { name: 'Ocean' }).click();
    await expect(page.getByRole('textbox', { name: 'Brand color' })).toHaveValue('#395ED8');
    await saved.getByRole('row', { name: 'Ocean' }).getByRole('button').click();
    await expect(saved.getByRole('row', { name: 'Ocean' })).toHaveCount(0);

    // The theme was in use: Create goes back to the theme of med.o that was chosen before.
    await open(page);
    await expect(choices(page).getByRole('button', { name: /Brand color$/ })).toHaveText(/Green/);
    await expect(choices(page).getByRole('button', { name: /Base color$/ })).toBeEnabled();
    await choices(page).getByRole('button', { name: /Brand color$/ }).click();
    await expect(page.getByRole('option', { name: 'Ocean' })).toHaveCount(0);
    await expect(page.getByRole('option', { name: 'Plum' })).toBeVisible();
  });

  test('the code of a theme gives the colors of the preview, in every mode and inside an area with a mode of its own', async ({ page }) => {
    const tokens = ['--medo-color-action-primary', '--medo-color-text-on-action', '--medo-color-action-control', '--medo-color-text-on-control', '--medo-color-surface-brand-bold', '--medo-color-text-on-brand', '--medo-color-data-1', '--medo-color-data-muted'];
    const { theme } = advise({ brand: '#FFE600', gray: 'slate' }, await getRules());
    const own = { name: 'Sun', ...theme.find((way) => way.id === 'dark-text')!.choice };
    await page.goto('/imprint');
    await page.addStyleTag({ content: textOf(cssTokens({ ...DEFAULT, own }, await getColors())) });
    const colors = (mode: string | null, area?: string) =>
      page.evaluate(
        ([names, on, inside]) => {
          if (on) document.documentElement.dataset.theme = on as string;
          else delete document.documentElement.dataset.theme;
          const box = document.body.appendChild(document.createElement('div'));
          if (inside) box.dataset.theme = inside as string;
          const probe = box.appendChild(document.createElement('i'));
          const seen = (names as string[]).map((name) => ((probe.style.color = `var(${name})`), getComputedStyle(probe).color));
          box.remove();
          return seen;
        },
        [tokens, mode, area ?? null] as const,
      );
    const light = await colors('light');
    const dark = await colors('dark');
    expect(light[0]).toBe('rgb(255, 230, 0)');
    // What the package has in Dark must not come through, such as its white text.
    expect(dark.slice(0, 2)).toEqual(light.slice(0, 2));
    expect(dark).not.toEqual(light);
    await page.emulateMedia({ colorScheme: 'light' });
    expect(await colors(null)).toEqual(light);
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await colors(null)).toEqual(dark);
    expect(await colors('dark', 'light')).toEqual(light);
    expect(await colors('light', 'dark')).toEqual(dark);
    // Paper is light.
    await page.emulateMedia({ media: 'print' });
    expect(await colors('dark')).toEqual(light);
  });

  test('a theme is replaced only when the button says so, and any number can be kept', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('medo-themes', JSON.stringify(Array.from({ length: 14 }, (_, i) => ({ name: `T${i + 1}`, brand: '#395ED8', gray: 'slate' })))));
    await page.goto('/colors');
    await expect(page.getByRole('grid', { name: 'Saved themes' }).getByRole('row')).toHaveCount(14);
    const name = page.getByRole('textbox', { name: 'Name' });
    await name.fill('T5');
    await expect(page.getByRole('button', { name: 'Replace T5' })).toBeVisible();
    await name.fill('T15');
    // A second press saves the same theme once more, not another one.
    await page.getByRole('button', { name: 'Save for Create' }).dblclick();
    await expect(page.getByRole('status').filter({ hasText: 'T15 is saved.' })).toBeVisible();
    await expect(page.getByRole('grid', { name: 'Saved themes' }).getByRole('row')).toHaveCount(15);
  });

  test('what was stored by something else never reaches the page', async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem(
        'medo-themes',
        JSON.stringify([
          { name: 'Good', brand: '#395ED8', gray: 'slate' },
          { name: 'Style', brand: '#395ED8', gray: 'slate', tokens: { 'action/primary': { light: 'red;background:url(x)', dark: '#ffffff' } } },
          { name: 'Key', brand: '#395ED8', gray: 'slate', tokens: { 'a;b': { light: '#ffffff', dark: '#ffffff' } } },
          { name: 'Empty', brand: '#395ED8', gray: 'slate', tokens: null },
        ]),
      ),
    );
    await page.goto('/colors');
    await expect(page.getByRole('grid', { name: 'Saved themes' }).getByRole('row')).toHaveText([/Good/]);
  });

  test('the result is said aloud after a change, in both tools', async ({ page }) => {
    await page.goto('/colors');
    const field = page.getByRole('textbox', { name: 'Brand color' });
    await expect(async () => {
      await field.fill('#F5C542');
      await field.press('Enter');
      await expect(page.getByRole('status').filter({ hasText: /Your colors do not pass yet\. \d+ of \d+ checks fail\./ })).toHaveCount(1, { timeout: 2500 });
    }).toPass();
    await page.goto('/colors/contrast');
    await page.getByRole('textbox', { name: 'Foreground color' }).fill('#BBBBBB');
    await page.getByRole('textbox', { name: 'Foreground color' }).press('Enter');
    await expect(page.getByRole('status').filter({ hasText: /: 1\. Below the minimum\./ })).toHaveCount(1);
    await page.getByRole('button', { name: 'Black as foreground' }).press('Enter');
    await expect(page.getByText('Meets the minimum').first()).toBeVisible();
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('DIV');
  });

  test('each tool of Colors has an address of its own, and the color stays when people change the tool', async ({ page }) => {
    await page.goto('/colors/contrast');
    await expect(page).toHaveTitle(/^Contrast checker/);
    await expect(page.getByRole('tab', { name: 'Contrast checker' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('textbox', { name: 'Foreground color' })).toBeVisible();
    await page.getByRole('tab', { name: 'Create a theme' }).click();
    await expect(page).toHaveURL(/\/colors$/);
    const field = page.getByRole('textbox', { name: 'Brand color' });
    await field.fill('#7139BF');
    await field.press('Enter');
    await page.getByRole('tab', { name: 'Contrast checker' }).click();
    await expect(page).toHaveURL(/\/colors\/contrast$/);
    await page.goBack();
    await expect(field).toHaveValue('#7139BF');
  });

  test('back to the color as it was, and the explanations open by keyboard', async ({ page }) => {
    await page.goto('/colors');
    const field = page.getByRole('textbox', { name: 'Brand color' });
    await expect(async () => {
      await field.fill('#F5C542');
      await field.press('Enter');
      await expect(page.getByText('Your colors do not pass yet')).toBeVisible({ timeout: 1000 });
    }).toPass();
    await page.getByText('Dark text on your color').click({ force: true });
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByRole('radio', { name: /^Dark text on your color/ })).toBeFocused();
    await expect(page.getByText('Your colors do not pass yet')).toBeVisible();
    const about = page.getByRole('button', { name: 'About color blindness' });
    await about.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'About color blindness' })).toContainText('1 in 12 men');
    await page.keyboard.press('Escape');
    await expect(about).toBeFocused();
    await page.getByRole('button', { name: 'How it works' }).click();
    await expect(page.getByRole('dialog', { name: 'How the color checker works' })).toBeVisible();
  });

  test('the settings stay in view while the results scroll, and scroll on their own in a low window', async ({ page }) => {
    for (const height of [900, 560]) {
      await page.setViewportSize({ width: 1440, height });
      await page.goto('/colors');
      await page.getByRole('heading', { name: 'What was checked' }).scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollTo(0, 1100));
      const save = page.getByRole('button', { name: 'Save for Create' });
      const card = page.getByRole('textbox', { name: 'Brand color' });
      await expect(card).toBeInViewport();
      // The card brings its last button into view while it stays where it is beside the results.
      await save.focus();
      await expect(save, `in a window ${height} px high`).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => window.scrollY)).toBeLessThan(1300);
    }
  });

  test('on a phone the recommendations come before saving, and the result of every check shows', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto('/colors');
    const field = page.getByRole('textbox', { name: 'Brand color' });
    await expect(async () => {
      await field.fill('#F5C542');
      await field.press('Enter');
      await expect(page.getByText('Your colors do not pass yet')).toBeVisible({ timeout: 1000 });
    }).toPass();
    const save = page.getByRole('button', { name: 'Save for Create' });
    await expect(save).toHaveCount(1);
    const way = page.getByText('Dark text on your color');
    expect((await way.boundingBox())!.y).toBeLessThan((await save.boundingBox())!.y);
    const row = page.getByRole('table', { name: 'Checked pairs by group' }).getByRole('row').nth(1);
    await row.scrollIntoViewIfNeeded();
    await expect(row.getByText('Passes')).toBeInViewport({ ratio: 1 });
  });

  test('contrast checker: the result is in view at once, its words stay whole, and no two controls share a name', async ({ page }) => {
    for (const [width, height] of [[1440, 900], [390, 844], [360, 780], [320, 780]]) {
      await page.setViewportSize({ width, height });
      await page.goto('/colors/contrast');
      await expect(page.getByText('7.59 : 1'), `${width} px`).toBeInViewport({ ratio: 1 });
      const title = page.getByText('Contrast ratio', { exact: true });
      expect(await title.evaluate((el) => el.getClientRects().length + (el.getBoundingClientRect().height > 1.5 * parseFloat(getComputedStyle(el).lineHeight) ? 1 : 0)), `${width} px`).toBe(1);
    }
    for (const name of ['Foreground', 'Background']) {
      await expect(page.getByRole('button', { name: `${name} color: choose a color` })).toHaveCount(1);
      await expect(page.getByRole('slider', { name: `${name} lightness` })).toHaveCount(1);
    }
  });
});

test('Create on the narrowest phone: the buttons show their words', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/create');
  for (const name of ['Customize', 'Get the code']) {
    const cut = await page.getByRole('button', { name }).evaluate((button) => [button, ...button.querySelectorAll('*')].some((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline'));
    expect(cut, name).toBe(false);
  }
});

/** The page around the frame outlives every preview: what a preview leaves behind there keeps the whole page in memory. */
test('Create lets go of the previews that were shown before', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await open(page);
  const session = await page.context().newCDPSession(page);
  const documents = async () => {
    await session.send('HeapProfiler.collectGarbage');
    return (await session.send('Memory.getDOMCounters')).documents;
  };
  const show = (path: string) =>
    page.locator('iframe').evaluate(
      (frame: HTMLIFrameElement, src) =>
        new Promise<void>((done) => {
          frame.addEventListener('load', () => done(), { once: true });
          frame.src = src;
        }),
      path,
    );
  await show('/docs/components/badge/preview');
  const before = await documents();
  for (const name of ['button', 'tag', 'link', 'note', 'key', 'avatar', 'divider', 'badge']) {
    await show(`/docs/components/${name}/preview`);
    await page.waitForTimeout(300);
  }
  await expect.poll(documents).toBeLessThanOrEqual(before + 3);
  // The preview that shows still follows the page.
  await choose(page, 'Brand color', 'Blue');
  await expect.poll(() => inPreview(page, '--medo-color-primary-600')).not.toBe(await onPage(page, '--medo-color-primary-600'));
});
