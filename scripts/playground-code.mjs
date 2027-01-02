/**
 * The code under the Playgrounds, as generated/playground-code.json: for every component page the sample of
 * components/playground-samples.tsx in the pieces components/playground-code.ts puts together, with what every option
 * of its settings writes and the imports it can need. The text is the one of the source file, set by Prettier and
 * colored by the library's highlighter here, so the browser only joins lines.
 * Runs before `dev` and `build`. It stops when a page has no sample, when an option stands for an element and the
 * sample does not say which, and when the sample leaves out a prop the Playground starts with: the code would then
 * differ from the stage. `npm run check:samples` type-checks what comes out, with every option.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { highlight } from '@med-o/ui/highlight';
import * as prettier from 'prettier';
import ts from 'typescript';
import { getComponents } from '../components/manifest.ts';
import { LINE, playgroundCode } from '../components/playground-code.ts';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const SOURCE = 'components/playground-samples.tsx';
const CONTENT = `${ROOT}content/docs/components`;

const manifest = await getComponents();
const problems = [];

/* ---------- the source file ---------- */

const file = ts.createSourceFile(SOURCE, readFileSync(`${ROOT}${SOURCE}`, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
/** Where the library says each of its names is imported from: its subpath, not the whole package. */
const LIBRARY = new Map(manifest.flatMap((component) => component.parts).map((part) => [part.name, part.import]));
const IMPORTS = new Map();
let samples;
for (const statement of file.statements) {
  if (ts.isImportDeclaration(statement) && !statement.importClause?.isTypeOnly) {
    const from = statement.moduleSpecifier.text;
    for (const { name, propertyName } of statement.importClause.namedBindings.elements) {
      const path = from.startsWith('@med-o/ui') ? LIBRARY.get(name.text) : from;
      if (!path) problems.push(`${SOURCE}: the manifest of the library does not know ${name.text}`);
      IMPORTS.set(name.text, propertyName ? { name: propertyName.text, as: name.text, from: path } : { name: name.text, from: path });
    }
  }
  if (ts.isVariableStatement(statement)) samples = statement.declarationList.declarations[0].initializer;
}

const keyOf = (property) => property.name.text;
const entriesOf = (object) => new Map((object?.properties ?? []).map((property) => [keyOf(property), property.initializer]));
const bare = (node) => (ts.isParenthesizedExpression(node) ? bare(node.expression) : node);

/** The text of a node, without the types of parameters: TypeScript knows them where the code is pasted. */
function textOf(node) {
  let text = node.getText();
  const types = [];
  const visit = (n) => {
    if (ts.isParameter(n) && n.type) types.push([n.name.end, n.type.end]);
    ts.forEachChild(n, visit);
  };
  visit(node);
  for (const [start, end] of types.reverse()) text = text.slice(0, start - node.getStart()) + text.slice(end - node.getStart());
  return text;
}

/* ---------- formatting ---------- */

async function format(code, indent = 0) {
  try {
    return (await prettier.format(code, { parser: 'typescript', singleQuote: true, printWidth: LINE - indent })).trimEnd().replace(/;$/, '');
  } catch (error) {
    throw new Error(`${SOURCE}: this is no code: ${code}\n${error.message}`);
  }
}
/** Long enough that Prettier gives every prop and the content lines of their own. Two props, as it leaves one alone beside the tag. */
const LONG = `data-long="${'x'.repeat(LINE)}" data-end`;
/** Takes the first `by` spaces off a line of tokens. */
const outdent = ([first, ...rest], by) => (first === undefined ? [] : first.content.length === by ? rest : [{ ...first, content: first.content.slice(by) }, ...rest]);

/** A prop as it is written, in lines of tokens. */
async function attribute(text, indent) {
  const lines = await highlight(await format(`<X ${text} ${LONG} />`, indent), 'tsx');
  return lines.slice(1, -3).map((line) => outdent(line, 2));
}
/** What stands between the tags of an element, in lines of tokens. */
async function content(text, indent) {
  if (!text.trim()) return [];
  const lines = await highlight(await format(`<X ${LONG}>${text}</X>`, indent), 'tsx');
  const start = lines.findIndex((line) => line.length === 1 && line[0].content === '>');
  return lines.slice(start + 1, -1).map((line) => outdent(line, 2));
}

/** One property of an option as a prop, or as the content for `children`. */
async function change(name, node, indent) {
  const value = bare(node);
  if (name === 'children') {
    const inner = ts.isJsxFragment(value) ? value.children.map((child) => child.getText()).join('') : ts.isStringLiteral(value) ? value.text : value.getText();
    return { content: await content(inner, indent) };
  }
  if (ts.isIdentifier(value) && value.text === 'undefined') return { attribute: { name } };
  const text = value.kind === ts.SyntaxKind.TrueKeyword ? name : ts.isStringLiteral(value) && !value.text.includes('"') ? `${name}="${value.text}"` : `${name}={${textOf(value)}}`;
  return { attribute: { name, lines: await attribute(text, indent) } };
}

/* ---------- every page ---------- */

/** Types whose value is no text: an element, a function, an object or a list. */
const NO_TEXT = /ReactNode|=>|\[\]|\{|Action\b/;
const CHOICE = new Set(['inline-radio', 'radio', 'select']);

const pages = {};
for (const page of readdirSync(CONTENT, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)) {
  const name = /^component: (.+)$/m.exec(readFileSync(`${CONTENT}/${page}/guidelines.mdx`, 'utf8'))?.[1].replace(/^(['"])(.*)\1$/, '$2');
  const component = manifest.find((each) => each.name === name);
  // A function such as toast() has no element, and its Playground shows no code.
  if (!component?.import.name) continue;
  const entry = entriesOf(entriesOf(samples).get(page));
  if (!entry.size) {
    problems.push(`${SOURCE}: no sample for "${page}"`);
    continue;
  }
  const tag = entry.get('tag')?.text ?? component.import.name;
  const source = bare(entry.get('code').body);

  // The settings of the Playground: the switches and choices, or the ones the route names (componentRoute).
  const picked = /\bcontrols: \[([^\]]*)\]/.exec(readFileSync(`${ROOT}app/docs/components/${page}/[[...tab]]/page.tsx`, 'utf8'))?.[1];
  const controls = (component.playground?.controls ?? []).filter(({ name, control }) => (control === 'boolean' || CHOICE.has(control)) && (picked === undefined || picked.includes(`'${name}'`)));

  // The elements that take the settings leave the sample, and a short name keeps their place while the rest is formatted.
  const targets = [];
  const find = (node) => {
    const opening = ts.isJsxElement(node) ? node.openingElement : ts.isJsxSelfClosingElement(node) ? node : undefined;
    if (opening?.tagName.getText() === tag) targets.push({ node, opening });
    else ts.forEachChild(node, find);
  };
  if (controls.length) find(source);
  if (controls.length && !targets.length) problems.push(`${SOURCE}: the sample of "${page}" has no <${tag}>`);
  let text = source.getText();
  for (const [i, { node }] of [...targets.entries()].reverse()) text = `${text.slice(0, node.getStart() - source.getStart())}<T${i} />${text.slice(node.end - source.getStart())}`;
  const formatted = await format(text);
  const plain = formatted.split('\n');
  const lines = [];
  for (const [i, tokens] of (await highlight(formatted, 'tsx')).entries()) {
    const target = targets[/<T(\d+) \/>/.exec(plain[i])?.[1]];
    if (!target) {
      lines.push(tokens);
      continue;
    }
    if (!/^\s*<T\d+ \/>$/.test(plain[i])) problems.push(`${SOURCE}: "${page}": <${tag}> takes the settings, so it has to stand on a line of its own`);
    const indent = /^\s*/.exec(plain[i])[0].length;
    const attributes = [];
    for (const property of target.opening.attributes.properties) attributes.push({ name: property.name.getText(), lines: await attribute(textOf(property), indent) });
    lines.push({ indent, attributes, content: await content(ts.isJsxElement(target.node) ? target.node.children.map((child) => child.getText()).join('') : '', indent) });
  }
  const indent = Math.max(0, ...lines.filter((line) => !Array.isArray(line)).map((line) => line.indent));
  const given = new Set(targets.flatMap(({ opening }) => opening.attributes.properties.map((property) => property.name.getText())));

  // What every option of a setting writes: what the sample says, or else the prop with the option as its value.
  const own = entriesOf(entry.get('settings'));
  const settings = {};
  for (const control of controls) {
    const isSwitch = control.control === 'boolean';
    const prop = component.props.find((each) => each.name === control.name);
    const options = isSwitch ? ['true', 'false'] : control.options.map((option) => (option === null ? 'none' : String(option)));
    const start = isSwitch ? String(control.default === true) : String(control.default ?? options[0]);
    const byHand = entriesOf(own.get(control.name));
    own.delete(control.name);
    for (const option of byHand.keys()) if (!options.includes(option) || option === start) problems.push(`${SOURCE}: "${page}": ${control.name} has no option "${option}" besides its default`);
    const isOn = isSwitch ? start === 'true' : start !== 'none';
    if (isOn && prop?.default !== undefined && prop.default.replace(/^'|'$/g, '') !== start && !given.has(control.name)) {
      problems.push(`${SOURCE}: "${page}": the Playground starts with ${control.name} "${start}", which is not the default of the component, so the sample has to name it`);
    }
    settings[control.name] = {};
    for (const option of options.filter((each) => each !== start)) {
      const made = { attributes: [] };
      if (byHand.has(option)) {
        for (const [key, node] of entriesOf(byHand.get(option))) {
          const result = await change(key, node, indent);
          if (result.attribute) made.attributes.push(result.attribute);
          if (result.content) made.content = result.content;
        }
      } else if (option === 'none' || (option === 'false' && prop?.default !== 'true')) {
        made.attributes.push({ name: control.name });
      } else if (!isSwitch && (!prop || control.mapping || NO_TEXT.test(prop.type ?? ''))) {
        problems.push(`${SOURCE}: "${page}": the option "${option}" of ${control.name} is a name of this site, so the sample has to say what it writes`);
      } else {
        const value = option === 'true' ? control.name : isSwitch || typeof control.options.find((each) => String(each) === option) === 'number' ? `${control.name}={${option}}` : `${control.name}="${option}"`;
        made.attributes.push({ name: control.name, lines: await attribute(value, indent) });
      }
      settings[control.name][option] = made;
    }
  }
  for (const unknown of own.keys()) problems.push(`${SOURCE}: "${page}": the Playground has no setting "${unknown}"`);

  // Only names of imports count; what the code can need is narrowed to what it shows in playground-code.ts.
  const names = new Set();
  const collect = (node) => {
    if (ts.isIdentifier(node) && IMPORTS.has(node.text)) names.add(node.text);
    ts.forEachChild(node, collect);
  };
  for (const part of entry.values()) collect(part);
  pages[page] = { tag, lines, settings, imports: [...names].map((each) => IMPORTS.get(each)) };

  // The pieces and the highlighter agree: joined, they are what it makes of the whole code.
  const { code, tokens } = playgroundCode(pages[page], {});
  const roles = (all) => all.map((line) => line.flatMap((token) => [...token.content].map((char) => (char === ' ' ? char : `${char}${token.role ?? ''}`))).join(''));
  const [ours, theirs] = [roles(tokens), roles(await highlight(code, 'tsx'))];
  const line = ours.findIndex((each, i) => each !== theirs[i]);
  if (line >= 0) problems.push(`${SOURCE}: "${page}": the colors of the code differ from highlight() of @med-o/ui in line ${line + 1}:\n    ${ours[line]}\n    ${theirs[line]}`);
}
for (const page of entriesOf(samples).keys()) if (!pages[page]) problems.push(`${SOURCE}: "${page}" is no component page with a Playground`);

if (problems.length) {
  console.error(`playground-code:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
mkdirSync(`${ROOT}generated`, { recursive: true });
writeFileSync(`${ROOT}generated/playground-code.json`, JSON.stringify(pages));
console.log(`generated/playground-code.json: ${Object.keys(pages).length} samples, ${Math.round(JSON.stringify(pages).length / 1000)} kB`);
