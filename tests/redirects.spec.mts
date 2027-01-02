/**
 * Old addresses. Until 2027 design.med-o.de showed Storybook, and its links stand in articles, issues and bookmarks. Each
 * one leads to the page that took its place, in one step, and that page exists (the maps in nginx.conf).
 */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const { components } = JSON.parse(readFileSync('node_modules/@med-o/ui/dist/manifest.json', 'utf8')) as { components: { name: string; storybookId: string }[] };

/** The pages Storybook had besides the components. */
const PAGES = [
  'introduction',
  'what-s-new',
  'foundations-colors',
  'foundations-typography',
  'foundations-spacing-sizes',
  'foundations-elevation-motion',
  'foundations-icons',
  'foundations-accessibility',
  'foundations-content',
  'foundations-long-content',
  'guides-theming',
  'guides-languages',
  'usage-tailwind',
  'guides-versioning-support',
  'guides-component-status',
  'guides-screen-reader-testing',
  'patterns-account',
  'usage-form',
  'patterns-multi-step-form',
  'patterns-search',
  'patterns-delete',
].map((page) => `${page}--docs`);

test('every page of the old Storybook leads to its page here', async ({ request }) => {
  const problems: string[] = [];
  for (const id of [...components.map((component) => component.storybookId), ...PAGES]) {
    for (const path of [`/docs/${id}`, encodeURIComponent(`/docs/${id}`)]) {
      const answer = await request.get(`/?path=${path}`, { maxRedirects: 0 });
      const target = answer.headers().location ?? '';
      if (answer.status() !== 301 || !target.startsWith('/docs/')) problems.push(`${id}: ${answer.status()} ${target}`);
      else if ((await request.get(target, { maxRedirects: 0 })).status() !== 200) problems.push(`${id}: ${target} is no page`);
    }
  }
  expect(problems).toEqual([]);
});

test('a single story and its frame lead to Storybook', async ({ request }) => {
  const location = async (url: string) => (await request.get(url, { maxRedirects: 0 })).headers().location;
  expect(await location('/?path=/story/components-actions-button--sizes')).toBe('https://storybook.med-o.de/?path=/story/components-actions-button--sizes');
  expect(await location('/iframe.html?id=components-actions-button--sizes&viewMode=story')).toBe(
    'https://storybook.med-o.de/iframe.html?id=components-actions-button--sizes&viewMode=story',
  );
});

test('Home stays Home with any other address', async ({ request }) => {
  for (const url of ['/', '/?path=', '/?path=/docs/unknown--docs', '/?path=https://example.org', '/?utm_source=newsletter']) {
    expect((await request.get(url, { maxRedirects: 0 })).status(), url).toBe(200);
  }
});
