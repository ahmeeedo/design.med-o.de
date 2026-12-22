/**
 * Follows the Getting started page word for word in a new Next.js app and a new Vite app, and builds both: the create
 * commands, the install commands, the CSS file and the code come from content/docs/overview/getting-started.mdx, so a
 * step that does not work, or a template that changed, fails here and not at a reader's desk.
 *   --packages=<a.tgz>,<b.tgz>  installs these files instead of @med-o/* from npm (a release that is not out yet)
 *   --tool=vite | next          one of the two
 * Node only. Needs network access for npm; the projects stand in a temp folder. In CI: the job "getting-started".
 */
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const PAGE = 'content/docs/overview/getting-started.mdx';
const source = readFileSync(join(ROOT, PAGE), 'utf8');
const option = (name) => process.argv.find((arg) => arg.startsWith(`--${name}=`))?.split('=')[1];

/** Every code block of the page as { title, code, section }. */
const blocks = [];
let section = '';
let open;
for (const line of source.split(/\r?\n/)) {
  if (!open && line.startsWith('## ')) section = line.slice(3);
  const fence = /^```(\w*)(.*)$/.exec(line);
  if (fence && !open) open = { title: /title="([^"]*)"/.exec(fence[2])?.[1], section, code: [] };
  else if (fence) {
    blocks.push({ ...open, code: `${open.code.join('\n')}\n` });
    open = undefined;
  } else open?.code.push(line);
}

const fail = (message) => {
  throw new Error(`${PAGE}: ${message}`);
};
const block = (heading, title) =>
  blocks.find((b) => b.section === heading && b.title === title)?.code ?? fail(`no block titled "${title}" under "${heading}"`);
/** The first line of a block names its file: "// app/providers.tsx". */
const fileOf = (code) => /^\/\/ ([\w./-]+\.\w+)$/m.exec(code)?.[1] ?? fail(`no file name in the first line of\n${code}`);

/** The packages of <Install packages={['…', '…']} />, one string per command. */
const install = /<Install packages=\{\[([^\]]+)\]\}/.exec(source)?.[1].match(/'([^']+)'/g)?.map((list) => list.slice(1, -1)) ?? fail('no <Install> block');
const local = option('packages')?.split(',').map((file) => JSON.stringify(resolve(file))).join(' ');
const commands = install.map((list) => `npm install ${local ? list.replaceAll(/@med-o\/\S+/g, '').trim() : list}`);
if (local) commands.unshift(`npm install ${local}`);

const work = mkdtempSync(join(tmpdir(), 'medo-getting-started-'));
const run = (command, cwd) => {
  console.log(`\n$ ${command}`);
  execSync(command, { cwd, stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, NODE_PATH: '', NEXT_TELEMETRY_DISABLED: '1', npm_config_yes: 'true' } });
};

const TOOLS = { next: 'Next.js', vite: 'Vite' };
const CSS = { next: 'app/globals.css', vite: 'src/index.css' };

function follow(tool) {
  const title = TOOLS[tool];
  const cwd = join(work, tool);
  mkdirSync(cwd);
  run(block('Before you start', title).trim(), cwd);
  const app = join(cwd, 'my-app');
  run('npm install --no-audit --no-fund', app);
  for (const command of commands) run(`${command} --no-audit --no-fund`, app);

  const write = (path, code) => {
    mkdirSync(dirname(join(app, path)), { recursive: true });
    writeFileSync(join(app, path), code);
  };
  // “Both templates import that file already”: true only while the file is there.
  if (!existsSync(join(app, CSS[tool]))) fail(`the ${title} template has no ${CSS[tool]} any more`);
  write(CSS[tool], block('Import the styles and fonts', 'globals.css'));
  if (tool === 'vite') rmSync(join(app, 'src/App.css'), { force: true });
  for (const heading of ['Set the language and the toasts', 'Build a first screen']) {
    const code = block(heading, title);
    write(fileOf(code), code);
  }
  if (tool === 'next') write('app/layout.tsx', block('Set the language and the toasts', 'app/layout.tsx'));
  run('npm run build', app);

  // Then the same app with Tailwind CSS, from the last section.
  const config = block('With Tailwind CSS', title);
  run(`${/^\/\/ (npm install .+)$/m.exec(config)?.[1] ?? fail(`no install command for Tailwind in ${title}`)} --no-audit --no-fund`, app);
  write(/^\/\/ ([\w.-]+\.m?[jt]s)$/m.exec(config)[1], config);
  write(CSS[tool], block('With Tailwind CSS', 'globals.css'));
  run('npm run build', app);
  console.log(`\n✓ ${title}: the page builds, with and without Tailwind CSS.`);
  return app;
}

try {
  for (const tool of option('tool') ? [option('tool')] : Object.keys(TOOLS)) follow(tool);
} finally {
  if (process.argv.includes('--keep')) console.log(`Kept: ${work}`);
  else rmSync(work, { recursive: true, force: true });
}
