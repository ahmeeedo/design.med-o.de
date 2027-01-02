/**
 * Sitemap check: out/sitemap.xml must list every page of the static export, and nothing else. Pages are the HTML files
 * in out/ as scripts/out-files.mjs finds them, without 404.html, the search index (pagefind/), the screens of the
 * patterns (screens/) and the pages inside the preview of Create (both not for search engines), mapped to their clean
 * URL. The check fails with the differences in both directions, and when out/robots.txt does not name the sitemap.
 * The same for the docs as plain text (scripts/markdown.mjs): every docs page has its .md file with text in it, llms.txt
 * names each of them once, every link of these files to the site reaches a file, and no tag of a block is left in them.
 * Run it after `npm run build`. Node's own modules only, so CI runs it without npm ci.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { OUT, isPreview, listPages, pageUrl, resolveUrlPath } from './out-files.mjs';

const NOT_LISTED = new Set(['404.html']);

const sitemapFile = join(OUT, 'sitemap.xml');
if (!existsSync(sitemapFile)) {
  console.error('Sitemap: out/sitemap.xml is missing. Run "npm run build" first; app/sitemap.ts writes it.');
  process.exit(1);
}

const urls = [...readFileSync(sitemapFile, 'utf8').matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => new URL(m[1]));
const origins = new Set(urls.map((url) => url.origin));
const listed = urls.map((url) => decodeURIComponent(url.pathname));
const pages = listPages()
  .filter((file) => !NOT_LISTED.has(file) && !file.startsWith('pagefind/') && !file.startsWith('screens/') && !isPreview(file))
  .map(pageUrl);

const problems = [];
const missing = pages.filter((path) => !listed.includes(path));
const extra = listed.filter((path) => !pages.includes(path));
const duplicates = listed.filter((path, index) => listed.indexOf(path) !== index);
if (missing.length) problems.push(`Pages missing from the sitemap:\n${missing.map((p) => `  ${p}`).join('\n')}`);
if (extra.length) problems.push(`Sitemap entries without a page in out/:\n${extra.map((p) => `  ${p}`).join('\n')}`);
if (duplicates.length) problems.push(`Sitemap entries listed twice:\n${duplicates.map((p) => `  ${p}`).join('\n')}`);
if (origins.size > 1) problems.push(`Sitemap entries use more than one host: ${[...origins].join(', ')}`);

const [origin] = origins;
const robotsFile = join(OUT, 'robots.txt');
const robots = existsSync(robotsFile) ? readFileSync(robotsFile, 'utf8') : '';
const expected = `${origin}/sitemap.xml`;
if (!new RegExp(`^Sitemap:\\s*${expected.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'mi').test(robots)) {
  problems.push(`out/robots.txt does not name the sitemap: expected "Sitemap: ${expected}".`);
}

/* The docs as plain text. A tab has no file of its own: the one of its page holds all of them. */
const read = (path) => (existsSync(join(OUT, path)) ? readFileSync(join(OUT, path), 'utf8') : '');
const tabs = new Set(listed.filter((path) => /^\/docs\/(components|foundations)\/[^/]+\/./.test(path)));
const texts = listed.filter((path) => path.startsWith('/docs/') && !tabs.has(path)).map((path) => `${path}.md`);
const llms = read('llms.txt');
const overview = (path) => /^\/docs\/[^/]+\.md$/.test(path);
for (const path of texts) {
  const text = read(path);
  // Code may hold tags and addresses of its own.
  const prose = text.replace(/^(```+)[\s\S]*?^\1$/gm, '').replace(/`[^`]*`/g, '');
  if (text.split('\n\n').length < 4) problems.push(`${path} is missing or has no text.`);
  const tag = /<\/?[A-Z]\w*[^<>]*>/.exec(prose);
  if (tag) problems.push(`${path} still has the tag ${tag[0]}: scripts/markdown.mjs has to say what becomes of it.`);
  for (const [, href] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (href.startsWith(origin) && !resolveUrlPath(new URL(href).pathname)) problems.push(`${path} links to ${href}, which does not exist.`);
  }
  if (!overview(path) && llms.split(`](${origin}${path})`).length !== 2) problems.push(`llms.txt does not name ${path} exactly once.`);
}

if (problems.length) {
  console.error(`Sitemap: ${problems.length} problem(s).\n\n${problems.join('\n\n')}`);
  process.exit(1);
}
console.log(`Sitemap: ${listed.length} URLs on ${origin}, one per page in out/; robots.txt names the sitemap. ${texts.length} docs pages as plain text, listed in llms.txt.`);
