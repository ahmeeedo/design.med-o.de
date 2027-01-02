/**
 * The keyboard path through the site shell, at desktop (1440) and phone (390) width: skip link, header, search and
 * the mobile menu. Two docs layout steps run at their own width: "On this page" as a disclosure (1024) and the docs
 * Drawer behind the Menu button above the page (768). Elements are found by role and accessible name, as a screen reader user meets them, so a renamed
 * or hidden control fails here.
 * Each test waits for hydration first: before it, the static HTML has no key handlers, and a key press would be lost.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
/** An iPhone in landscape: with viewport-fit=cover the page is as wide as the whole screen. */
const PHONE_LANDSCAPE = { width: 852, height: 350 };
const LAPTOP = { width: 1024, height: 768 };
const TABLET = { width: 768, height: 1024 };
const DOCS_PAGE = '/docs/overview/introduction';

/** Opens a page and waits until React has hydrated the header (React adds its fiber key to hydrated elements). */
async function open(page: Page, url: string) {
  await page.goto(url);
  await page.waitForFunction(() => {
    const header = document.querySelector('header');
    return !!header && Object.keys(header).some((key) => key.startsWith('__reactFiber'));
  });
}

/** Presses Tab once per expected element and checks that focus lands on each, in this order. */
async function expectTabOrder(page: Page, stops: Locator[]) {
  for (const stop of stops) {
    await page.keyboard.press('Tab');
    await expect(stop, `Tab should reach ${stop}`).toBeFocused();
  }
}

const skipLink = (page: Page) => page.getByRole('link', { name: 'Skip to content' });
/** A control in the site header (the footer has the legal links only). */
const inHeader = (page: Page, role: 'link' | 'button', name: string) =>
  page.getByRole('banner').getByRole(role, { name, exact: true });
/** The Theme Switch of the library in the header: a select that says the choice beside its icon (“System”). */
const themeSwitch = (page: Page) => page.getByRole('banner').getByRole('button', { name: /Appearance$/ });
/** The bar at the bottom of a phone: Menu, Search and, on docs pages, On this page. */
const bar = (page: Page) => page.getByRole('navigation', { name: 'Quick access' });
const inBar = (page: Page, name: string) => bar(page).getByRole('button', { name, exact: true });
const searchDialog = (page: Page) => page.getByRole('dialog', { name: 'Search the docs' });
/** The desktop trigger is the field-like button “Search…”; on phones it is the icon button “Search”. */
const searchTrigger = (page: Page, width: 'desktop' | 'phone') => inHeader(page, 'button', width === 'desktop' ? 'Search…' : 'Search');

/**
 * Search results in the order the dialog shows them. Result ids end in "result:<path>" (site-search.tsx), which gives
 * the page each result opens. Focus stays in the search field, which points to the active option with
 * aria-activedescendant; typing makes the first result active, and the arrow keys move from there.
 */
const searchResults = (page: Page) => searchDialog(page).locator('[role="option"][id*="-option-result:"]');
const RESULT_ID = '-option-result:';
const pathOf = (id: string) => id.slice(id.indexOf(RESULT_ID) + RESULT_ID.length);

async function expectActiveOption(page: Page, id: string) {
  await expect(searchDialog(page).getByRole('searchbox')).toHaveAttribute('aria-activedescendant', id);
}

test.describe('desktop', () => {
  test.use({ viewport: DESKTOP });

  test('skip link is the first stop and moves focus to the main content', async ({ page }) => {
    await open(page, '/');
    await expectTabOrder(page, [skipLink(page)]);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
  });

  test('Tab reaches every header control in order', async ({ page }) => {
    await open(page, '/');
    await expectTabOrder(page, [
      skipLink(page),
      inHeader(page, 'link', 'med.o Design System home'),
      inHeader(page, 'link', 'Docs'),
      inHeader(page, 'link', 'Create'),
      inHeader(page, 'link', 'Colors'),
      searchTrigger(page, 'desktop'),
      inHeader(page, 'link', 'Give feedback (opens in a new tab)'),
      themeSwitch(page),
      inHeader(page, 'button', 'Resources'),
    ]);
  });

  test('the theme switch in the header switches the theme on every page', async ({ page }) => {
    await open(page, '/imprint');
    const theme = themeSwitch(page);
    await theme.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('option', { name: 'Dark' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(theme).toHaveAccessibleName('Dark Appearance');
  });

  test('the header controls keep their size and never overlap, at every width', async ({ page }) => {
    await open(page, '/docs/components');
    for (const width of [768, 1023, 1024, 1279, 1280, 1440, 1535, 1536, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const boxes = await page.getByRole('banner').locator('a:visible, button:visible').evaluateAll((controls) =>
        controls.map((control) => control.getBoundingClientRect()).map(({ left, right }) => ({ left, right })).sort((a, b) => a.left - b.left),
      );
      for (const [index, box] of boxes.entries()) {
        expect(box.right - box.left, `width of control ${index} at ${width} px`).toBeGreaterThanOrEqual(40);
        if (index) expect(box.left, `control ${index} at ${width} px`).toBeGreaterThanOrEqual(boxes[index - 1].right);
      }
    }
  });

  test('Give feedback opens a new tab safely', async ({ page }) => {
    await open(page, '/');
    const feedback = inHeader(page, 'link', 'Give feedback (opens in a new tab)');
    await expect(feedback).toHaveAttribute('target', '_blank');
    await expect(feedback).toHaveAttribute('rel', /\bnoopener\b/);
    await expect(feedback).toHaveAttribute('href', 'https://github.com/ahmeeedo/design.med-o.de/issues/new');
  });

  test('resources popover opens with Enter and Esc returns focus to its button', async ({ page }) => {
    await open(page, '/');
    const button = inHeader(page, 'button', 'Resources');
    await button.focus();
    await page.keyboard.press('Enter');
    const popover = page.getByRole('dialog', { name: 'Resources' });
    await expect(popover).toBeVisible();
    await expect(popover.getByRole('link', { name: /Storybook/ })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(popover).toBeHidden();
    await expect(button).toBeFocused();
  });

  test('the theme switch opens with the arrow keys, marks the choice, keeps it under the key of the site and gives the focus back', async ({ page }) => {
    await open(page, '/');
    const theme = themeSwitch(page);
    await theme.focus();
    await page.keyboard.press('ArrowDown');
    const menu = page.getByRole('listbox');
    const item = (name: string) => menu.getByRole('option', { name });
    await expect(item('System')).toHaveAttribute('aria-selected', 'true');
    await expect(item('System')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(menu).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(theme).toBeFocused();
    await expect(theme).toHaveAccessibleName('Light Appearance');
    // The key is the one the site has always used, so people who chose before keep their theme.
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');
    await theme.click();
    await expect(item('Light')).toHaveAttribute('aria-selected', 'true');
    await item('System').click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme');
    expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull();
  });

  // QuickSearch listens for both, so either modifier opens the search on every platform.
  for (const shortcut of ['Control+K', 'Meta+K']) {
    test(`${shortcut} opens the search and Esc returns focus`, async ({ page }) => {
      await open(page, '/');
      const docs = inHeader(page, 'link', 'Docs');
      await docs.focus();
      await page.keyboard.press(shortcut);
      await expect(searchDialog(page)).toBeVisible();
      await expect(page.getByRole('searchbox', { name: 'Search the docs' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(searchDialog(page)).toBeHidden();
      await expect(docs).toBeFocused();
    });
  }

  test('search finds a page and Enter opens it', async ({ page }) => {
    await open(page, '/');
    const button = searchTrigger(page, 'desktop');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(searchDialog(page)).toBeVisible();
    // A word on several pages, so there are at least two results. Which page ranks first changes with the content,
    // so the test reads the order from the dialog instead of naming pages.
    await page.keyboard.type('install');
    const results = searchResults(page);
    await expect(results.nth(1)).toBeVisible();
    const first = (await results.nth(0).getAttribute('id'))!;
    const second = (await results.nth(1).getAttribute('id'))!;
    await expectActiveOption(page, first);
    await page.keyboard.press('ArrowDown');
    await expectActiveOption(page, second);
    await page.keyboard.press('ArrowUp');
    await expectActiveOption(page, first);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(pathOf(first));
  });

  // Quick search is a modal: Esc closes it at once, also with text in the field (patterns/search, "Esc in Quick search").
  test('Esc closes a filled search and returns focus to the button', async ({ page }) => {
    await open(page, '/');
    const button = searchTrigger(page, 'desktop');
    await button.focus();
    await page.keyboard.press('Enter');
    const field = page.getByRole('searchbox', { name: 'Search the docs' });
    await expect(field).toBeFocused();
    await page.keyboard.type('install');
    await expect(field).toHaveValue('install');
    await page.keyboard.press('Escape');
    await expect(searchDialog(page)).toBeHidden();
    await expect(button).toBeFocused();
  });
});

test.describe('changelog', () => {
  test.use({ viewport: DESKTOP });

  // Filters by keyboard alone, and the filter survives a reload because it lives in the URL.
  test('search and type filter work by keyboard and survive a reload', async ({ page }) => {
    await open(page, '/docs/overview/changelog');
    const search = page.getByRole('searchbox', { name: 'Search changes' });
    // open() waits for the header; the filters hydrate later, and keys typed before that are lost.
    await expect.poll(() => search.evaluate((el) => Object.keys(el).some((key) => key.startsWith('__reactFiber')))).toBe(true);
    await search.focus();
    await page.keyboard.type('dialog');
    await expect(page).toHaveURL(/[?&]q=dialog/);
    const type = page.getByRole('grid', { name: 'Type' });
    await type.getByRole('row', { name: 'All' }).focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    await expect(page).toHaveURL(/[?&]type=fixed/);
    const count = page.getByRole('main').getByRole('status').filter({ hasText: /change/ });
    const filtered = await count.textContent();
    // Opening the same URL again is the reload: the filter comes back from the query.
    const url = new URL(page.url());
    await open(page, url.pathname + url.search);
    await expect(search).toHaveValue('dialog');
    await expect(type.getByRole('row', { name: 'Fixed' })).toHaveAttribute('aria-selected', 'true');
    await expect(count).toHaveText(filtered ?? '');
  });

  // The page holds the newest releases only: a search reaches the older ones, and an old address goes on to their page.
  test('the search finds older releases, and their old address leads to them', async ({ page }) => {
    await open(page, '/docs/overview/changelog?q=carousel');
    await expect(page.getByRole('main').getByRole('status').filter({ hasText: /change/ })).toHaveText(/\d+ changes in \d+ releases/);
    await expect.poll(() => page.locator('main section > div > h2').count()).toBeGreaterThan(5);
    await page.goto('/docs/overview/changelog#v0-12-0');
    await expect(page).toHaveURL(/older-releases#v0-12-0$/);
  });
});

test.describe('theme', () => {
  test('an unknown docs address keeps the chosen theme', async ({ page }) => {
    await open(page, '/');
    await page.evaluate(() => localStorage.setItem('theme', 'dark'));
    await page.goto('/docs/does-not-exist');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('a printed page is Light, and the chosen theme comes back after printing', async ({ page }) => {
    await open(page, '/');
    await page.evaluate(() => localStorage.setItem('theme', 'dark'));
    await open(page, '/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});

test.describe('phone', () => {
  test.use({ viewport: PHONE });

  test('skip link is the first stop and moves focus to the main content', async ({ page }) => {
    await open(page, '/');
    await expectTabOrder(page, [skipLink(page)]);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
  });

  test('Tab reaches the logo and the theme switch, then the bar with Menu and Search', async ({ page }) => {
    await open(page, '/');
    // On a phone a select opens the list of the device.
    const theme = page.getByRole('banner').getByRole('combobox', { name: 'Appearance' });
    await expectTabOrder(page, [skipLink(page), inHeader(page, 'link', 'med.o Design System home'), theme, inBar(page, 'Menu'), inBar(page, 'Search')]);
    await theme.selectOption('Dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(themeSwitch(page)).toHaveText('Dark');
    // Outside the docs there are no sections to open, so the bar has two entries; the header has no menu button.
    await expect(bar(page).getByRole('button')).toHaveCount(2);
    await expect(inHeader(page, 'button', 'Menu')).toHaveCount(0);
  });

  test('the bar opens the search', async ({ page }) => {
    await open(page, '/');
    await inBar(page, 'Search').click();
    await expect(searchDialog(page)).toBeVisible();
  });

  test('the bar leaves while the page scrolls down and returns when it scrolls up', async ({ page }) => {
    await open(page, DOCS_PAGE);
    await expect(bar(page)).toBeInViewport();
    // open() waits for the header; the bar listens a moment later, and a scroll before that is lost. People scroll on.
    await expect(async () => {
      await page.mouse.wheel(0, 300);
      await expect(bar(page)).toHaveAttribute('data-hidden', '', { timeout: 500 });
    }).toPass();
    await expect(bar(page)).not.toBeInViewport();
    await page.mouse.wheel(0, -100);
    await expect(bar(page)).not.toHaveAttribute('data-hidden', '');
    await expect(bar(page)).toBeInViewport();
  });

  test('"On this page" opens the sections in a sheet and a link moves focus to its section', async ({ page }) => {
    await open(page, DOCS_PAGE);
    // The disclosure under the hero is for wider screens; here the bar has the sections.
    await expect(page.getByRole('main').getByRole('button', { name: 'On this page' })).toBeHidden();
    await inBar(page, 'On this page').click();
    const sheet = page.getByRole('dialog', { name: 'On this page' });
    await expect(sheet).toBeVisible();
    await sheet.getByRole('link', { name: 'Give feedback' }).click();
    await expect(sheet).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Give feedback', level: 2 })).toBeFocused();
  });

  test('Control+K opens the search and Esc closes it', async ({ page }) => {
    await open(page, '/');
    await page.keyboard.press('Control+K');
    await expect(searchDialog(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(searchDialog(page)).toBeHidden();
  });

  test('with a term in the filter the menu shows only the matches', async ({ page }) => {
    await open(page, DOCS_PAGE);
    await inBar(page, 'Menu').click();
    const menu = page.getByRole('dialog', { name: 'Menu' });
    const field = menu.getByRole('searchbox', { name: 'Filter this menu' });
    await field.fill('badge');
    await expect(menu.getByRole('link', { name: 'Create' })).toBeHidden();
    await expect(menu.getByRole('radio', { name: 'Resources' })).toBeHidden();
    await expect(menu.getByRole('link', { name: 'Badge' })).toBeVisible();
    await field.fill('');
    await expect(menu.getByRole('link', { name: 'Create' })).toBeVisible();
  });

  for (const how of ['Escape', 'Close'] as const) {
    test(`menu opens with Enter and ${how} returns focus to the menu button`, async ({ page }) => {
      await open(page, '/docs/overview/introduction');
      const button = inBar(page, 'Menu');
      await button.focus();
      await page.keyboard.press('Enter');
      const menu = page.getByRole('dialog', { name: 'Menu' });
      await expect(menu).toBeVisible();
      // What the menu held before: the page links, the docs tree and Give feedback.
      await expect(menu.getByRole('link', { name: 'Create' })).toBeVisible();
      await expect(menu.getByRole('searchbox', { name: 'Filter this menu' })).toBeVisible();
      await expect(menu.getByRole('link', { name: /Give feedback/ })).toBeVisible();
      if (how === 'Escape') await page.keyboard.press('Escape');
      else await menu.getByRole('button', { name: 'Close' }).press('Enter');
      await expect(menu).toBeHidden();
      await expect(button).toBeFocused();
    });
  }
});

test.describe('laptop', () => {
  test.use({ viewport: LAPTOP });

  test('"On this page" opens with Enter and a link moves focus to its section', async ({ page }) => {
    await open(page, DOCS_PAGE);
    const toggle = page.getByRole('main').getByRole('button', { name: 'On this page' });
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const feedback = page.getByRole('navigation', { name: 'On this page' }).getByRole('link', { name: 'Give feedback' });
    await feedback.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('heading', { name: 'Give feedback', level: 2 })).toBeFocused();
  });
});

test.describe('tablet', () => {
  test.use({ viewport: TABLET });

  test('docs drawer opens with Enter, Esc closes it and returns focus to the Menu button', async ({ page }) => {
    await open(page, DOCS_PAGE);
    const button = page.getByRole('main').getByRole('button', { name: 'Menu' });
    await button.focus();
    await page.keyboard.press('Enter');
    const drawer = page.getByRole('dialog', { name: 'Docs' });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole('searchbox', { name: 'Filter this menu' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(button).toBeFocused();
  });
});

test.describe('phone in landscape', () => {
  // isMobile makes the pointer coarse, which tells the phone from a low window on a desktop.
  test.use({ viewport: PHONE_LANDSCAPE, isMobile: true, hasTouch: true });

  test('the bar stays, leaves while the page scrolls down and returns when it scrolls up', async ({ page }) => {
    await open(page, DOCS_PAGE);
    await expect(bar(page)).toBeInViewport();
    // The bar has the menu, the search and the sections, so nothing on the page repeats them.
    await expect(inHeader(page, 'button', 'Search')).toBeHidden();
    await expect(page.getByRole('main').getByRole('button', { name: /^(Menu|On this page)$/ })).toHaveCount(0);
    await expect(async () => {
      await page.mouse.wheel(0, 300);
      await expect(bar(page)).toHaveAttribute('data-hidden', '', { timeout: 500 });
    }).toPass();
    await expect(bar(page)).not.toBeInViewport();
    await page.mouse.wheel(0, -100);
    await expect(bar(page)).not.toHaveAttribute('data-hidden', '');
    await expect(bar(page)).toBeInViewport();
    await inBar(page, 'Menu').click();
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
  });

  test('fields have text of 16 px, so the iPhone does not zoom', async ({ page }) => {
    await open(page, '/docs/components/text-field');
    const sizes = await page.getByRole('main').locator('.medo-input input, textarea').evaluateAll((fields) => fields.map((field) => parseFloat(getComputedStyle(field).fontSize)));
    expect(sizes.length).toBeGreaterThan(0);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(16);
  });
});

test.describe('docs sidebar groups', () => {
  test.use({ viewport: DESKTOP });

  test('the components stand in seven groups that open; the filter hides a group without a match', async ({ page }) => {
    await open(page, '/docs/components/button');
    const tree = page.getByRole('navigation', { name: 'Docs' });
    const group = (name: string) => tree.getByRole('button', { name, exact: true });
    // Only the group of the current page is open, so the tree shows seven rows and five pages.
    for (const name of ['Layout', 'Actions', 'Forms', 'Overlays', 'Feedback', 'Navigation', 'Data display']) {
      await expect(group(name)).toHaveAttribute('aria-expanded', String(name === 'Actions'));
    }
    await expect(tree.getByRole('link', { name: /^(Button|Icon Button|Link|Menu|Toggle Button)/ })).toHaveText([/^Button/, /^Icon Button/, /^Link/, /^Menu/, /^Toggle Button/]);
    await expect(tree.getByRole('link', { name: /^Checkbox/ })).toHaveCount(0);
    await group('Forms').click();
    await expect(tree.getByRole('link', { name: /^Checkbox/ })).toBeVisible();
    // "tab": Tabs and Table, each in its group, which opens; the other groups are gone.
    await tree.getByRole('searchbox', { name: 'Filter this menu' }).fill('tab');
    await expect(group('Navigation')).toHaveAttribute('aria-expanded', 'true');
    await expect(group('Data display')).toHaveAttribute('aria-expanded', 'true');
    await expect(group('Actions')).toHaveCount(0);
    await expect(tree.getByRole('link', { name: /^Tabs/ })).toBeVisible();
    await expect(tree.getByRole('link', { name: /^Table/ })).toBeVisible();
    await expect(tree.getByRole('link', { name: /^Button/ })).toHaveCount(0);
  });
});

test.describe('page tabs', () => {
  test.use({ viewport: DESKTOP });

  test('the marker slides to the chosen tab instead of jumping', async ({ page }) => {
    await open(page, '/docs/components/accordion');
    const left = () => page.locator('.medo-tab__thumb').evaluate((thumb) => Math.round(thumb.getBoundingClientRect().left));
    const from = await left();
    // Every tab is a page of its own, so the tab list is built anew: note where the marker is in each frame.
    await page.evaluate(() => {
      const seen: number[] = [];
      (window as unknown as { seen: number[] }).seen = seen;
      const start = performance.now();
      const frame = () => {
        const thumb = document.querySelector('.medo-tab__thumb');
        if (thumb) seen.push(Math.round(thumb.getBoundingClientRect().left));
        if (performance.now() - start < 1500) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    await page.getByRole('tab', { name: 'Styling' }).click();
    await page.waitForURL('**/docs/components/accordion/styling');
    await page.waitForTimeout(1600);
    const to = await left();
    expect(to).toBeGreaterThan(from);
    const between = new Set((await page.evaluate(() => (window as unknown as { seen: number[] }).seen)).filter((x) => x > from + 1 && x < to - 1));
    expect(between.size, 'positions between the two tabs').toBeGreaterThan(3);
    // It ends on the chosen tab.
    const tab = await page.getByRole('tab', { name: 'Styling' }).evaluate((el) => Math.round(el.getBoundingClientRect().left));
    expect(Math.abs(to - tab)).toBeLessThanOrEqual(1);
  });
});

test.describe('moving through the docs', () => {
  test.use({ viewport: DESKTOP });

  test('the focus follows: to the title of a new page, to the tab after a change of the tab', async ({ page }) => {
    await open(page, '/docs/components/table');
    const tree = page.getByRole('navigation', { name: 'Docs', exact: true });
    await tree.getByRole('link', { name: /^Card/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Card' })).toBeFocused();
    // A tab is a part of the page: the page stays where it is, and so does the focus.
    // Not with the wheel: the pointer still stands on the sidebar, which scrolls on its own.
    await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(120);
    await page.getByRole('tab', { name: 'Code' }).click();
    await page.waitForURL('**/docs/components/card/code');
    await expect(page.getByRole('tab', { name: 'Code' })).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(120);
    // A page with pictures of open dialogs is no page with an open dialog.
    await tree.getByRole('button', { name: 'Overlays' }).click();
    await tree.getByRole('link', { name: /^Dialog/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Dialog' })).toBeFocused();
  });

  test('the sidebar shows the current page and keeps its place', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 600 });
    await open(page, '/docs/components/table');
    const tree = page.getByRole('navigation', { name: 'Docs', exact: true });
    // A direct load brings the page into view, far down in the tree.
    await expect(tree.locator('[aria-current="page"]')).toBeInViewport();
    const position = () =>
      tree.evaluate((element) => {
        let box: HTMLElement | null = element as HTMLElement;
        while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
        return box!.scrollTop;
      });
    const before = await position();
    expect(before).toBeGreaterThan(100);
    await tree.getByRole('link', { name: /^List View/ }).click();
    await page.waitForURL('**/list-view');
    await expect(page.getByRole('heading', { level: 1, name: 'List View' })).toBeFocused();
    expect(await position()).toBe(before);
  });
});

test.describe('search results', () => {
  test.use({ viewport: DESKTOP });

  /** Types a query and returns the page of each result, in order. */
  async function results(page: Page, query: string) {
    await searchDialog(page).getByRole('searchbox').fill(query);
    await expect(searchDialog(page).locator('[aria-busy="true"]')).toHaveCount(0);
    await page.waitForTimeout(500);
    return (await searchResults(page).evaluateAll((options) => options.map((option) => option.id))).map(pathOf);
  }

  test('other names lead to the component, one result per page, and a nonsense word finds nothing', async ({ page }) => {
    await open(page, '/');
    await page.keyboard.press('Control+k');
    const dropdown = await results(page, 'dropdown');
    expect(dropdown.slice(0, 3)).toEqual(expect.arrayContaining(['/docs/components/menu', '/docs/components/select']));
    expect((await results(page, 'modal'))[0]).toBe('/docs/components/dialog');
    expect((await results(page, 'snackbar'))[0]).toBe('/docs/components/toast');
    // The section with the word in its title, not the top of the page.
    expect((await results(page, 'install'))[0]).toBe('/docs/overview/getting-started#install-the-packages');
    const button = await results(page, 'button');
    expect(button[0]).toBe('/docs/components/button');
    const pages = button.map((path) => path.split('#')[0].split('/').slice(0, 4).join('/'));
    expect(new Set(pages).size).toBe(pages.length);
    expect(await results(page, 'xyzqwv')).toEqual([]);
    await expect(searchDialog(page).getByText('No results for “xyzqwv”')).toBeVisible();
  });

  test('a part of a word marks the title without tearing it, and the text describes the page, not its code', async ({ page }) => {
    await open(page, '/');
    await page.keyboard.press('Control+k');
    await results(page, 'butt');
    const first = searchResults(page).first();
    await expect(first).toContainText('Button');
    await expect(first).toContainText('Starts an action or leads to the next important step');
    // The marked part and the rest of the word touch.
    const gap = await first.evaluate((option) => {
      const box = (text: Node) => {
        const range = document.createRange();
        range.selectNodeContents(text);
        return range.getBoundingClientRect();
      };
      const walker = document.createTreeWalker(option, NodeFilter.SHOW_TEXT);
      const texts: Node[] = [];
      while (texts.length < 2 && walker.nextNode()) texts.push(walker.currentNode);
      return { words: texts.map((text) => text.textContent), px: box(texts[1]).left - box(texts[0]).right };
    });
    expect(gap.words).toEqual(['Butt', 'on']);
    expect(Math.abs(gap.px)).toBeLessThan(1);
    for (const text of await searchResults(page).allTextContents()) expect(text).not.toMatch(/import \{|Show code/);
  });

  test('a result opens at its section, with the focus there', async ({ page }) => {
    await open(page, '/');
    await page.keyboard.press('Control+k');
    await results(page, 'install');
    await page.keyboard.press('Enter');
    await page.waitForURL('**/docs/overview/getting-started#install-the-packages');
    await expect(page.locator('#install-the-packages')).toBeFocused();
    await expect(page.locator('#install-the-packages')).toBeInViewport();
  });

  // The search is a script of its own, and the first time it takes a moment: what is typed meanwhile waits for the field.
  test('the first letters are not lost while the search opens for the first time', async ({ page }) => {
    await page.route('**/_next/static/chunks/**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 150));
      await route.continue();
    });
    await open(page, '/');
    await page.keyboard.press('Control+k');
    await page.keyboard.type('toxoltip', { delay: 20 });
    await expect(page.getByRole('searchbox', { name: 'Search the docs' })).toBeFocused();
    await expect(page.getByRole('searchbox', { name: 'Search the docs' })).toHaveValue('toxoltip');
    for (let i = 0; i < 6; i++) await page.keyboard.press('Backspace');
    await page.keyboard.type('oltip');
    await expect(searchResults(page).first()).toContainText('Tooltip');
    await expectActiveOption(page, (await searchResults(page).first().getAttribute('id'))!);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/docs/components/tooltip');
  });

  test('a slip of the finger finds the page, and a word that only looks like a name keeps its results', async ({ page }) => {
    await open(page, '/');
    await page.keyboard.press('Control+k');
    expect((await results(page, 'buton'))[0]).toBe('/docs/components/button');
    expect((await results(page, 'color cheker'))[0]).toBe('/colors');
  });

  test('the tools of the site are found by their names and by what people want to do, each once', async ({ page }) => {
    await open(page, '/');
    await page.keyboard.press('Control+k');
    expect((await results(page, 'create'))[0]).toBe('/create');
    expect((await results(page, 'color checker'))[0]).toBe('/colors');
    expect((await results(page, 'contrast checker'))[0]).toBe('/colors/contrast');
    for (const query of ['theme', 'brand color', 'my color']) expect(await results(page, query), query).toEqual(expect.arrayContaining(['/create', '/colors']));
    expect(await results(page, 'contrast')).toEqual(expect.arrayContaining(['/colors', '/colors/contrast']));
    for (const query of ['color checker', 'contrast', 'theme']) {
      await results(page, query);
      const texts = await searchResults(page).allTextContents();
      expect(new Set(texts).size, query).toBe(texts.length);
    }
  });

  test('the browser’s Back closes the search, and it opens empty again', async ({ page }) => {
    await open(page, '/docs/components/button');
    await inHeader(page, 'link', 'Colors').click();
    await page.waitForURL('/colors');
    await page.keyboard.press('Control+k');
    await results(page, 'button');
    await page.goBack();
    await page.waitForURL('/docs/components/button');
    await expect(searchDialog(page)).toBeHidden();
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('searchbox', { name: 'Search the docs' })).toHaveValue('');
  });
});

/* A page that stays open while a new release goes online: the scripts it has not loaded yet are gone from the server. */
test.describe('an open page after a release', () => {
  /** Every script the HTML of the page does not name is gone, until `back()` or, with `untilReload`, the next load. */
  async function release(page: Page, path: string, { untilReload }: { untilReload: boolean }) {
    const html = await (await page.request.get(path)).text();
    let gone = true;
    let loads = 0;
    await page.route('**/_next/static/chunks/**', (route) => (gone && !html.includes(new URL(route.request().url()).pathname) ? route.fulfill({ status: 404, body: '' }) : route.continue()));
    page.on('load', () => {
      loads += 1;
      if (untilReload && loads === 2) gone = false;
    });
    return { loads: () => loads };
  }

  for (const name of ['Menu', 'Search']) {
    test(`${name} loads the page again once, and then it opens`, async ({ page }) => {
      await page.setViewportSize(PHONE);
      const { loads } = await release(page, '/colors', { untilReload: true });
      await open(page, '/colors');
      const button = page.getByRole('navigation', { name: 'Quick access' }).getByRole('button', { name });
      await button.click();
      await expect.poll(loads).toBe(2);
      await expect(page.getByRole('heading', { name: 'Color checker', level: 1 })).toBeVisible();
      await expect.poll(() => button.evaluate((el) => Object.keys(el).some((key) => key.startsWith('__reactFiber')))).toBe(true);
      await button.click();
      await expect(page.getByRole('dialog')).toBeVisible();
    });
  }

  test('when loading again does not help, the page stays as it is and does not load in a loop', async ({ page }) => {
    await page.setViewportSize(PHONE);
    const { loads } = await release(page, '/colors', { untilReload: false });
    await open(page, '/colors');
    const button = page.getByRole('navigation', { name: 'Quick access' }).getByRole('button', { name: 'Menu' });
    await button.click();
    await expect.poll(loads).toBe(2);
    await expect.poll(() => button.evaluate((el) => Object.keys(el).some((key) => key.startsWith('__reactFiber')))).toBe(true);
    await button.click();
    await page.waitForTimeout(1000);
    expect(loads()).toBe(2);
    await expect(page.getByRole('heading', { name: 'Color checker', level: 1 })).toBeVisible();
  });

  // The examples of Home are a script of their own, which the page cannot do without.
  test('a part of a page that stays away gives the error page of the site, below its header', async ({ page }) => {
    const { loads } = await release(page, '/', { untilReload: false });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'This page did not load' })).toBeVisible();
    expect(loads()).toBe(2);
    await expect(inHeader(page, 'link', 'Docs')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Load again' })).toBeVisible();
  });
});
