/**
 * Facts about the installed packages, as generated/facts.json: version, components per status, built-in texts, text
 * classes, tokens, bundle sizes and releases. The content writes them as `{facts.version}` and docs-content.ts puts the value in,
 * so a number in a text is never typed by hand and never goes stale (check-blocks.mjs fails on a typed version).
 * Runs before `dev` and `build`, like page-dates.mjs. Reads only the installed packages; without them the build could
 * not run either, so an error here stops it.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { en } from '@med-o/ui/i18n';
import { getReleases } from '../components/changelog.ts';
import { getManifest } from '../components/manifest.ts';
import { getTokenDocs } from '../components/tokens.ts';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const manifest = await getManifest();
const { components, version, sizes } = manifest;
const ui = JSON.parse(readFileSync(`${ROOT}node_modules/@med-o/ui/package.json`, 'utf8'));

/** "Button", "Button and Link", "Button, Link and Tag" */
const listOf = (names) => new Intl.ListFormat('en-US', { type: 'conjunction' }).format(names).replace(/, and /, ' and ');
const byStatus = (status) => components.filter((c) => c.status === status);
const longDate = (iso) => new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));

/* Versions around the installed one, for the examples about ranges and updates. */
const [major, minor, patch] = version.split('.').map(Number);

/* Built-in texts: every text of a language, and how many of them are functions with a number or a name. */
let texts = 0;
let textFunctions = 0;
const count = (group) => {
  for (const value of Object.values(group)) {
    if (value && typeof value === 'object') count(value);
    else texts += 1;
    if (typeof value === 'function') textFunctions += 1;
  }
};
count(en);

/* Text classes: a text style sets the font, a text color sets only `color`. The styles of the Avatar are its own. */
const css = readFileSync(`${ROOT}node_modules/@med-o/design-tokens/dist/css/typography.css`, 'utf8');
const styles = new Set();
const colors = new Set();
for (const [, selectors, body] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  for (const [name] of selectors.matchAll(/\.medo-text-[a-z0-9-]+/g)) {
    if (/(^|[;\s])font-family\s*:/.test(body)) styles.add(name);
    else if (/(^|[;\s])color\s*:/.test(body)) colors.add(name);
  }
}

const { groups, contrast } = await getTokenDocs();
const { higherContrast } = JSON.parse(readFileSync(`${ROOT}node_modules/@med-o/design-tokens/dist/docs/contrast.json`, 'utf8'));
/* The colors that take their value from a step of the brand color, also over another token: action-control follows action-primary. */
const colorTokens = new Map(groups.flatMap((group) => group.tokens).filter((token) => token.type === 'color').map((token) => [token.name, token]));
const followsBrand = (name) => {
  const { ref } = colorTokens.get(name) ?? {};
  return ref !== undefined && (/^primary-\d+$/.test(ref) || followsBrand(ref));
};

const releases = (await getReleases()).filter((r) => r.package === '@med-o/ui');
const minors = releases.filter((r) => r.kind === 'Minor');
const breaking = releases.filter((r) => r.entries.some((e) => e.breaking));
const withSteps = components.filter((c) => c.a11y.screenReader?.steps?.length);
const stable = byStatus('stable').map((c) => c.name);

/** A bundle size of the package's size check, as "20 kB" (0.3 kB below 1). */
const sizeOf = (name) => {
  const entry = sizes.find((size) => size.name.startsWith(name));
  if (!entry) throw new Error(`facts: the manifest has no size "${name}" (${sizes.map((size) => size.name).join('; ')})`);
  const kB = entry.size / 1000;
  return `${kB < 1 ? kB.toFixed(1) : Math.round(kB)} kB`;
};

const facts = {
  version,
  minorVersion: `${major}.${minor}`,
  nextPatch: `${major}.${minor}.${patch + 1}`,
  nextMinor: `${major}.${minor + 1}.0`,
  previousMinor: `${major}.${minor - 1}.0`,
  components: components.length,
  stable: stable.length,
  stableNames: listOf(stable),
  beta: byStatus('beta').length,
  experimental: byStatus('experimental').length,
  screenReaderSteps: withSteps.length,
  texts,
  textGroups: Object.keys(en).length,
  textFunctions,
  tokens: groups.reduce((sum, group) => sum + group.tokens.length, 0),
  textStyles: [...styles].filter((name) => !name.startsWith('.medo-text-avatar-')).length,
  textColors: colors.size,
  themedColors: groups.flatMap((group) => group.tokens).filter((token) => token.type === 'color' && token.dark !== token.light).length,
  brandTokens: [...colorTokens.keys()].filter((name) => !/^primary-\d+$/.test(name) && followsBrand(name)).length,
  contrastPairs: contrast.groups.reduce((sum, group) => sum + group.pairs.length, 0),
  // The lowest contrast on content surfaces with “Increase contrast” in the system.
  moreTextLight: higherContrast.light.textSecondary,
  moreTextDark: higherContrast.dark.textSecondary,
  moreBorderLight: higherContrast.light.borderDefault,
  moreBorderDark: higherContrast.dark.borderDefault,
  releases: releases.length,
  minorReleases: minors.length,
  patchReleases: releases.length - minors.length,
  breakingReleases: breaking.length,
  breakingChanges: breaking.flatMap((r) => r.entries).filter((e) => e.breaking).length,
  firstVersion: releases.at(-1).version,
  firstDate: longDate(releases.at(-1).date),
  latestDate: longDate(releases[0].date),
  sizeLayout: sizeOf('Server layout'),
  sizeButton: sizeOf('Button'),
  sizeForm: sizeOf('Form screen'),
  sizeAll: sizeOf('All components'),
  sizeStyles: sizeOf('Styles'),
  license: ui.license,
  // The React version the package needs (^19.0.0 → 19).
  react: /\d+/.exec(ui.peerDependencies.react)[0],
  // The lowest React Aria Components the package allows (^1.22.1 → 1.22.1).
  reactAria: ui.dependencies['react-aria-components'].replace(/^\D+/, ''),
};

mkdirSync(`${ROOT}generated`, { recursive: true });
writeFileSync(`${ROOT}generated/facts.json`, `${JSON.stringify(facts, null, 2)}\n`);
console.log(`generated/facts.json: ${version}, ${Object.keys(facts).length} facts`);
