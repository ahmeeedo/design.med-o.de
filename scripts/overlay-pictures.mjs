/**
 * What the examples of the overlay components open, as generated/overlay-pictures.json: { "dialog/3": html }. The page
 * of a Dialog or a Menu would otherwise show nothing but buttons. This mounts the code of each example (as “Show code”
 * shows it, public/example-code/), presses its trigger in jsdom and keeps the HTML of the overlay. The example frame
 * shows it as a picture above the live trigger (components/component-example.tsx), and so does the Playground, whose
 * picture follows the settings: public/playground-pictures/<page>.json.
 * Runs before `dev` and `build`, after example-code.mjs. An example that opens nothing stops it, unless NONE names it.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { clean, compile, window } from './dom.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = `${ROOT}generated/overlay-examples`;

/**
 * The pages whose examples are a trigger: the element that opens, the component in the manifest and the controls of
 * its Playground that change how the overlay looks.
 */
const PAGES = {
  'alert-dialog': { component: 'Alert Dialog', part: '.medo-dialog', look: ['tone'] },
  'bottom-sheet': { component: 'Bottom Sheet', part: '.medo-sheet', look: [] },
  dialog: { component: 'Dialog', part: '.medo-dialog, .medo-sheet', look: ['size', 'overlay', 'primaryAction', 'showClose'] },
  drawer: { component: 'Drawer', part: '.medo-drawer', look: ['side', 'size', 'footer'] },
  menu: { component: 'Menu', part: '.medo-menu-popover, .medo-sheet', look: ['overlay'] },
  popover: { component: 'Popover', part: '.medo-popover, .medo-sheet', look: ['size', 'overlay', 'primaryAction'] },
  toast: { component: 'Toast', part: '.medo-toast', look: ['action'] },
  tooltip: { component: 'Tooltip', part: '.medo-tooltip', look: [] },
};
/** Examples that open nothing here: the tag shows its tooltip only when the browser has cut its label. */
const NONE = new Set(['tooltip/4']);

const { act, createElement } = await import('react');
const { createRoot } = await import('react-dom/client');
const { I18nProvider } = await import('react-aria-components');
const { ToastRegion, toast } = await import('@med-o/ui/toast');
const { document } = window;

const settle = (ms = 20) => act(async () => new Promise((done) => setTimeout(done, ms)));

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const pictures = {};
const problems = [];

/** Mounts a component, presses its trigger and returns the HTML of what opens, or undefined. */
async function open(Component, props, part) {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  await act(async () => root.render(createElement(I18nProvider, { locale: 'en-US' }, createElement(Component, props), createElement(ToastRegion))));
  await settle();
  const trigger = container.querySelector('button:not([disabled]), a[href]');
  // Tab first: a tooltip opens for the keyboard focus only.
  await act(async () => {
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    trigger?.focus();
  });
  await settle();
  if (!document.querySelector(part)) await act(async () => trigger?.click());
  await settle();
  // A menu waits for a real pointer or for the arrow key.
  if (!document.querySelector(part)) {
    await act(async () => trigger?.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })));
    await settle();
  }
  const found = document.querySelector(part);
  const html = found && clean(found.cloneNode(true)).outerHTML;
  await act(async () => {
    toast.clear();
    root.unmount();
  });
  document.body.replaceChildren();
  return html;
}

/** The component a module exports last: the example itself, its helpers come before. */
async function load(name, code) {
  const file = `${OUT}/${name}.mjs`;
  writeFileSync(file, compile(code));
  const main = [...code.matchAll(/^export (?:async )?function (\w+)/gm)].at(-1)?.[1];
  return (await import(file))[main];
}

for (const [page, { part }] of Object.entries(PAGES)) {
  const examples = JSON.parse(readFileSync(`${ROOT}public/example-code/${page}.json`, 'utf8'));
  for (const [number, { code }] of Object.entries(examples)) {
    const id = `${page}/${number}`;
    const html = await open(await load(`${page}-${number}`, code), {}, part);
    if (html) pictures[id] = html;
    else if (!NONE.has(id)) problems.push(`${id} opens nothing that matches ${part}`);
  }
}

/*
 * The Playground: a picture for every combination of the controls that change the look, so the stage follows the
 * settings. The page holds the first one; the others are a file it loads with the first change.
 */
const stages = JSON.parse(readFileSync(`${ROOT}generated/playground-stages.json`, 'utf8'));
const components = JSON.parse(readFileSync(`${ROOT}node_modules/@med-o/ui/dist/manifest.json`, 'utf8')).components;
const PUBLIC = `${ROOT}public/playground-pictures`;
rmSync(PUBLIC, { recursive: true, force: true });
mkdirSync(PUBLIC, { recursive: true });
let combinations = 0;
for (const [page, { part, component, look }] of Object.entries(PAGES)) {
  const all = components.find((entry) => entry.name === component).playground.controls;
  const controls = look.map((name) => {
    const control = all.find((entry) => entry.name === name);
    if (!control) throw new Error(`${page}: ${component} has no control "${name}"`);
    const options = control.control === 'boolean' ? [false, true] : control.options.map((option) => option ?? 'none');
    return { name, options, first: control.default ?? options[0] };
  });
  const sets = controls.reduce((list, { name, options }) => list.flatMap((set) => options.map((option) => ({ ...set, [name]: option }))), [{}]);
  const Stage = await load(`${page}-stage`, stages[page].code);
  // Many settings look the same, so every picture is there once: { keys: { "md,auto": 0 }, html: ["…"] }.
  const keys = {};
  const html = [];
  for (const set of sets) {
    const key = look.map((name) => set[name]).join(',');
    const picture = await open(Stage, set, part);
    if (!picture) {
      problems.push(`the Playground of ${page} opens nothing with ${key}`);
      continue;
    }
    if (!html.includes(picture)) html.push(picture);
    keys[key] = html.indexOf(picture);
    combinations += 1;
  }
  pictures[`${page}/playground`] = { look, first: html[keys[controls.map((control) => control.first).join(',')]] };
  writeFileSync(`${PUBLIC}/${page}.json`, JSON.stringify({ keys, html }));
}

if (problems.length) {
  console.error(`overlay-pictures:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
writeFileSync(`${ROOT}generated/overlay-pictures.json`, `${JSON.stringify(pictures, null, 1)}\n`);
console.log(`generated/overlay-pictures.json: ${Object.keys(pictures).length} pictures, ${combinations} settings of the Playgrounds`);
process.exit(0);
