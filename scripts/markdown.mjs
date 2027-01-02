/**
 * The docs as plain text, for tools that read them without a browser: public/llms.txt lists every page with its
 * excerpt (the convention of llmstxt.org), and public/docs/<area>/<page>.md holds the text of each, at the address of
 * the page plus “.md”. Runs in every build, before Next.js copies public/, and is made from what the pages are made of: the content files,
 * the package manifest and the code of the examples, so nothing is written twice. scripts/check-sitemap.mjs fails
 * when a page has no such file or llms.txt does not name it.
 *
 * Text, tables and code stay as they are in the MDX. Of the blocks, those with text become text (BLOCKS); a picture, a
 * live example or a Playground says nothing without a screen and is left out. A component has one file for its tabs.
 */
import { createProcessor } from '@mdx-js/mdx';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import remarkGfm from 'remark-gfm';
import { VFile } from 'vfile';
import { matter } from 'vfile-matter';
import { TABS } from '../components/content-schema.ts';
import { fillFacts } from '../components/facts.ts';
import { getManifest } from '../components/manifest.ts';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const SITE = new URL(process.env.SITE_URL || 'https://design.med-o.de').origin;
/** The areas in the order of the sidebar (docs-content.ts). */
const AREAS = ['overview', 'guides', 'foundations', 'patterns', 'components'];
const { components, version } = await getManifest();

/* ---------- From MDX to Markdown ---------- */

const processor = createProcessor({ remarkPlugins: [remarkGfm] });

/** A link inside the docs leads to the text of that page, every other one of the site gets its host. */
const absolute = (href) => {
  const docs = /^\/docs\/([\w-]+)(?:\/([\w-]+))?(?:\/[\w-]+)?(#[\w-]+)?$/.exec(href);
  if (docs) return `${SITE}/docs/${[docs[1], docs[2]].filter(Boolean).join('/')}.md`;
  return href.startsWith('/') ? SITE + href : href;
};
/** Text from the source: the links get their host, and a tag inside it, such as a Badge in a table, leaves its words. Inline code stays. */
const clean = (text) =>
  text.replace(/`[^`]*`|<\/?[A-Z][^<>]*>|\]\((\/[^)\s]*)\)/g, (match, href) => (href ? `](${absolute(href)})` : match.startsWith('`') ? match : ''));

/** A cell of a table stands on one line, and a bar in it is not the end of it. */
const cell = (text) => String(text ?? '').replace(/\s+/g, ' ').replaceAll('|', '\\|').trim();
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((row) => `| ${row.map(cell).join(' | ')} |`).join('\n');
const bullets = (items) => items.map((item) => `- ${item}`).join('\n');
const code = (language, text) => `\`\`\`${language}\n${text.trimEnd()}\n\`\`\``;
const titled = ({ title, text }) => (title && text ? `- **${title}**: ${text}` : `- ${title ?? text}`);

/** The releases are not copied: every installed package has them. */
const CHANGES = 'Every release is in `CHANGELOG.md` of `@med-o/ui` and of `@med-o/design-tokens`. “Breaking” marks what needs a change in your code.';

const propsTable = (first, props) =>
  table([first, 'Type', 'Default', 'Description'], props.map((prop) => [
    `\`${prop.name}\`${prop.required ? ' (required)' : ''}`,
    `\`${prop.type ?? 'unknown'}\``,
    prop.default === undefined ? '' : `\`${prop.default}\``,
    prop.description,
  ]));

/** The blocks with text. Each gets its attributes, its children as Markdown and, on a component page, the manifest entry. */
const BLOCKS = {
  CodeTabs: (_, children) => children,
  Grid: (_, children) => children,
  List: (_, children) => children,
  ListItem: (_, children) => `- ${children.replace(/\s+/g, ' ').trim()}`,
  Principles: (_, children) => children,
  Principle: ({ title }, children) => titled({ title, text: children.replace(/\s+/g, ' ').trim() }),
  Variants: (_, children) => children,
  States: (_, children) => children,
  Variant: ({ title, body }) => titled({ title, text: body }),
  State: ({ name, text }) => titled({ title: name, text }),
  Do: ({ caption }) => caption && `- Do: ${caption}`,
  Dont: ({ caption }) => caption && `- Don’t: ${caption}`,
  RelatedComponent: ({ component, subtitle }) => titled({ title: component, text: subtitle }),
  Card: ({ title, subtitle, href }) => href && `- [${title}](${absolute(href)}): ${subtitle}`,
  Install: ({ packages }) => code('bash', [packages].flat().map((list) => `npm install ${list}`).join('\n')),
  DoDont: ({ rules }, children, entry) => {
    const { do: dos = [], dont = [] } = rules ?? entry?.usage ?? {};
    return [children, bullets([...dos.map((text) => `Do: ${text}`), ...dont.map((text) => `Don’t: ${text}`)])].filter(Boolean).join('\n');
  },
  StatusTable: () => table(['Component', 'Status'], components.map(({ name, status }) => [name, status])),
  MigrationSteps: () => CHANGES,
  ReleaseList: () => CHANGES,
  OlderReleases: () => CHANGES,
  UsageWhen: (_, __, { usage: { when = [], whenNot = [] } }) =>
    [when.length && `Use it for:\n\n${bullets(when)}`, whenNot.length && `Don’t use it for:\n\n${bullets(whenNot)}`].filter(Boolean).join('\n\n'),
  A11yNotes: (_, __, { a11y }) => bullets(a11y.notes ?? []),
  KeyboardTable: (_, __, { a11y }) => (a11y.keyboard?.length ? table(['Key', 'Action'], a11y.keyboard) : undefined),
  ClassesAndStates: (_, __, { styling: { classes = [], states = [] } }) =>
    [table(['Class', 'What it is'], classes.map(([name, text]) => [`\`${name}\``, text])), states.length && `States: ${states.map((state) => `\`${state}\``).join(', ')}`].filter(Boolean).join('\n\n'),
  ImportCode: (_, __, { parts }) =>
    code('tsx', [...Map.groupBy(parts, (part) => part.import)].map(([path, list]) => `import { ${list.map((part) => part.name).join(', ')} } from '${path}';`).join('\n')),
  PartsTable: (_, __, { parts }) => table(['Part', 'What it is'], parts.map((part) => [`\`${part.name}\``, part.description])),
  PropsTables: (_, __, { parts }) => {
    const types = new Map(parts.flatMap((part) => part.types ?? []).map((type) => [type.name, type.fields]));
    return [
      ...parts.filter((part) => part.props.length).map((part) => `#### ${part.name}\n\n${propsTable(part.kind === 'component' ? 'Prop' : 'Argument', part.props)}`),
      ...[...types].map(([name, fields]) => `#### ${name}\n\n${propsTable('Field', fields)}`),
    ].join('\n\n');
  },
};

/** An attribute as its value: a text, or the value of a literal in braces. */
function attributesOf(node) {
  return Object.fromEntries(
    node.attributes.map(({ name, value }) => {
      if (value === null || typeof value !== 'object') return [name, value ?? true];
      try {
        return [name, new Function(`return (${value.value})`)()];
      } catch {
        // An element as an attribute, such as an icon: no block here reads one.
        return [name, undefined];
      }
    }),
  );
}

/** The nodes of a file as Markdown: a block by its rule, everything else as it stands in the source. `deeper` moves the headings one level down. */
function markdownOf(source, entry, deeper = false) {
  const write = (nodes) => {
    const parts = nodes.map((node) => {
      if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
        const block = BLOCKS[node.name];
        return { node, text: block?.(attributesOf(node), write(node.children).trim(), entry) || '' };
      }
      if (node.type === 'mdxFlowExpression' || node.type === 'mdxjsEsm') return { node, text: '' };
      const text = source.slice(node.position.start.offset, node.position.end.offset);
      if (node.type === 'code') return { node, text };
      // A paragraph that is nothing but a block, such as a card in a grid.
      if (node.type === 'paragraph' && node.children.some((child) => child.type === 'mdxJsxTextElement')) return { node, text: clean(write(node.children)) };
      return { node, text: clean(deeper && node.type === 'heading' ? `#${text}` : text) };
    });
    // A heading over nothing but pictures goes with them: the next part is a heading of its level or above, or there is none.
    const filled = parts.filter(({ text }) => text.trim()).reduceRight((all, part) => {
      const empty = part.node.type === 'heading' && (!all.length || (all[0].node.type === 'heading' && all[0].node.depth <= part.node.depth));
      return empty ? all : [part, ...all];
    }, []);
    // Items of one list stand line by line, the parts of a text with a line between them.
    return filled.reduce((all, { node, text }, i, list) => {
      if (i === 0) return text;
      const inline = node.type === 'text' || list[i - 1].node.type === 'text';
      const item = text.startsWith('- ') && list[i - 1].text.startsWith('- ');
      return all + (inline ? '' : item ? '\n' : '\n\n') + text;
    }, '');
  };
  return write(processor.parse(source).children);
}

/* ---------- The pages ---------- */

function read(path) {
  const file = new VFile({ path, value: fillFacts(readFileSync(join(ROOT, path), 'utf8'), path) });
  matter(file, { strip: true });
  return { data: file.data.matter, source: String(file) };
}

/** The code of the examples of a pattern, as “Show code” hands it out (scripts/example-code.mjs). */
function examplesOf(slug) {
  const file = join(ROOT, `public/example-code/pattern-${slug}.json`);
  if (!existsSync(file)) return [];
  const blocks = Object.values(JSON.parse(readFileSync(file, 'utf8'))).map((example) => code('tsx', example.code));
  return blocks.length ? ['## Code of the example', ...blocks] : [];
}

function readPage(area, name) {
  const folder = `content/docs/${area}/${name}`;
  const slug = basename(name, '.mdx');
  const isIndex = slug === 'index';
  const path = `docs/${area}${isIndex ? '' : `/${slug}`}`;
  if (name.endsWith('.mdx')) {
    const { data, source } = read(folder);
    return { data, path, isIndex, body: [markdownOf(source), ...(area === 'patterns' ? examplesOf(slug) : [])] };
  }
  const present = TABS[area === 'components' ? 'component' : 'foundation'].filter((tab) => existsSync(join(ROOT, folder, `${tab.slug}.mdx`)));
  const tabs = present.map((tab) => ({ ...tab, ...read(`${folder}/${tab.slug}.mdx`) }));
  // The first tab holds the front matter of the page.
  const { data } = tabs[0];
  const entry = data.component && components.find((each) => each.name === data.component);
  return { data, path, isIndex, body: tabs.flatMap((tab) => {
      const text = markdownOf(tab.source, entry, true);
      return text ? [`## ${tab.label}`, text] : [];
    }) };
}

const pages = AREAS.flatMap((area) =>
  readdirSync(join(ROOT, 'content/docs', area))
    .map((name) => readPage(area, name))
    .sort((a, b) => a.data.order - b.data.order),
);

const line = ({ data, path }) => `- [${data.title}](${SITE}/${path}.md): ${data.excerpt}`;
const listed = pages.filter((page) => !page.isIndex);

rmSync(join(ROOT, 'public/docs'), { recursive: true, force: true });
for (const { data, path, isIndex, body } of pages) {
  // The overview of an area has cards for its pages.
  if (isIndex) body.push(listed.filter((page) => page.data.area === data.area).map(line).join('\n'));
  const file = join(ROOT, 'public', `${path}.md`);
  mkdirSync(dirname(file), { recursive: true });
  const status = data.status ? `Status: ${data.status}. ` : '';
  writeFileSync(file, `${[`# ${data.title}`, `> ${data.excerpt}`, `${status}Version ${version}. The page with its examples: ${SITE}/${path}`, ...body].filter(Boolean).join('\n\n')}\n`);
}

const optional = ({ data, path }) => data.unlisted || /\/(changelog|older-releases|roadmap|contributing)$/.test(path);
const sections = AREAS.map((area) => {
  const own = listed.filter((page) => page.data.area === area && !optional(page));
  return `## ${area[0].toUpperCase()}${area.slice(1)}\n\n${own.map(line).join('\n')}`;
});
writeFileSync(
  join(ROOT, 'public/llms.txt'),
  `${[
    '# med.o Design System',
    '> An open-source design system for digital products: design tokens (`@med-o/design-tokens`) and accessible React components (`@med-o/ui`), built on React Aria.',
    `This is version ${version}. Every page of the docs is also plain text, at its address plus \`.md\`.`,
    bullets([
      `The facts about the installed components are in \`@med-o/ui/manifest.json\`: props, when to use each one, keyboard and classes. Look up one component at a time.`,
      `Props are named as in React Aria: \`onPress\`, \`isDisabled\`, \`isRequired\`.`,
      `Colors, spacing and radius come from the \`--medo-*\` variables, which bring Light and Dark. All of them are in \`@med-o/design-tokens/css/tokens.css\`.`,
    ]),
    ...sections,
    `## Optional\n\n${listed.filter(optional).map(line).join('\n')}`,
  ].join('\n\n')}\n`,
);
console.log(`Plain text: llms.txt and ${pages.length} pages in public/docs/.`);
