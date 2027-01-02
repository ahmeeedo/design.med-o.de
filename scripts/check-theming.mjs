/**
 * The Theming guide against the package and against the tools of the site, without a build. Its contrast script once
 * failed a theme the Color checker recommends, and its table named 14 tokens when 20 followed the brand color.
 *   The table “What follows the brand color” has every token that follows, with its step in Light and in Dark.
 *   The script of the page runs as people copy it, in a folder of its own: it passes the theme files of the page and
 *   every theme the Color checker recommends, written as Create writes it, and measures as many pairs as the Color
 *   checker. For a color that does not pass it fails, with as many pairs as the Color checker finds.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The components import each other without an extension, as the bundler of the site allows it. Node needs the name.
registerHooks({
  resolve(specifier, context, next) {
    const file = specifier.startsWith('.') ? new URL(`${specifier}.ts`, context.parentURL) : undefined;
    return next(file && existsSync(fileURLToPath(file)) ? file.href : specifier, context);
  },
});
const { advise } = await import('../components/colors/advice.ts');
const { check } = await import('../components/colors/check.ts');
const { DEFAULT, cssTokens, textOf } = await import('../components/create/theme.ts');
const { getColors, getRules } = await import('../components/create/theme-colors.ts');
const { getTokenDocs } = await import('../components/tokens.ts');

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const PAGE = 'content/docs/guides/theming.mdx';
const page = readFileSync(join(ROOT, PAGE), 'utf8');

/* ---------- The table ---------- */

const tokens = new Map((await getTokenDocs()).groups.flatMap((group) => group.tokens).map((token) => [token.name, token]));
/** The step of the brand color behind a token, also over another token, or undefined. */
const stepOf = (name, mode) => {
  const token = tokens.get(name);
  const ref = (mode === 'dark' && token?.darkRef) || token?.ref;
  return ref && (/^primary-(\d+)$/.exec(ref)?.[1] ?? stepOf(ref, mode));
};
const follows = new Map([...tokens].filter(([name, token]) => token.type === 'color' && !/^primary-\d+$/.test(name) && stepOf(name, 'light')).map(([name]) => [name, `${stepOf(name, 'light')} ${stepOf(name, 'dark')}`]));

const section = page.split('### What follows the brand color')[1]?.split('\n### ')[0] ?? '';
const listed = new Map();
for (const line of section.split('\n').filter((each) => each.startsWith('| `'))) {
  const [names, light, dark] = line.split('|').slice(1, 4).map((cell) => cell.replaceAll('`', '').split(',').map((part) => part.trim()));
  names.forEach((name, i) => {
    // `action-primary, -hover` and `surface-brand-subtle, brand-muted`: what is the same as in the first name is left out.
    const full = name.startsWith('-') ? names[0] + name : tokens.has(name) ? name : `${names[0].split('-')[0]}-${name}`;
    listed.set(full, `${light[i] ?? light[0]} ${dark[i] ?? dark[0]}`);
  });
}
assert.deepEqual(Object.fromEntries([...listed].sort()), Object.fromEntries([...follows].sort()), `${PAGE}: the table “What follows the brand color” differs from @med-o/design-tokens (token: step in Light, step in Dark)`);

/* ---------- The script ---------- */

const blocks = [...page.matchAll(/^```\w+ title="([^"]+)".*\n([\s\S]*?)^```$/gm)].map(([, title, code]) => ({ title, code }));
const script = blocks.find((block) => block.title === 'scripts/theme-contrast.ts')?.code;
assert.ok(script, `${PAGE}: no block titled "scripts/theme-contrast.ts"`);
const files = blocks.filter((block) => block.title === 'theme.css').map((block) => block.code);
assert.ok(files.length > 2, `${PAGE}: the blocks titled "theme.css" are gone`);

const work = mkdtempSync(join(tmpdir(), 'medo-theming-'));
/** Runs the script of the page on a theme: whether it passed, and the numbers of its last line. */
function run(css) {
  writeFileSync(join(work, 'theme.css'), css);
  const { status, stdout, stderr } = spawnSync(process.execPath, ['theme-contrast.ts', 'theme.css'], { cwd: work, encoding: 'utf8' });
  const summary = stdout.trim().split('\n').at(-1) ?? '';
  const [, failed = '0', all] = /(?:(\d+) of|All) (\d+) pairs/.exec(summary) ?? assert.fail(`${PAGE}: the script stopped\n${stderr}`);
  return { passed: status === 0, failed: Number(failed), all: Number(all), output: stdout };
}

// Light, strong, dark and gray colors, so every kind of recommendation comes up.
const COLORS = ['#ffe600', '#e4002b', '#7fd1ae', '#ff7a00', '#0b5cad', '#1a1a1a'];
let themes = 0;
try {
  symlinkSync(join(ROOT, 'node_modules'), join(work, 'node_modules'), 'junction');
  writeFileSync(join(work, 'theme-contrast.ts'), script);
  const [rules, colors] = [await getRules(), await getColors()];
  const cssOf = (choice) => textOf(cssTokens({ ...DEFAULT, own: { name: 'Test', ...choice } }, colors));

  for (const css of files.filter((each) => !each.includes('action-control'))) assert.ok(run(css).passed, `${PAGE}: a theme file of the page does not pass its own script\n${css}`);
  // The steps on the page are the ones the two tools give for the color and the base color it names.
  const declared = (css) => css.match(/--medo-color-(?:primary|neutral)-\d+: #[0-9a-f]{6};/g) ?? [];
  const made = [...declared(cssOf({ brand: '#0b5cad', gray: 'slate' })), ...declared(textOf(cssTokens({ ...DEFAULT, gray: 'warm' }, colors)))];
  assert.deepEqual(files.flatMap(declared), made, `${PAGE}: the steps of #0b5cad or of the warm base color differ from what the Color checker and Create give`);
  for (const brand of COLORS) {
    const plain = { brand, gray: 'slate' };
    const found = check(plain, rules);
    const result = run(cssOf(plain));
    assert.deepEqual([result.failed, result.all], [found.failed.length, found.pairs.length], `${PAGE}: for ${brand} the script and the Color checker find different pairs\n${result.output}`);
    for (const way of advise(plain, rules).theme) {
      const { passed, output } = run(cssOf(way.choice));
      assert.ok(passed, `${PAGE}: the script fails “${way.title}”, which the Color checker recommends for ${brand}\n${output}`);
      themes += 1;
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
console.log(`Theming: ${follows.size} tokens follow the brand color as the guide says, and its script passes ${themes} recommended themes.`);
