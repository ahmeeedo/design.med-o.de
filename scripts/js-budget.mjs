/**
 * JavaScript budget: for every page in out/, the gzip size of the scripts it loads when it opens.
 * The check fails when a page loads more than BUDGET_KB. The limit is the measured maximum plus a small margin, so a
 * page that grows needs a decision: shrink it or raise the limit on purpose. The concept's target of 100 kB is out of
 * reach with this stack (React and Next.js alone load about 140 kB); null reports only.
 *
 * Counted: <script src>, <link rel="modulepreload"> and <link rel="preload" as="script">, each file once per page.
 * Not counted: <script nomodule> (legacy polyfills, modern browsers skip them), inline scripts (Next's page data,
 * part of the HTML) and chunks loaded later on demand. Gzip at level 6, the same level nginx uses.
 * In CI the table also goes to the job summary.
 */
import { appendFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { OUT, listPages, pageUrl, readTags, resolveUrlPath } from './out-files.mjs';

/**
 * Maximum gzip kB of JavaScript per page, or null to report only. 300 since phase 2: the site shell loads about 250,
 * a docs page about 270, and with every component on the site (each on its own route) a component page measured
 * 290 plus its own component. Turbopack merges modules into blocks all routes share, so each component on the site
 * adds a little to every page; 300 left room for that, nothing more. 306 since the Playground shows its code and
 * opens its settings in a Popover, and phones have the bar at the bottom: the heaviest page (Table) measures 305.6,
 * the shell itself went down to 257, as the sheets of the bar load with the first press. 307 since the
 * design system brings the error texts of the fields in two languages (0.31). 304 since the search dialog is a module
 * of its own that the browser fetches in its idle time, and the logos are plain images (Table 302.3, the shell 254). 305 since a
 * press on a Button counts when an error moves it away (Table 304.1). 308 since every pattern has a working
 * example and the screens are pages of their own: the more modules a site has, the more they share (Table 306.4).
 */
const BUDGET_KB = 308;

const scriptsOf = (tags) =>
  tags.flatMap(({ name, attributes: a }) => {
    if (name === 'script' && a.src && !('nomodule' in a)) return [a.src];
    if (name === 'link' && a.href && (a.rel === 'modulepreload' || (a.rel === 'preload' && a.as === 'script'))) return [a.href];
    return [];
  });

const rows = [];
const missing = [];
for (const file of listPages()) {
  const urls = [...new Set(scriptsOf(readTags(readFileSync(join(OUT, file), 'utf8'))))];
  let bytes = 0;
  for (const src of urls) {
    const target = resolveUrlPath(new URL(src, `http://site${pageUrl(file)}`).pathname);
    if (!target) missing.push(`${pageUrl(file)} → ${src}`);
    else bytes += gzipSync(readFileSync(target), { level: 6 }).length;
  }
  rows.push({ page: pageUrl(file), scripts: urls.length, kb: bytes / 1000 });
}

const over = BUDGET_KB === null ? [] : rows.filter((r) => r.kb > BUDGET_KB);
const limit = BUDGET_KB === null ? 'no limit set (report only)' : `limit ${BUDGET_KB} kB`;
const table = [
  `| Page | Scripts | gzip kB |`,
  `| --- | ---: | ---: |`,
  ...rows.map((r) => `| ${r.page} | ${r.scripts} | ${r.kb.toFixed(1)}${over.includes(r) ? ' ⚠' : ''} |`),
].join('\n');

console.log(`JavaScript per page, ${limit}:\n\n${table}\n`);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### JavaScript per page (${limit})\n\n${table}\n`);
}

if (missing.length) {
  console.error(`Scripts not found in out/:\n${missing.map((m) => `  ${m}`).join('\n')}`);
  process.exit(1);
}
if (over.length) {
  console.error(`Over the budget of ${BUDGET_KB} kB: ${over.map((r) => `${r.page} (${r.kb.toFixed(1)} kB)`).join(', ')}`);
  process.exit(1);
}
