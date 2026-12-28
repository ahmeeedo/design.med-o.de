/**
 * Unit check of the content schema (components/content-schema.ts), without a build: a page with every required
 * section passes, a missing or misplaced section fails with the file, the section and the expected order, a free
 * page needs one heading, and sections that come from data are never required in MDX. Node loads the TypeScript
 * file directly, so the script needs no dependencies and runs in well under a second.
 */
import assert from 'node:assert/strict';
import { CONTENT_SCHEMA, TABS, checkSections } from '../components/content-schema.ts';
import { TABLE_COLUMNS, tableKind } from '../components/table-kind.ts';

const FILE = 'content/docs/components/button/styling.mdx';
const passes = (type, tab, headings) => assert.doesNotThrow(() => checkSections(FILE, type, tab, headings));
const fails = (type, tab, headings, ...expected) =>
  assert.throws(
    () => checkSections(FILE, type, tab, headings),
    (error) => {
      assert.ok(error.message.includes(FILE), `message names the file: ${error.message}`);
      for (const part of expected) assert.ok(error.message.includes(part), `message includes "${part}": ${error.message}`);
      return true;
    },
  );

// Every tab of the tabbed types has a rule.
for (const [type, tabs] of Object.entries(TABS)) {
  for (const tab of tabs) assert.ok(CONTENT_SCHEMA[`${type}/${tab.slug}`], `schema for ${type}/${tab.slug}`);
}
for (const type of ['guide', 'reference', 'task', 'screen', 'rules', 'overview']) assert.ok(CONTENT_SCHEMA[type], `schema for ${type}`);

// Complete, with an extra section between required ones.
passes('component', 'styling', ['Color', 'Typography', 'Structure', 'Sizes', 'Classes and states']);
passes('component', 'styling', ['Color', 'Typography', 'Dark mode', 'Structure', 'Sizes', 'Classes and states']);
passes('guide', undefined, ['Goal', 'Steps', 'Examples', 'Pitfalls', 'Related']);
passes('reference', undefined, ['Overview', 'Browsers', 'Releases', 'Pitfalls', 'Related']);

// Missing and misplaced sections name the section and the expected order.
fails('component', 'styling', ['Color', 'Typography', 'Sizes', 'Classes and states'], 'missing section "Structure"', 'Color, Typography, Structure, Sizes, Classes and states');
fails('component', 'styling', ['Color', 'Structure', 'Typography', 'Sizes', 'Classes and states'], 'out of order', '"Structure"');
fails('component', 'styling', ['Color', 'typography', 'Structure', 'Sizes', 'Classes and states'], 'missing section "Typography"');
fails('guide', undefined, [], 'missing sections "Goal", "Steps"', 'no sections');

// Headings are matched trimmed, as written.
passes('component', 'styling', [' Color ', 'Typography', 'Structure', 'Sizes', 'Classes and states']);

// Free pages need one section; the token tables need none in MDX.
passes('overview', undefined, ['Who it is for']);
fails('overview', undefined, [], 'at least one');
passes('rules', undefined, ['Principles', 'Messages', 'Testing']);
fails('rules', undefined, ['Messages', 'Testing'], 'missing section "Principles"');
passes('foundation', 'overview', ['Layers']);
passes('component', 'code', ['Import', 'Parts', 'Usage', 'Props', 'Notes']);
fails('component', 'code', ['Import', 'Usage', 'Props', 'Notes'], 'missing section "Parts"');
passes('component', 'guidelines', ['Overview', 'Layout', 'Content', 'Variants and states', 'Related']);
passes('foundation', 'tokens', []);
passes('foundation', 'guidelines', ['Surfaces', 'Text on backgrounds', 'Brand surfaces', 'Light and Dark', "Do and don’t", 'Related']);
fails('foundation', 'guidelines', ['Surfaces', "Do and don’t", 'Related'], 'missing section "Light and Dark"');
passes('foundation', 'code', ['CSS', 'Tailwind', 'JavaScript']);

// Unknown tabs have no rule.
fails('component', 'props', ['Color'], 'no content schema');

// Table kinds (components/table-kind.ts): the header row tells the kind, every kind has a width per column.
const kinds = [
  [['Element', 'Text style', 'Rule'], 'content'],
  [['Key', 'Action'], 'keyboard'],
  [['Element', 'Property', 'Token'], 'styling-3'],
  [['Element', 'Property', 'px / rem', 'Token'], 'styling-4'],
  [['Element', 'Font size', 'Font weight', 'Token'], 'styling-4'],
  [['Size', 'Header', 'Use for'], 'sizes'],
  [['Indicator', 'Height', 'Use for'], 'sizes'],
  [['Element', 'Distance', 'Token'], 'spacing'],
  [['Part', 'What it is', 'Import'], 'parts'],
  [['Class', 'What it is'], 'classes'],
  [['Prop', 'Type', 'Description'], 'props'],
  [['Prop', 'Type', 'Default'], undefined],
  [['Token', 'Value'], undefined],
];
for (const [headers, kind] of kinds) assert.equal(tableKind(headers), kind, `table kind of ${headers.join(', ')}`);
for (const [kind, widths] of Object.entries(TABLE_COLUMNS)) {
  assert.equal(widths.reduce((sum, width) => sum + width, 0), 100, `the columns of "${kind}" add up to 100 %`);
}

console.log('Content schema: every rule present, missing and misplaced sections fail with the expected order. Table kinds: every header row has its kind.');
