/**
 * The code behind the live examples of the component and pattern pages, for “Show code”: public/example-code/<page>.json
 * with { id: { code, tokens } } per page; a pattern's file is pattern-<page>.json, because some share a component's name. Runs before `dev` and `build`. The page loads its file on the first press, so the
 * code costs nothing until somebody asks for it.
 *
 * The code is taken from the files the page renders, so it cannot differ from what runs:
 *   <Example><Button>Save</Button></Example>   the JSX in the MDX, with the imports it needs.
 *   <Example><DialogCreate /></Example>        the function in the route's files, with the imports, constants and
 *                                              helpers it uses.
 * An example that takes props is followed by its call as the page writes it. A name that is found nowhere fails the
 * build. The ids come from components/example-frames.ts. `npm run check:samples` type-checks the result.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createProcessor } from '@mdx-js/mdx';
import { highlight } from '@med-o/ui/highlight';
import * as prettier from 'prettier';
import ts from 'typescript';
import { exampleFrames, hasNoCode, screenOf } from '../components/example-frames.ts';
import { getComponents } from '../components/manifest.ts';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const CONTENT = join(ROOT, 'content/docs/components');
const ROUTES = join(ROOT, 'app/docs/components');
const PATTERNS = join(ROOT, 'content/docs/patterns');
const PATTERN_EXAMPLES = join(ROOT, 'components/patterns');
const SCREENS = join(ROOT, 'components/screens');
const OUT = join(ROOT, 'public/example-code');
/** Fits the code block of the content column without scrolling sideways. */
const FORMAT = { parser: 'typescript', singleQuote: true, printWidth: 84 };

/** Where each name of the library is imported from; a name of several pages has the same path or an equal one. */
const LIBRARY = new Map((await getComponents()).flatMap((c) => c.parts).map((part) => [part.name, part.import]));

/* ---------- one source file: its imports and declarations by name ---------- */

const files = new Map();

function readSource(path) {
  if (files.has(path)) return files.get(path);
  const text = readFileSync(path, 'utf8');
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const imports = new Map();
  const declarations = new Map();
  for (const statement of source.statements) {
    if (ts.isImportDeclaration(statement)) {
      const from = statement.moduleSpecifier.text;
      const clause = statement.importClause;
      if (!clause) continue;
      if (clause.name) imports.set(clause.name.text, { from, form: 'default' });
      const bindings = clause.namedBindings;
      if (bindings && ts.isNamespaceImport(bindings)) imports.set(bindings.name.text, { from, form: 'namespace' });
      if (bindings && ts.isNamedImports(bindings)) {
        for (const element of bindings.elements) {
          const spec = `${element.propertyName ? `${element.propertyName.text} as ` : ''}${element.name.text}`;
          imports.set(element.name.text, { from, form: 'named', spec, type: clause.isTypeOnly || element.isTypeOnly });
        }
      }
    } else if (ts.isVariableStatement(statement)) {
      for (const { name } of statement.declarationList.declarations) {
        const names = ts.isIdentifier(name) ? [name] : name.elements.filter(ts.isBindingElement).map((e) => e.name);
        for (const n of names) declarations.set(n.getText(), statement);
      }
    } else if (statement.name) {
      declarations.set(statement.name.text, statement);
    }
  }
  const file = { path, source, imports, declarations };
  files.set(path, file);
  return file;
}

/** The names a piece of code uses, without the ones that only label something (a property, a JSX attribute). */
function namesIn(node) {
  const names = new Set();
  const visit = (n) => {
    if (ts.isIdentifier(n)) {
      const parent = n.parent;
      const label =
        (ts.isPropertyAccessExpression(parent) && parent.name === n) ||
        (ts.isJsxAttribute(parent) && parent.name === n) ||
        ((ts.isPropertyAssignment(parent) || ts.isPropertySignature(parent) || ts.isMethodSignature(parent) || ts.isParameter(parent)) && parent.name === n) ||
        (ts.isBindingElement(parent) && (parent.propertyName === n || parent.name === n));
      if (!label) names.add(n.text);
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
  return names;
}

/** The file a relative import names. */
const fileOf = (from, base) => ['.tsx', '.ts'].map((ext) => resolve(dirname(base), `${from}${ext}`)).find(existsSync);

/**
 * Follows a name through the route's files: the declarations it needs, in the order of their files, and the imports
 * from packages.
 */
function collect(path, name, bundle) {
  const file = readSource(path);
  const imported = file.imports.get(name);
  if (imported) {
    if (!imported.from.startsWith('.')) {
      bundle.imports.set(name, imported);
      return true;
    }
    const target = fileOf(imported.from, path);
    if (!target) throw new Error(`${path}: cannot follow the import ${imported.from}`);
    return collect(target, name, bundle);
  }
  const statement = file.declarations.get(name);
  if (!statement) return false;
  if (bundle.statements.has(statement)) return true;
  bundle.statements.set(statement, file);
  for (const used of namesIn(statement)) if (used !== name) collect(path, used, bundle);
  return true;
}

/* ---------- writing the code ---------- */

/** The statement as written, without the comment above it: that one speaks about the docs page. */
function textOf(statement, isMain) {
  const text = statement.getText();
  return isMain ? text.replace(/^(?!export )/, 'export ') : text.replace(/^export /, '');
}

/** React first, then the packages A to Z, then the library. */
function importLines(imports) {
  const rank = (from) => (from === 'react' ? 0 : from.startsWith('@med-o/') ? 2 : 1);
  const groups = Map.groupBy([...imports], ([, spec]) => spec.from);
  return [...groups]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .flatMap(([from, list]) => {
      const lines = [];
      for (const [name, spec] of list) if (spec.form !== 'named') lines.push(`import ${spec.form === 'namespace' ? `* as ${name}` : name} from '${from}';`);
      const named = list.filter(([, spec]) => spec.form === 'named').sort(([a, x], [b, y]) => Number(Boolean(x.type)) - Number(Boolean(y.type)) || a.localeCompare(b));
      const onlyTypes = named.every(([, spec]) => spec.type);
      if (named.length) lines.push(`import ${onlyTypes ? 'type ' : ''}{ ${named.map(([, s]) => (s.type && !onlyTypes ? `type ${s.spec}` : s.spec)).join(', ')} } from '${from}';`);
      return lines;
    });
}

/** The names of the JSX tags in a piece of MDX. */
const tagsIn = (jsx) => {
  const source = ts.createSourceFile('example.tsx', `<>${jsx}</>`, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const tags = new Set();
  const visit = (node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) tags.add(node.tagName.getText().split('.')[0]);
    ts.forEachChild(node, visit);
  };
  visit(source);
  return [...tags].filter((tag) => /^[A-Z]/.test(tag));
};

/** The files of a component's route that can hold an example. */
const routeFiles = (page) => ['examples.tsx', 'playground.tsx', 'page.tsx'].map((file) => join(ROUTES, page, '[[...tab]]', file));

/** The code of one example: `jsx` is what stands between the tags of its block, `sources` the files that can declare it. */
function codeOf(sources, jsx) {
  const bundle = { imports: new Map(), statements: new Map() };
  const own = [];
  for (const tag of tagsIn(jsx)) {
    const path = sources.find((f) => existsSync(f) && readSource(f).declarations.has(tag));
    if (path) {
      own.push(tag);
      collect(path, tag, bundle);
    } else if (LIBRARY.has(tag)) {
      bundle.imports.set(tag, { from: LIBRARY.get(tag), form: 'named', spec: tag });
    } else {
      throw new Error(`<${tag}> is neither in the page's examples nor in the library`);
    }
  }
  // Helpers before what uses them: files as they were reached last to first, statements in the order of their file.
  const order = [...new Set([...bundle.statements.values()])].reverse();
  const statements = [...bundle.statements].sort(([a, fa], [b, fb]) => order.indexOf(fa) - order.indexOf(fb) || a.pos - b.pos);
  const isMain = (statement) => own.some((name) => bundle.statements.get(statement)?.declarations.get(name) === statement);
  const body = statements.map(([statement]) => textOf(statement, isMain(statement)));

  // An example without props is complete; everything else is shown the way the page uses it.
  const plain = /^<(\w+)\s*\/>$/.exec(jsx);
  if (!(plain && own.includes(plain[1]))) {
    const single = /^<[\s\S]*>$/.test(jsx) && ts.createSourceFile('x.tsx', `(${jsx})`, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX).parseDiagnostics.length === 0;
    body.push(`export function Example() {\n  return (${single ? jsx : `<>${jsx}</>`});\n}`);
  }
  return `${importLines(bundle.imports).join('\n')}\n\n${body.join('\n\n')}\n`;
}

/* ---------- every page ---------- */

const processor = createProcessor();
const problems = [];
let total = 0;
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

/** Writes the code of one content file's examples to <name>.json. */
async function writePage(name, file, sources) {
  // The front matter goes, as in docs-content.ts; the positions count from the text that is parsed.
  const text = readFileSync(join(ROOT, file), 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  const examples = {};
  for (const [index, frame] of exampleFrames(processor.parse(text)).entries()) {
    const children = frame.children ?? [];
    const screen = screenOf(frame);
    if ((!children.length && !screen) || hasNoCode(frame)) continue;
    const jsx = screen ? `<${screen} />` : text.slice(children[0].position.start.offset, children.at(-1).position.end.offset).trim();
    try {
      // The screens link to each other below /screens/ on this site, and below / in an app.
      const code = (await prettier.format(codeOf(sources, jsx).replaceAll("'/screens/", "'/"), FORMAT)).trimEnd();
      examples[index + 1] = { code, tokens: await highlight(code, 'tsx') };
      total += 1;
    } catch (error) {
      problems.push(`${file}, example ${index + 1}: ${error.message}\n    ${jsx.slice(0, 120)}`);
    }
  }
  if (Object.keys(examples).length || !name.startsWith('pattern-')) writeFileSync(join(OUT, `${name}.json`), JSON.stringify(examples));
}

// A component page is a folder; index.mdx is the overview of the area.
for (const { name } of readdirSync(CONTENT, { withFileTypes: true }).filter((entry) => entry.isDirectory())) {
  await writePage(name, `content/docs/components/${name}/guidelines.mdx`, routeFiles(name));
}
for (const name of readdirSync(PATTERNS).filter((file) => file !== 'index.mdx').map((file) => file.replace(/\.mdx$/, ''))) {
  await writePage(`pattern-${name}`, `content/docs/patterns/${name}.mdx`, [PATTERN_EXAMPLES, SCREENS].map((dir) => join(dir, `${name}.tsx`)));
}

/* The stages of the Playgrounds that are compositions, as modules of their own, for scripts/overlay-pictures.mjs. */
const stages = {};
for (const page of readdirSync(ROUTES, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)) {
  const stage = /stage: (\w+)/.exec(readFileSync(join(ROUTES, page, '[[...tab]]/page.tsx'), 'utf8'))?.[1];
  if (stage) stages[page] = { stage, code: codeOf(routeFiles(page), `<${stage} />`) };
}
mkdirSync(join(ROOT, 'generated'), { recursive: true });
writeFileSync(join(ROOT, 'generated/playground-stages.json'), JSON.stringify(stages));

if (problems.length) {
  console.error(`example-code: ${problems.length} examples without code:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`example-code: ${total} examples written to public/example-code/.`);
