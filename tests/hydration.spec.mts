/**
 * Hydration on every page of the static export, at desktop (1440) and phone (390) width: React must take over the
 * server HTML without a mismatch. A mismatch makes React throw the server HTML away and render the page again in the
 * browser – the page jumps, and invalid HTML (a block inside a <p>) looks different without JavaScript. Production
 * builds only log the error code (#418, #423, #425), so the test watches the console and uncaught errors for those
 * codes and for the readable texts of a development build. Runs in the a11y job (npm run test:a11y).
 * On the phone every page also has to keep the rules of Foundations, Mobile, at 390 and 320 px.
 * Pages come from out/ (scripts/out-files.mjs), so a new page is tested without changing this file.
 */
import { expect, test, type Page } from '@playwright/test';
import { listPages, pageUrl } from '../scripts/out-files.mjs';

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  phone: { width: 390, height: 844 },
};

/** React's hydration errors: the minified codes of production builds and the readable texts of development builds. */
const HYDRATION_ERROR = /Minified React error #(418|423|425)\b|Hydration failed|did not match|hydration mismatch/i;

/** What breaks a rule for phones: sideways scrolling, a field the iPhone zooms into, a cut number, and small targets. */
const phoneProblems = (page: Page) =>
  page.evaluate(() => {
    const problems: string[] = [];
    const seen = (el: Element) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !el.closest('[inert], [aria-hidden="true"]');
    const name = (el: Element) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} "${(el.textContent ?? '').trim().slice(0, 30)}"`;

    const wider = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    if (wider > 0) problems.push(`the page scrolls sideways by ${wider} px`);

    for (const field of document.querySelectorAll('input:not([type=checkbox], [type=radio], [type=range], [type=file], [type=hidden]), textarea, select')) {
      if (seen(field) && parseFloat(getComputedStyle(field).fontSize) < 16) problems.push(`${name(field)} has text below 16 px`);
    }
    // The number between minus and plus has no room to scroll: all of it shows.
    for (const field of document.querySelectorAll('.medo-number-field__row input')) {
      if (seen(field) && (field.clientWidth < 28 || field.scrollWidth > field.clientWidth)) problems.push('the number between minus and plus is cut off');
    }

    // The touch area can be larger than what shows: the components draw it with a pseudo-element. Links in a sentence are
    // free (WCAG 2.5.8), and the skip link only shows for the keyboard.
    for (const target of document.querySelectorAll('button, a[href], [role=tab], [role=option]')) {
      if (!seen(target) || target.matches('.medo-skip-link, .medo-visually-hidden *, button[tabindex="-1"]:not([class])') || getComputedStyle(target).display === 'inline') continue;
      const areas = ['::before', '::after'].map((part) => getComputedStyle(target, part)).filter((style) => style.position === 'absolute' && style.content !== 'none');
      const height = Math.max(target.getBoundingClientRect().height, ...areas.map((style) => parseFloat(style.height) || 0));
      // 40 px: a control that keeps its size in a header. Everything else has 44.
      if (height && height < (target.closest('.medo-keep-size') ? 38 : 43.5)) problems.push(`${name(target)} is only ${Math.round(height)} px high for a finger`);
    }
    return [...new Set(problems)];
  });

for (const [device, viewport] of Object.entries(VIEWPORTS)) {
  test.describe(device, () => {
    test.use({ viewport });

    for (const file of listPages()) {
      const url = pageUrl(file);

      test(`${url} hydrates without a mismatch${device === 'phone' ? ' and keeps the rules for phones' : ''}`, async ({ page }) => {
        const errors: string[] = [];
        page.on('console', (message) => {
          if (message.type() === 'error' && HYDRATION_ERROR.test(message.text())) errors.push(message.text());
        });
        page.on('pageerror', (error) => {
          if (HYDRATION_ERROR.test(String(error))) errors.push(String(error));
        });

        await page.goto(url);
        // Hydrated: React adds its fiber key to hydrated elements. Then wait until nothing loads any more, so content
        // that hydrates later (Suspense) has run too.
        await page.waitForFunction(() => {
          const header = document.querySelector('header, main');
          return !!header && Object.keys(header).some((key) => key.startsWith('__reactFiber'));
        });
        await page.waitForLoadState('networkidle');

        expect(errors, `${url} (${file}) at ${viewport.width}px logged a hydration error`).toEqual([]);

        if (device !== 'phone') return;
        for (const width of [390, 320]) {
          await page.setViewportSize({ width, height: viewport.height });
          expect(await phoneProblems(page), `${url} at ${width} px breaks a rule of Foundations, Mobile`).toEqual([]);
        }
      });
    }
  });
}

/* There is one 404.html for every unknown address, built without knowing any: what it shows must not depend on the address. */
for (const url of ['/nope', '/docs/nope', '/docs/components/nope', '/docs/components/nope/preview', '/screens/nope', '/colors/nope']) {
  test(`${url}, a page that does not exist, hydrates without a mismatch`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => void (message.type() === 'error' && HYDRATION_ERROR.test(message.text()) && errors.push(message.text())));
    page.on('pageerror', (error) => void errors.push(String(error)));
    await page.goto(url);
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
    await expect(page.locator('header').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}
