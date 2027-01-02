/**
 * The tokens the docs name against the installed packages. First the Styling tabs against the CSS of the installed @med-o/ui, without a build: a table that names `action-primary`
 * where the component reads `action-control` is wrong from the day the library changes, and nobody sees it, because
 * both tokens have the same value until an app sets one of them. Two directions:
 *   Page to CSS: every token the tab names is one the component reads. Its CSS is the folder of its parts, the CSS of
 *   every component it is built from, and the CSS of every class it uses (an Icon Button has the classes of a Button).
 *   CSS to page: every color the component reads in its own rules stands on the tab. Its own rules are those of its own
 *   stylesheet whose classes it sets itself, so a Checkbox does not have to name what only the Radio of the same
 *   stylesheet reads. Colors only: a space or a size is often plain from the picture, a color that is missing is not.
 * And the numbers beside a token: a row that says “16 / 1” or “14 px / 0.875 rem, Medium (500)” has the numbers of its
 * token. Not the tokens of `layout-`, which change with the width of the window.
 * And “Every color token” under Foundations, Colors: a group of colors that is new in the package needs a table there.
 * ELSEWHERE lists what a tab does differently on purpose, with the reason. An entry that is no longer needed fails as well.
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const UI = 'node_modules/@med-o/ui';
const PAGES = 'content/docs/components';
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));

/** Tokens a tab leaves out, or names although the component does not read them: { page: { token: why } }. */
const media = 'Only the Icon Button has the variants for images.';
const variants = 'Only the Button has the variants text and ghost-danger.';
const around = 'The style of the text around the code, which the product sets.';
const ELSEWHERE = {
  button: { 'text-on-media': media, 'overlay-media': media, 'state-hover-on-media': media, 'state-pressed-on-media': media },
  'choice-card': { 'border-strong-hover': 'The border of the control, which the tab leaves to the Radio and the Checkbox.' },
  'empty-state': { 'surface-default': 'The tile on a tinted surface: the drop zone of the Upload uses it.' },
  'icon-button': { 'text-brand': variants, 'text-brand-hover': variants, 'text-brand-pressed': variants, 'text-danger': variants, 'feedback-danger-surface': variants },
  'inline-code': { 'typography-body-lg': around, 'typography-body-md': around, 'typography-body-sm': around },
  radio: { 'text-on-control': 'The color of a check, and a Radio has a dot.' },
};

/* ---------- The tokens, by the names the tables use ---------- */

const short = (cssVar) => cssVar.replace(/^--medo-(?:color-)?/, '');
const tokens = json('node_modules/@med-o/design-tokens/dist/docs/tokens.light.json');
const known = new Set(tokens.map((token) => short(token.cssVar)));
const colors = new Set(tokens.filter((token) => token.type === 'color').map((token) => short(token.cssVar)));

const valueOf = new Map(tokens.map((token) => [short(token.cssVar), String(token.value)]));

/** The tokens of a name that ends with a hyphen, such as `data-`: data-1, data-2 and so on. */
const numbered = (start) => [...known].filter((token) => token.startsWith(start) && /^\d+$/.test(token.slice(start.length)));
/** The tokens a piece of CSS or JavaScript reads; `--medo-color-data-${n}` reads all that are numbered. */
const tokensIn = (text) =>
  [...text.matchAll(/--medo-[a-z0-9-]+/g)].map(([name]) => short(name)).flatMap((name) => (name.endsWith('-') ? numbered(name) : known.has(name) ? [name] : []));
/** The tokens a page names in code: `space-4`, `label-md` for `typography-label-md`, and `data-1` to `data-8` for all eight. */
const tokensNamed = (text) => {
  const named = [...text.matchAll(/`([a-z0-9-]+)`/g)].map(([, name]) => [name, `typography-${name}`].find((n) => known.has(n))).filter(Boolean);
  const ranges = [...text.matchAll(/`([a-z-]+-)(\d+)` to `\1(\d+)`/g)].flatMap(([, start, from, to]) =>
    numbered(start).filter((token) => Number(token.slice(start.length)) >= Number(from) && Number(token.slice(start.length)) <= Number(to)),
  );
  return new Set([...named, ...ranges]);
};

/* ---------- The stylesheets ---------- */

/** Every rule of a stylesheet as { selector, body }, also inside @media and nested in another rule. */
function rulesOf(css) {
  const rules = [];
  const open = [{ selector: '', body: '' }];
  let text = '';
  for (const char of css.replace(/\/\*[\s\S]*?\*\//g, '')) {
    if (char === '{') {
      const end = text.lastIndexOf(';') + 1;
      open.at(-1).body += text.slice(0, end);
      const prelude = text.slice(end).trim();
      // An at-rule keeps the selector around it: its declarations belong to that.
      open.push({ selector: prelude.startsWith('@') ? open.at(-1).selector : `${open.at(-1).selector} ${prelude}`, body: '' });
      text = '';
    } else if (char === '}') {
      const rule = open.pop();
      rules.push({ selector: rule.selector.trim(), body: rule.body + text });
      text = '';
    } else text += char;
  }
  return rules.filter((rule) => rule.body.trim());
}

const classesIn = (selector) => [...selector.matchAll(/\.(medo-[a-z0-9_-]+)/g)].map(([, name]) => name);

const sheets = new Map(
  readdirSync(`${UI}/src`, { recursive: true })
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => file.endsWith('.css') && file !== 'styles.css')
    .map((file) => [`src/${file}`, rulesOf(readFileSync(`${UI}/src/${file}`, 'utf8'))]),
);

/* ---------- The components ---------- */

const { exports } = json(`${UI}/package.json`);
const { components } = json(`${UI}/dist/manifest.json`);

const code = (file) => readFileSync(join(UI, file), 'utf8');
const importsOf = (file) => [...code(file).matchAll(/from "(\.[^"]+\.js)"/g)].map(([, to]) => join(dirname(file), to));
/** The stylesheets beside a file: dist/select/Select.js has src/select/select.css. */
const sheetsBeside = (file) => [...sheets.keys()].filter((sheet) => dirname(sheet) === dirname(file).replace(/^dist/, 'src'));

/** Whether the JavaScript sets a class; `medo-choice--${size}` sets every class that starts with medo-choice--. */
const setsClass = (names) => (name) => names.has(name) || [...names].some((start) => /[-_]$/.test(start) && name.startsWith(start));
const classNames = (files) => new Set(files.flatMap((file) => [...code(file).matchAll(/medo-[a-z0-9_-]+/g)].map(([name]) => name)));

/** What a component reads: `all` with everything it is built from and every class its tab names, `own` in its own rules. */
function readBy(component, text) {
  const paths = [component.import.path, ...component.parts.map((part) => part.import)];
  const files = [...new Set(paths)].map((path) => exports[path.replace('@med-o/ui', '.')].default.slice(2));
  const built = new Set(files);
  for (const file of built) for (const other of importsOf(file)) built.add(other);

  const ownClass = setsClass(classNames(files));
  const anyClass = setsClass(new Set([...classNames([...built]), ...[...text.matchAll(/`(medo-[a-z0-9_-]+)`/g)].map(([, name]) => name)]));
  // A component without a stylesheet of its own (Radio, Icon Button) has the rules of its classes, wherever they are.
  const beside = new Set(files.flatMap(sheetsBeside));
  const all = new Set([...built].flatMap((file) => tokensIn(code(file))));
  const own = new Set(files.flatMap((file) => tokensIn(code(file))));
  for (const [sheet, rules] of sheets) {
    for (const { selector, body } of rules) {
      const names = classesIn(selector);
      const isOwn = names.length > 0 && names.every(ownClass) && (beside.has(sheet) || !beside.size);
      if (!isOwn && !beside.has(sheet) && !names.some(anyClass)) continue;
      for (const token of tokensIn(body)) {
        all.add(token);
        if (isOwn) own.add(token);
      }
    }
  }
  return { all, own, sheets: [...beside] };
}

/* ---------- The pages ---------- */

/** What is wrong with the numbers of a table row whose last cell is one token. */
function wrongNumbers(line) {
  const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
  const name = /^`([a-z0-9-]+)`$/.exec(cells.at(-1) ?? '')?.[1];
  const value = valueOf.get(name) ?? '';
  if (!value || name.startsWith('layout-')) return [];
  const wrong = [];
  const length = /(?<![\d.])([\d.]+)(px|rem)/.exec(value);
  const pixels = length && Number(length[1]) * (length[2] === 'rem' ? 16 : 1);
  const weight = /^(\d{3}) /.exec(value)?.[1];
  for (const cell of cells.slice(1, -1)) {
    const [, px, rem] = /^([\d.]+)(?: px)? \/ ([\d.]+)(?: rem)?$/.exec(cell) ?? [];
    if (px && pixels && Number(px) !== pixels) wrong.push(`${cell} for \`${name}\`, which is ${pixels} px`);
    else if (px && Math.abs(Number(rem) * 16 - Number(px)) > 0.02) wrong.push(`${cell}, which are not the same size`);
    const said = /^[A-Z]\w+ \((\d{3})\)$/.exec(cell)?.[1];
    if (said && weight && said !== weight) wrong.push(`${cell} for \`${name}\`, which is ${weight}`);
  }
  return wrong;
}

/** What is wrong with one Styling tab: { page, text, all, own, except }. */
function check(page, text, { all, own, sheets: from }, except = {}) {
  const file = `${PAGES}/${page}/styling.mdx`;
  const named = tokensNamed(text);
  const where = from.length ? from.map((sheet) => `${UI}/${sheet}`).join(', ') : 'its CSS';
  const problems = [];
  for (const token of named) {
    if (!all.has(token) && !except[token]) problems.push(`${file}: names \`${token}\`, which the component does not read. Look up the token in ${where}.`);
  }
  text.split('\n').forEach((line, i) => problems.push(...wrongNumbers(line).map((wrong) => `${file}:${i + 1}: says ${wrong}.`)));
  for (const token of own) {
    if (colors.has(token) && !named.has(token) && !except[token]) problems.push(`${file}: leaves out \`${token}\`, which the component reads in ${where}. Add a row, or name the reason in ELSEWHERE.`);
  }
  for (const token of Object.keys(except)) {
    const needed = named.has(token) ? !all.has(token) : own.has(token);
    if (!needed) problems.push(`scripts/check-tokens.mjs: ELSEWHERE has \`${token}\` for ${page}, which needs no exception any more. Remove it.`);
  }
  return problems;
}

// The rules check themselves first: a changed token is found in both directions, a stale exception too.
{
  const reads = { all: new Set(['action-control', 'text-primary', 'space-4', 'typography-label-md']), own: new Set(['action-control', 'space-4']), sheets: [] };
  const finds = (text, except, ...parts) => {
    const problems = check('button', text, reads, except);
    for (const part of parts) assert.ok(problems.some((problem) => problem.includes(part)), `"${part}" in ${JSON.stringify(problems)}`);
    assert.equal(problems.length, parts.length, JSON.stringify(problems));
  };
  finds('| Fill | Background | `action-control` |\n| Label | | `label-md` | `text-primary` |', {});
  finds('| Fill | Background | `action-primary` |', {}, 'names `action-primary`', 'leaves out `action-control`');
  assert.deepEqual([...tokensNamed('`data-1` to `data-3`')], ['data-1', 'data-3', 'data-2']);
  finds('`isSelected`, `md`', { 'action-control': 'why' });
  finds('| Fill | Background | `action-control` |', { 'action-control': 'why' }, 'needs no exception');

  assert.deepEqual(wrongNumbers('| Box | Gap | 16 / 1 | `space-4` |').concat(wrongNumbers('| Label | 14 px / 0.875 rem | Medium (500) | `typography-label-md` |')), []);
  assert.equal(wrongNumbers('| Box | Gap | 12 / 0.75 | `space-4` |').length, 1);
  assert.equal(wrongNumbers('| Label | 12 px / 0.75 rem | Bold (700) | `typography-label-md` |').length, 2);

  const rules = rulesOf('.medo-a { color: red; &:hover { --x: 1; } @media (hover) { top: 0; } } /* } */ .medo-b, .medo-c { left: 0 }');
  assert.deepEqual(rules.map((rule) => [classesIn(rule.selector).join(), rule.body.trim()]), [['medo-a', '--x: 1;'], ['medo-a', 'top: 0;'], ['medo-a', 'color: red;'], ['medo-b,medo-c', 'left: 0']]);
  const sets = setsClass(new Set(['medo-choice', 'medo-choice--']));
  assert.deepEqual(['medo-choice', 'medo-choice--md', 'medo-choice__control'].map(sets), [true, true, false]);
}

const pages = readdirSync(PAGES, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
const problems = Object.keys(ELSEWHERE).filter((page) => !pages.includes(page)).map((page) => `scripts/check-tokens.mjs: ELSEWHERE names the page ${page}, which does not exist.`);
for (const page of pages) {
  const title = /^component: "?([^"\n]+?)"?$/m.exec(readFileSync(`${PAGES}/${page}/guidelines.mdx`, 'utf8'))?.[1];
  const component = components.find((c) => c.name === title);
  assert.ok(component, `${PAGES}/${page}: the component "${title}" is not in the manifest of ${UI}`);
  const text = readFileSync(`${PAGES}/${page}/styling.mdx`, 'utf8');
  problems.push(...check(page, text, readBy(component, text), ELSEWHERE[page]));
}

const COLORS_PAGE = 'content/docs/foundations/colors/tokens.mdx';
const tables = new Set([...readFileSync(COLORS_PAGE, 'utf8').matchAll(/<TokenTable groups=\{\[([^\]]+)\]\}/g)].flatMap(([, groups]) => groups.split(',').map((group) => group.trim().replaceAll("'", ''))));
for (const group of new Set(tokens.filter((token) => token.type === 'color').map((token) => token.path[1]))) {
  if (!tables.has(group)) problems.push(`${COLORS_PAGE}: has no table for the colors \`${group}\`. Add a <TokenTable groups={['${group}']} />.`);
}

if (problems.length) {
  console.error(`${problems.join('\n')}\n\n× ${problems.length} problem${problems.length > 1 ? 's' : ''} with the tokens in the docs`);
  process.exit(1);
}
console.log(`Styling tabs: ${pages.length} components, every token they name is one the CSS reads, with its numbers, and no color is missing. Every group of colors has its table.`);
