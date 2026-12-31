/**
 * Patterns: the working example at the top of every pattern page does what the text above it promises. Each test follows
 * that text, so a changed example or a changed sentence fails here.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';

/** Presses until something happens: an example is in the HTML before it listens, so the first press can come too early. */
async function pressUntil(button: Locator, result: Locator) {
  await expect(async () => {
    if (!(await result.isVisible())) await button.click();
    await expect(result).toBeVisible({ timeout: 1000 });
  }).toPass();
}

/** The section with the example. The tables below it quote the same texts. */
const example = (page: Page) => page.locator('main section.medo-prose').first();
const button = (page: Page, name: string) => example(page).getByRole('button', { name, exact: true });
const toastWith = (page: Page, text: string) => page.locator('.medo-toast', { hasText: text });

test('Delete: the example deletes with Undo, asks for a shared file and hands out its code', async ({ page }) => {
  await page.goto('/docs/patterns/delete');
  const files = page.getByRole('grid', { name: 'Files' });
  const remove = async (name: string) => {
    const item = page.getByRole('menuitem', { name: /^Delete/ });
    await pressUntil(files.getByRole('button', { name: `More actions for ${name}` }), item);
    await item.click();
  };
  await remove('Q3-Report.pdf');
  await expect(files.getByRole('row', { name: 'Q3-Report.pdf' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  // Back in its old place, the first one.
  await expect(files.getByRole('row').first()).toHaveAccessibleName(/Q3-Report\.pdf/);
  await remove('Budget-2027.xlsx');
  const question = page.getByRole('alertdialog', { name: 'Delete Budget-2027.xlsx?' });
  await expect(question.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await question.getByRole('button', { name: 'Delete' }).click();
  await expect(question).toBeHidden();
  await expect(files.getByRole('row')).toHaveCount(3);
  await page.getByRole('button', { name: /^Show code/ }).click();
  await expect(page.locator('.medo-code-block', { hasText: 'export function DeleteFiles()' })).toBeVisible();
});

test('Form: errors at the fields, the consent, and the confirmation', async ({ page }) => {
  await page.goto('/docs/patterns/form');
  await pressUntil(button(page, 'Send message'), page.getByText('Enter your first name.'));
  await expect(example(page).getByRole('textbox', { name: 'First name' })).toBeFocused();
  for (const [label, value] of [['First name', 'Anna'], ['Last name', 'Berger'], ['Email', 'anna@example.com'], ['Subject', 'My order'], ['Message', 'Where is it?']]) {
    await example(page).getByRole('textbox', { name: label }).fill(value);
  }
  await button(page, 'Send message').click();
  // Without the consent nothing is sent, and what people typed stays.
  await expect(example(page).getByText('Agree to both, so we may answer you.')).toBeVisible();
  await expect(example(page).getByRole('textbox', { name: 'Message' })).toHaveValue('Where is it?');
  await example(page).getByText('I have read the').click({ position: { x: 5, y: 10 } });
  await expect(example(page).getByRole('checkbox')).toBeChecked();
  await button(page, 'Send message').click();
  await expect(example(page).getByText('Message sent')).toBeVisible();
});

test('Multi-step form: checks a step, goes back to the refused answer and confirms', async ({ page }) => {
  await page.goto('/docs/patterns/multi-step-form');
  await pressUntil(button(page, 'Continue'), example(page).getByText('Enter your name.'));
  await example(page).getByRole('textbox', { name: 'Name' }).fill('Anna Berger');
  await example(page).getByRole('textbox', { name: 'Email' }).fill('taken@example.com');
  await button(page, 'Continue').click();
  await expect(page.getByRole('heading', { name: /^Address ?, step 2 of 3$/ })).toBeFocused();
  await example(page).getByRole('textbox', { name: 'Street and number' }).fill('Hafenstr. 4');
  await example(page).getByRole('textbox', { name: 'Postcode' }).fill('20457');
  await example(page).getByRole('textbox', { name: 'City' }).fill('Hamburg');
  await button(page, 'Continue').click();
  await button(page, 'Create account').click();
  await expect(example(page).getByText('This address already has an account.')).toBeVisible();
  await expect(example(page).getByRole('textbox', { name: 'Email' })).toBeFocused();
  await example(page).getByRole('textbox', { name: 'Email' }).fill('anna@example.com');
  // Straight back to the check, with the other answers as they were.
  await button(page, 'Continue').click();
  await expect(example(page).getByText('20457 Hamburg')).toBeVisible();
  await button(page, 'Create account').click();
  await expect(page.getByRole('heading', { name: 'Account created' })).toBeFocused();
});

test('Save changes: says what is not saved, asks before leaving, and only then', async ({ page }) => {
  await page.goto('/docs/patterns/save-changes');
  const name = example(page).getByRole('textbox', { name: 'Name' });
  await expect(async () => {
    await name.fill('Anna B.');
    await expect(button(page, 'Discard')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(example(page).getByText('Not saved')).toBeVisible();
  await button(page, 'All settings').click();
  const question = page.getByRole('alertdialog', { name: 'Leave without saving?' });
  await expect(question.getByRole('button', { name: 'Keep editing' })).toBeFocused();
  await question.getByRole('button', { name: 'Keep editing' }).click();
  await expect(name).toHaveValue('Anna B.');
  await button(page, 'Save changes').click();
  await expect(toastWith(page, 'Profile saved')).toBeVisible();
  await expect(example(page).getByText('Not saved')).toHaveCount(0);
  // A switch is saved at once, and a Toast says so.
  await example(page).getByText('Weekly summary', { exact: true }).click();
  await expect(toastWith(page, 'Weekly summary turned off')).toBeVisible();
  await button(page, 'All settings').click();
  await expect(question).toHaveCount(0);
  await expect(example(page).getByRole('grid', { name: 'Settings' }).getByText('Anna B., Product designer')).toBeVisible();
});

test('Search: the results follow the typing, the heading counts, and nothing found leads on', async ({ page }) => {
  await page.goto('/docs/patterns/search');
  const field = example(page).getByRole('searchbox', { name: 'Search the help center' });
  await expect(page.getByRole('heading', { name: '3 results for “invoice”' })).toBeVisible();
  await expect(async () => {
    await field.fill('banana');
    await expect(example(page).getByText('Nothing found for “banana”')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(field).toHaveValue('banana');
  await button(page, 'Show all pages').click();
  await expect(example(page).locator('.medo-search-results > li')).toHaveCount(4);
});

test('Filter a list: the list, the number and the tags follow, and there is a way back', async ({ page }) => {
  await page.goto('/docs/patterns/filter-a-list');
  const orders = page.getByRole('grid', { name: 'Orders' });
  const main = example(page);
  await pressUntil(main.getByRole('button', { name: /Status/ }), page.getByRole('option', { name: 'Returned' }));
  await page.getByRole('option', { name: 'Returned' }).click();
  await expect(example(page).getByText('1 order', { exact: true })).toBeVisible();
  await expect(orders.getByRole('row')).toHaveCount(1);
  await expect(page.getByRole('grid', { name: 'Active filters' }).getByText('Status: Returned')).toBeVisible();
  await main.getByRole('button', { name: /Year/ }).click();
  await page.getByRole('option', { name: '2025' }).click();
  await expect(example(page).getByText('No orders match your filters')).toBeVisible();
  await button(page, 'Clear filters').click();
  await expect(example(page).getByText('5 orders')).toBeVisible();
});

test('Give feedback: every answer in its own place', async ({ page }) => {
  await page.goto('/docs/patterns/give-feedback');
  await pressUntil(button(page, 'Save a name'), toastWith(page, 'Name saved'));
  await button(page, 'Save while offline').click();
  await expect(toastWith(page, 'The name was not saved')).toBeVisible();
  await button(page, 'Let the trial end').click();
  await expect(example(page).getByText('Your trial ends in 3 days')).toBeVisible();
  await button(page, 'Delete a project').click();
  await expect(page.getByRole('alertdialog', { name: 'Delete Website relaunch?' })).toBeVisible();
});

test('Loading, empty and error: all four states, and Try again leads to the list', async ({ page }) => {
  await page.goto('/docs/patterns/loading-empty-error');
  const state = (name: string) => page.getByRole('radio', { name, exact: true });
  await pressUntil(state('Empty'), example(page).getByText('You are the first one here'));
  // Loading ends by itself, so a slow machine can miss it: then the step repeats.
  const loading = page.locator('[aria-busy="true"]').and(page.getByRole('list', { name: 'Members' }));
  await pressUntil(state('Loading'), loading);
  await expect(async () => {
    await state('Error').click();
    await button(page, 'Try again').click();
    await expect(loading).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(page.getByRole('grid', { name: 'Members' }).getByRole('row')).toHaveCount(3);
});

/** The page inside the frame of a screen pattern. */
async function screen(page: Page, name: string) {
  await page.goto(`/docs/patterns/${name}`);
  await page.locator('iframe').scrollIntoViewIfNeeded();
  return page.frameLocator('iframe');
}

test('Screens: the frame changes between desktop and phone, and the code links as in an app', async ({ page }) => {
  const frame = await screen(page, 'orders');
  await expect(frame.getByRole('grid', { name: 'Orders' }).getByRole('columnheader', { name: 'Date' })).toBeVisible();
  await expect(async () => {
    await page.getByRole('radio', { name: 'Phone' }).click();
    await expect(frame.getByRole('button', { name: 'Filters' })).toBeVisible({ timeout: 1000 });
  }).toPass();
  await button(page, 'Show code for the screen orders').click();
  const code = page.locator('.medo-code-block', { hasText: 'export function OrdersScreen()' });
  await expect(code).toContainText("href: '/settings'");
  // The screens are no part of the site: no header, no entry for search engines.
  await page.goto('/screens/orders');
  await expect(page.locator('.medo-site-header')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('Orders: search, open, select and clear', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/screens/orders');
  const table = page.getByRole('grid', { name: 'Orders' });
  await expect(async () => {
    await page.getByRole('searchbox', { name: 'Search orders' }).fill('desk lamp');
    await expect(page.getByText('3 orders')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await table.getByRole('rowheader').first().click();
  await expect(page.getByRole('dialog', { name: /^Order \d+/ })).toBeVisible();
  await page.getByRole('button', { name: 'Done' }).click();
  await table.getByRole('row').nth(1).getByRole('checkbox').press('Space');
  await expect(page.getByRole('toolbar', { name: 'Bulk actions' }).getByText('1 selected')).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search orders' }).fill('banana');
  await page.getByRole('button', { name: 'Show all orders' }).click();
  await expect(page.getByText('19 orders')).toBeVisible();
});

test('Sign in: a wrong password names no field, the right one signs in, the address goes along', async ({ page }) => {
  await page.goto('/screens/sign-in');
  const email = page.getByRole('textbox', { name: 'Email' });
  const signIn = page.getByRole('button', { name: 'Sign in', exact: true });
  await expect(async () => {
    await signIn.click();
    await expect(page.getByText('Enter your password.')).toBeVisible({ timeout: 1000 });
  }).toPass();
  await email.fill('anna@example.com');
  await page.locator('input[name="password"]').fill('wrong');
  await signIn.click();
  await expect(page.getByText('The email or the password is not right.')).toBeVisible();
  // The way out stands right at the field.
  const [field, link] = await Promise.all([page.locator('.medo-input:has(input[name="password"])').boundingBox(), page.getByRole('link', { name: 'Forgot your password?' }).boundingBox()]);
  expect(link!.y - (field!.y + field!.height)).toBeLessThan(12);
  await page.getByRole('link', { name: 'Forgot your password?' }).click();
  await expect(page.getByRole('heading', { name: 'Get a new password' })).toBeFocused();
  await expect(email).toHaveValue('anna@example.com');
  await page.getByRole('button', { name: 'Send the link' }).click();
  await expect(page.getByText('We wrote to anna@example.com.')).toBeVisible();
  await page.getByRole('button', { name: 'Back to sign in' }).click();
  await page.locator('input[name="password"]').fill('harbor-2026');
  await signIn.click();
  await expect(page.getByText('You are signed in')).toBeVisible();
});

test('Settings: saves the profile, and the links of the frame lead to the other screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/screens/settings');
  await expect(async () => {
    await page.getByRole('textbox', { name: 'Name' }).fill('Anna B.');
    await expect(page.getByRole('button', { name: 'Discard' })).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(toastWith(page, 'Profile saved')).toBeVisible();
  // A switch is saved at once.
  await page.getByText('Product news', { exact: true }).click();
  await expect(toastWith(page, 'Product news turned on')).toBeVisible();
  await page.getByRole('link', { name: 'Orders' }).click();
  await expect(page).toHaveURL(/\/screens\/orders$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Orders' })).toBeVisible();
});

test('Checkout: the total follows the delivery, and the order ends with its number', async ({ page }) => {
  await page.goto('/screens/checkout');
  await expect(async () => {
    await page.getByRole('button', { name: 'Continue to delivery' }).click();
    await expect(page.getByText('Enter your name.')).toBeVisible({ timeout: 1000 });
  }).toPass();
  for (const [label, value] of [['Email', 'anna@example.com'], ['Name', 'Anna Berger'], ['Street and number', 'Hafenstr. 4'], ['Postcode', '20457'], ['City', 'Hamburg']]) {
    await page.getByRole('textbox', { name: label }).fill(value);
  }
  await page.getByRole('button', { name: 'Continue to delivery' }).click();
  await expect(page.getByRole('heading', { name: 'How should it arrive?' })).toBeFocused();
  // The total follows the quantity.
  await page.getByRole('button', { name: /Increase\s+Quantity of Desk lamp/ }).click();
  await expect(page.getByRole('complementary', { name: 'Your order' }).getByText('€135.00').last()).toBeVisible();
  await page.getByRole('button', { name: /Decrease\s+Quantity of Desk lamp/ }).click();
  // The whole card chooses the option, also its price: the label of the card lies above it, so the press goes to the place.
  await page.getByRole('radiogroup', { name: 'Delivery' }).getByText('€9.90').click({ force: true });
  await expect(page.getByRole('radio', { name: 'Express' })).toBeChecked();
  await expect(page.getByRole('complementary', { name: 'Your order' }).getByText('€85.90')).toBeVisible();
  await page.getByRole('button', { name: 'Check the order' }).click();
  // A change leads straight back to the review.
  await page.getByRole('button', { name: 'Change contact' }).click();
  await page.getByRole('button', { name: 'Save the change' }).click();
  await expect(page.getByRole('heading', { name: 'Is everything right?' })).toBeFocused();
  await page.getByRole('button', { name: 'Order now for €85.90' }).click();
  await expect(page.getByRole('heading', { name: 'Thank you, Anna' })).toBeFocused();
  // What is ordered can no longer change.
  await expect(page.getByText('Black, quantity 1')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('button', { name: /Your order/ })).toBeVisible();
});

test('on a phone the quantity in the order stays readable', async ({ page }) => {
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto('/screens/checkout');
    const quantity = page.getByRole('textbox', { name: 'Quantity of Desk lamp' });
    await expect(async () => {
      await page.getByRole('button', { name: /Your order/ }).click();
      await expect(quantity).toBeVisible({ timeout: 1000 });
    }).toPass();
    await quantity.fill('10');
    await quantity.press('Tab');
    await expect(quantity).toHaveValue('10');
    const [room, text] = await quantity.evaluate((field) => [field.clientWidth, field.scrollWidth]);
    expect(room, `room for the number at ${width} px`).toBeGreaterThanOrEqual(28);
    expect(text, `number cut off at ${width} px`).toBeLessThanOrEqual(room);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `page scrolls sideways at ${width} px`).toBe(width);
  }
});

test('on a phone a toast stands above the bar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/patterns/give-feedback');
  const toast = page.locator('.medo-toast').first();
  await pressUntil(button(page, 'Save while offline'), toast);
  const bar = page.getByRole('navigation', { name: 'Quick access' });
  await expect(async () => {
    const [above, below] = await Promise.all([toast.boundingBox(), bar.boundingBox()]);
    expect(above!.y + above!.height).toBeLessThanOrEqual(below!.y);
  }).toPass();
});
