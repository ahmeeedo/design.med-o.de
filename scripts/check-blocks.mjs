/**
 * One way to write each content block: the pages use the blocks of components/ and do not build them by hand, so a
 * block looks and reads the same on every page. Checked in the MDX source, without a build.
 *   Do and don't: <DoDont> with <Do> and <Dont> (components/do-dont.tsx) – no hand-made label badges, and exactly
 *   one block on the Guidelines tab of a component.
 *   Variants: <Variants> with <Variant> (components/variants.tsx) – no hand-made rows or headings.
 * Plain punctuation: the text does without the marks nobody types. No middle dot as a separator, no dash as a pause, no
 * arrows, check marks or emoji; a comma, a colon, a period or a word says the same. Code and quoted interface texts are
 * left alone, and so is a range between numbers (Oct 1 – 14). The rule is on the Content page, under Punctuation.
 * Curly apostrophes: don’t, not don't. Quotation marks and apostrophes in code stay straight.
 * One word per thing: people, press, description, start and end, 64%, ⌘ K. The list is on the Content page, under Word
 * list. Code, quoted texts, link targets and the search keywords are left alone.
 * Tokens have hyphens (`surface-raised`), as in the code. The slash of Figma stands only where a page explains it.
 * Every page and every tab has an excerpt of its own: it is the description search engines show.
 * No version typed by hand: a version of the packages is a fact, `{facts.version}` (scripts/facts.mjs), also in code.
 * The one exception is the release that Versioning & support quotes as an example.
 * And a note, not an error: list items that are hard to scan – more than 25 words, or more than two code terms. A
 * list is for short points; measures and token names belong in a table. The count per file shows where to edit.
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = 'content/docs';
const files = readdirSync(ROOT, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.endsWith('.mdx'))
  .map((entry) => join(entry.parentPath, entry.name).replaceAll('\\', '/'));

/** Markup no page writes by hand, with what to write instead. */
const BANNED = [
  [/>Do<\/Badge>|>Don['’]t<\/Badge>/, 'a hand-made Do or Don’t label – use <DoDont> with <Do> and <Dont>'],
  [/<UsageRules\b/, '<UsageRules /> – the rules are part of <DoDont>'],
  [/<ExampleRow\b/, '<ExampleRow> – use <Variants> with <Variant>'],
  [/<h3 className=/, 'a hand-made heading – write "### Title", or a <Variant> with its title'],
];

/** Marks the text does without, with what to write instead. Checked outside code and outside quoted interface texts. */
const MARKS = [
  [/·/, 'a middle dot as a separator: write a comma, or the second part in parentheses'],
  [/—/, 'an em dash: write a comma, a colon or a new sentence'],
  [/(?<!\d) – | – (?!\d)/, 'a dash as a pause: write a comma, a colon or a new sentence'],
  [/[←-⇿➔-➿›»]/u, 'an arrow: name the key, the step or the page in words'],
  [/[✓✔✗✘]|\p{Extended_Pictographic}/u, 'a symbol or emoji in the text: use a word, or a block that brings its icon'],
];
/** The line without what the marks rule leaves alone: inline code and texts in “…”, which quote an interface as it is. */
const plain = (line) => line.replace(/`[^`]*`/g, '').replace(/“[^”]*”/g, '');

/** Words the text does without, with the word to write instead, and lines that may have them. Keep in step with the Content page. */
const WORDS = [
  [/\busers?\b(?! (?:area|email|guide|id|name)\b)/i, '“user”: write people'],
  [/\bclick(?:s|ed|ing)?\b/i, '“click”: write press, it is true for the mouse, a finger and the keyboard', /<TooltipSpecimen>/],
  [/\btap(?:s|ped)?\b/i, '“tap”: write press', /[Tt]ouch|[Pp]hone|finger|[Ss]wipe|Tag\b/],
  [/\bhelp(?:er)? texts?\b/i, '“help text”: write description'],
  [/\d %/, 'a space before the percent sign: write 64%', /\| Percent \|/],
  [/\b(?:Cmd|Command|Ctrl|Control) ?(?:\+|\/)/, 'a shortcut in another form: write ⌘ K or Ctrl K'],
  [/\bButton group\b/, 'the name of the component: write Button Group'],
];
/** The line without what the word rule leaves alone, besides code and quotes: link targets, the icon called user. */
const wording = (line) => (/^keywords:/.test(line) ? '' : plain(line).replace(/\]\([^)]*\)/g, ']').replace(/\b(?:icon|href|src|id)="[^"]*"/g, ''));
/** A token in the notation of Figma: surface/raised, text/*. Read from the installed package. */
const FAMILIES = new Set(
  JSON.parse(readFileSync('node_modules/@med-o/design-tokens/dist/docs/tokens.light.json', 'utf8')).flatMap(({ name }) => {
    const parts = name.replace(/^typography\//, '').split('/');
    return parts.slice(1).map((_, i) => parts.slice(0, i + 2).join('/')).concat(`${parts[0]}/*`);
  }),
);
const slashed = (line) => (line.replace(/\]\([^)]*\)/g, ']').match(/(?<![\w/.@-])[a-z][a-z0-9-]*(?:\/[a-z0-9*-]+)+/g) ?? []).find((name) => FAMILIES.has(name));
/** The pages that explain the names in Figma. */
const FIGMA = /\/(?:for-designers|tokens)\.mdx$/;
/** A row of a Styling table names the sides start and end: “| Header | Padding left |”. */
const SIDES = /^\|[^|]*\|[^|]*(?:[Pp]adding|[Mm]argin|[Bb]order|[Dd]istance)[^|]*\b(?:left|right)\b/;

/** A straight apostrophe inside a word. The Content page shows one as the wrong example. */
const STRAIGHT = /(?<=\p{L})'(?=\p{L})/u;
const SHOWS_STRAIGHT = /\| don’t \| don't \|/;
/** A version of the packages (0.x.y), except the quoted release. */
const VERSION = /(?<![\d.])0\.(?!9\.0(?!\d))\d+\.\d+(?![\d.])/;

/** Blocks the Guidelines tab of a component has exactly once. */
const ONCE = [[/<DoDont\b/g, '<DoDont>']];

const MAX_WORDS = 25;
const MAX_CODE = 2;
/** The text of a list item on this line, or undefined: a Markdown item ("- …", "1. …") or a <ListItem>. */
const listItem = (line) => /^\s*(?:[-*]|\d+\.)\s+(.+)$/.exec(line)?.[1] ?? /<ListItem[^>]*>(.+?)<\/ListItem>/.exec(line)?.[1];
/** The page without its code samples: a sample may show what a page must not write. */
const withoutFences = (text) => {
  let fenced = false;
  return text
    .split('\n')
    .map((line) => {
      const fence = /^\s*```/.test(line);
      if (fence) fenced = !fenced;
      return fenced || fence ? '' : line;
    })
    .join('\n');
};

/** The problems of one page and the number of its list items that are hard to scan. */
function check(file, source) {
  const text = withoutFences(source);
  const problems = [];
  let long = 0;
  text.split('\n').forEach((line, i) => {
    for (const [pattern, message] of BANNED) if (pattern.test(line)) problems.push(`${file}:${i + 1}: ${message}`);
    const prose = plain(line);
    for (const [pattern, message] of MARKS) if (pattern.test(prose)) problems.push(`${file}:${i + 1}: ${message}`);
    const worded = wording(line);
    for (const [pattern, message, unless] of WORDS) if (pattern.test(worded) && !unless?.test(worded)) problems.push(`${file}:${i + 1}: ${message}`);
    const slash = FIGMA.test(file) ? undefined : slashed(line);
    if (slash) problems.push(`${file}:${i + 1}: ${slash} with a slash: write ${slash.replaceAll('/', '-')}`);
    if (file.endsWith('/styling.mdx') && SIDES.test(line)) problems.push(`${file}:${i + 1}: left or right in a Styling table: write start or end`);
    if (STRAIGHT.test(prose) && !SHOWS_STRAIGHT.test(line)) problems.push(`${file}:${i + 1}: a straight apostrophe: write ’`);
    const item = listItem(line);
    if (!item) return;
    const code = item.match(/`[^`]+`/g)?.length ?? 0;
    const words = item.replace(/`[^`]+`/g, 'code').split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
    if (words > MAX_WORDS || code > MAX_CODE) long++;
  });
  source.split('\n').forEach((line, i) => {
    if (VERSION.test(line)) problems.push(`${file}:${i + 1}: a version typed by hand: use a fact, such as {facts.version}`);
  });
  if (/^content\/docs\/components\/[^/]+\/guidelines\.mdx$/.test(file)) {
    if (!/<Variants\b/.test(text)) problems.push(`${file}: no <Variants>, a component's Guidelines tab shows its variants in one`);
    for (const [pattern, name] of ONCE) {
      const count = text.match(pattern)?.length ?? 0;
      if (count !== 1) problems.push(`${file}: ${count} × ${name}, a component's Guidelines tab has exactly one`);
    }
  }
  return { problems, long };
}

// The rules check themselves first: each one finds what it is for and leaves alone what it is not.
{
  const GUIDELINES = 'content/docs/components/button/guidelines.mdx';
  const good = '<DoDont>\n</DoDont>\n<Variants>\n</Variants>\n### A heading\n- A short item.';
  const finds = (file, text, ...parts) => {
    const { problems } = check(file, text);
    for (const part of parts) assert.ok(problems.some((problem) => problem.includes(part)), `"${part}" in ${JSON.stringify(problems)}`);
    assert.equal(problems.length, parts.length, JSON.stringify(problems));
  };
  finds(GUIDELINES, good);
  finds(GUIDELINES, `${good}\n<Badge tone="success" size="sm">Do</Badge>`, 'hand-made Do or Don’t label');
  finds(GUIDELINES, `${good}\n<Badge tone="danger" size="sm">Don’t</Badge>`, 'hand-made Do or Don’t label');
  finds(GUIDELINES, `${good}\n<UsageRules />`, '<UsageRules />');
  finds(GUIDELINES, `${good}\n<ExampleRow title="Primary" body="…">`, '<ExampleRow>');
  finds(GUIDELINES, `${good}\n<h3 className="medo-text-heading-sm">Primary</h3>`, 'hand-made heading');
  finds(GUIDELINES, good.replace('<Variants>\n</Variants>', ''), 'no <Variants>');
  finds(GUIDELINES, good.replace('<DoDont>\n</DoDont>', ''), '0 × <DoDont>');
  finds(GUIDELINES, `${good}\n<DoDont />`, '2 × <DoDont>');
  // Only a component's Guidelines tab needs the blocks; a code sample may show the old form.
  finds('content/docs/guides/styling.mdx', '## Goal');
  finds(GUIDELINES, `${good}\n\`\`\`tsx\n<ExampleRow title="Primary">\n<DoDont>\n\`\`\``);
  // Marks: found in running text and in tables, left alone in code, in quoted interface texts and between numbers.
  const PAGE = 'content/docs/guides/styling.mdx';
  finds(PAGE, '| Min height | 48 · `space-12` |', 'middle dot');
  finds(PAGE, 'The panel opens — and stays open.', 'em dash');
  finds(PAGE, 'The panel opens – and stays open.', 'dash as a pause');
  finds(PAGE, '- Term – what it means.', 'dash as a pause');
  finds(PAGE, 'Press → to move on.', 'an arrow');
  finds(PAGE, 'Settings › Accessibility', 'an arrow');
  finds(PAGE, '✓ Saved', 'symbol or emoji');
  finds(PAGE, 'Done ✅', 'symbol or emoji');
  finds(PAGE, 'A range of 81–100, on Oct 1 – 14, shown as “2 of 3 files · about 12 s left” or `a · b`.');
  finds(PAGE, 'Write “Monday – Friday”, with “›” between the levels, and ⌘ K or 24 × 24 as they are.');
  finds(PAGE, '```tsx\n// first → second – third\n```');
  finds(PAGE, "The label's color.", 'straight apostrophe');
  finds(PAGE, '| Apostrophe | The curly one. | don’t | don\'t |');
  finds(PAGE, 'Write `it\'s` in code.');
  // Words: found in running text, left alone in quotes, code, link targets, keywords and set names.
  finds(PAGE, 'The user decides.', 'write people');
  finds(PAGE, 'A click opens it.', 'write press');
  finds(PAGE, 'A tap opens it.', 'write press');
  finds(PAGE, 'On a phone a tap opens it.');
  finds(PAGE, 'Put it in the help text.', 'write description');
  finds(PAGE, 'At 64 % of the width.', 'write 64%');
  finds(PAGE, 'Press Ctrl + K.', '⌘ K or Ctrl K');
  finds(PAGE, 'Buttons of a Button group.', 'write Button Group');
  finds(PAGE, 'The [NVDA user guide](https://example.com/userGuide), “Click here”, `user`, <Field icon="user" /> and the user name.');
  finds(PAGE, 'keywords: [user photo, click]');
  finds('content/docs/components/button/styling.mdx', '| Header | Padding left | 16 | `space-4` |', 'write start or end');
  finds(PAGE, 'Take `surface/raised`.', 'write surface-raised');
  finds(PAGE, 'A text/* color.', 'write text-*');
  finds(PAGE, '`surface-raised` in [Colors](/docs/foundations/colors), and/or 24/7.');
  finds('content/docs/foundations/tokens.mdx', 'In Figma `surface/raised`.');
  finds(PAGE, 'Version 0.23.0 lists 49 components.', 'typed by hand');
  finds(PAGE, '```json\n"@med-o/ui": "^0.23.0"\n```', 'typed by hand');
  finds(PAGE, 'Version {facts.version}, from 0.9.0, takes 0.25 s and 4 / 0.25, on iOS 27.0.1.');
  const words = (count) => Array.from({ length: count }, () => 'word').join(' ');
  assert.equal(check(GUIDELINES, `- ${words(25)}\n- A \`one\` and \`two\`.\n1. ${words(25)}`).long, 0);
  assert.equal(check(GUIDELINES, `- ${words(26)}\n- \`one\`, \`two\`, \`three\`\n<ListItem>${words(26)}</ListItem>`).long, 3);
}

const long = new Map();
const problems = [];
/** What search engines show below the title. A tab without its own line would repeat the one of its page. */
const descriptions = new Map();
for (const file of files) {
  const source = readFileSync(file, 'utf8');
  const result = check(file, source);
  const description = /^excerpt: "?(.+?)"?$/m.exec(source.split('\n---')[0])?.[1];
  if (!description) problems.push(`${file}: no excerpt: every page and every tab says in one line what is on it`);
  else if (descriptions.has(description)) problems.push(`${file}: the excerpt of ${descriptions.get(description)}: write one of its own`);
  else descriptions.set(description, file);
  problems.push(...result.problems);
  if (result.long) long.set(file, result.long);
}

if (problems.length) {
  console.error(`${problems.join('\n')}\n\n× ${problems.length} content block problem${problems.length > 1 ? 's' : ''}`);
  process.exit(1);
}
console.log(`Content blocks: ${files.length} pages, every block written one way.`);
if (long.size) {
  const total = [...long.values()].reduce((sum, count) => sum + count, 0);
  const all = process.argv.includes('--all');
  const sorted = [...long].sort((a, b) => b[1] - a[1]);
  const list = sorted.slice(0, all ? undefined : 10).map(([file, count]) => `  ${String(count).padStart(3)}  ${file}`);
  const more = all || sorted.length <= 10 ? '' : `\n       … and ${sorted.length - 10} more files: node scripts/check-blocks.mjs --all`;
  console.log(`Note: ${total} list items in ${long.size} files have more than ${MAX_WORDS} words or more than ${MAX_CODE} code terms.\n${list.join('\n')}${more}`);
}
