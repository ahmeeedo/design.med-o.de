/**
 * JavaScript budget: for every page in out/, the gzip size of the scripts it loads when it opens.
 * The check fails when a page loads more than its limit. The limit is the measured maximum plus a small margin, so a
 * page that grows needs a decision: shrink it or raise the limit on purpose. The concept's target of 100 kB is out of
 * reach with this stack (React and Next.js alone load about 140 kB).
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
 * Maximum gzip kB of JavaScript per page. Three limits, because three kinds of pages differ by what they are for:
 * READING_KB for pages people read (home, guides, foundations, legal pages): React, Next.js and the frame of the site
 * with its header and sidebar, nothing else. The heaviest are the foundations with a token table, 280.7.
 * BUDGET_KB for pages with live components and for the screens of the patterns: the heaviest is List View with 319.1.
 * PREVIEW_KB for the patterns in the preview of Create, which measure 362.3: every card of that page is a live
 * example, it is the whole content, and the page loads only inside Create, whose own scripts the browser then has.
 * Loading the cards after the page, as Home does, would count less here and load the same bytes with a blink.
 * The site uses the parts of the library where it has one, also where a part of its own would be lighter: the Theme
 * Switch in the header brings Menu, Select and Toggle Button to every page (about 23 kB of the scripts a page starts
 * with), the Color Swatch before a color token the reading of colors (about 6 kB on pages with a token table). The
 * performance score of Lighthouse did not change with them beyond what differs from run to run.
 * The two error pages of the site (app/error.tsx, app/global-error.tsx) come with every page, about 3 kB: a page whose
 * scripts are gone could not fetch them any more.
 * What only some people open loads with the press or in idle time, not with the page: the search, the menus of a phone
 * and a tablet, the resources, the settings of a Playground (components/on-demand.ts).
 * Turbopack merges modules into blocks that routes share, so every new component adds a little to other pages too.
 * The site runs in English only: next.config.ts leaves out the other languages of React Aria and of the library.
 */
const BUDGET_KB = 321;
const READING_KB = 283;
const PREVIEW_KB = 363;
const PREVIEW = '/create/preview';
const READING = /^\/(404|imprint|privacy|docs\/(guides|foundations|components|patterns)|docs\/(guides|foundations)\/.+)?$/;
const limitOf = (page) => (page === PREVIEW ? PREVIEW_KB : READING.test(page) ? READING_KB : BUDGET_KB);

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

const over = rows.filter((r) => r.kb > limitOf(r.page));
const limit = `limit ${READING_KB} kB for pages to read, ${BUDGET_KB} kB with live components, ${PREVIEW_KB} kB for the preview of Create`;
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
  console.error(`Over the budget: ${over.map((r) => `${r.page} (${r.kb.toFixed(1)} of ${limitOf(r.page)} kB)`).join(', ')}`);
  process.exit(1);
}
