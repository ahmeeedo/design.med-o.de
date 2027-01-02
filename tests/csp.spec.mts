/**
 * The Content Security Policy of nginx.conf: scripts/serve-out.mjs sends it here as nginx does on the server, and no
 * page breaks it. A violation means that something loads from elsewhere or runs in a way the policy forbids: the
 * browser blocks it and says so in the console, also for a page in a frame. Allow it in nginx.conf only with a reason.
 */
import { expect, test, type Page } from '@playwright/test';

/** Everything the browser blocked because of the policy, in the page and in its frames. */
function watch(page: Page) {
  const blocked: string[] = [];
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) blocked.push(message.text());
  });
  return blocked;
}

test('every answer carries the policy, and nothing in it allows another site', async ({ request }) => {
  for (const path of ['/', '/create', '/docs/nope', '/pagefind/pagefind.js']) {
    const policy = (await request.get(path)).headers()['content-security-policy'];
    expect(policy, path).toContain("default-src 'self'");
    expect(policy, path).not.toMatch(/https?:|\*|'unsafe-eval'/);
  }
});

test('the policy is on: a script from another site is blocked', async ({ page }) => {
  const blocked = watch(page);
  await page.goto('/imprint');
  await page.evaluate(() => document.head.append(Object.assign(document.createElement('script'), { src: 'https://example.com/a.js' })));
  await expect.poll(() => blocked.length).toBeGreaterThan(0);
});

test('Home, Colors, a pattern with its screen and the screen alone', async ({ page }) => {
  const blocked = watch(page);
  for (const path of ['/', '/colors', '/colors/contrast', '/docs/patterns/orders', '/screens/orders', '/docs/nope']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('#main')).toBeVisible();
  }
  expect(blocked).toEqual([]);
});

test('Create with its preview, another component in it and the code', async ({ page }) => {
  const blocked = watch(page);
  await page.goto('/create');
  const preview = page.frameLocator('iframe');
  await expect(preview.locator('[data-preview]')).toBeVisible();
  await page.getByRole('button', { name: 'Shuffle' }).click();
  await page.getByRole('button', { name: 'Get the code' }).click();
  await expect(page.getByRole('dialog', { name: 'Your theme' })).toBeVisible();
  await expect(preview.getByRole('heading', { name: 'Revenue' })).toBeVisible();
  await page.goto('/docs/components/button/preview');
  await expect(page.locator('[data-preview]')).toBeVisible();
  expect(blocked).toEqual([]);
});

test('a component page: the search with its index, the code of an example and a picture from the computer', async ({ page }) => {
  const blocked = watch(page);
  await page.goto('/docs/components/upload');
  await page.getByRole('button', { name: 'Show code' }).first().click();
  await expect(page.locator('main pre').nth(1)).toBeVisible();
  // The smallest PNG there is: an example that shows a picture of the file reads it from the computer (blob:).
  const buffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  for (const input of await page.locator('main input[type="file"]').all()) await input.setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer }).catch(() => {});
  await page.keyboard.press('Control+k');
  await page.getByRole('searchbox', { name: 'Search the docs' }).fill('install');
  // A section of a page comes from the index only, which runs as WebAssembly.
  await expect(page.getByRole('option').filter({ hasText: 'Install the packages' }).first()).toBeVisible();
  expect(blocked).toEqual([]);
});
