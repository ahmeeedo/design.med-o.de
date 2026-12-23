/**
 * The pictures of the component overview, as generated/previews.json: { page: { html, wide } }. Every entry of
 * components/component-previews.tsx is rendered with the installed @med-o/ui in jsdom, and its HTML is kept without
 * the parts that only matter in a running page: ids and what points to them, links, names and tab stops. The page
 * shows it as a picture (inert and hidden from screen readers, see components/component-overview.tsx).
 * Runs before `dev` and `build`, like facts.mjs. A component page without a preview, or a preview without a page,
 * stops it. jsdom instead of server rendering: an overlay renders into the document, never on the server.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import ts from 'typescript';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const SOURCE = 'components/component-previews.tsx';

/* The browser that the components expect. No media query matches: desktop, Light, motion allowed. */
const { window } = new JSDOM('<!doctype html><html lang="en"><body></body></html>', { pretendToBeVisual: true });
window.matchMedia = (media) => ({ matches: false, media, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
window.Element.prototype.getAnimations = () => [];
window.Element.prototype.scrollIntoView = () => {};
class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(window, { ResizeObserver: Observer, IntersectionObserver: Observer, CSS: { escape: (value) => value, supports: () => false } });
for (const key of Object.getOwnPropertyNames(window)) {
  if (!(key in globalThis)) Object.defineProperty(globalThis, key, { configurable: true, get: () => window[key] });
}
Object.defineProperties(globalThis, {
  window: { value: window, configurable: true },
  navigator: { value: window.navigator, configurable: true },
  // React Aria checks events against the window's own classes.
  Event: { value: window.Event, configurable: true },
  CustomEvent: { value: window.CustomEvent, configurable: true },
  IS_REACT_ACT_ENVIRONMENT: { value: true, writable: true },
});

mkdirSync(`${ROOT}generated`, { recursive: true });
const compiled = `${ROOT}generated/component-previews.mjs`;
const { outputText } = ts.transpileModule(readFileSync(`${ROOT}${SOURCE}`, 'utf8'), {
  compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
writeFileSync(compiled, outputText);

// After the globals: React and React Aria look for them when they load.
const { act, createElement } = await import('react');
const { createRoot } = await import('react-dom/client');
const { I18nProvider } = await import('react-aria-components');
const { PREVIEWS } = await import(compiled);

const pages = readdirSync(`${ROOT}content/docs/components`, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const problems = [
  ...pages.filter((page) => !PREVIEWS[page]).map((page) => `content/docs/components/${page}: no preview; add one to ${SOURCE}`),
  ...Object.keys(PREVIEWS).filter((page) => !pages.includes(page)).map((page) => `${SOURCE}: "${page}" is no component page`),
];

const DROP = ['id', 'for', 'name', 'href', 'tabindex', 'target', 'rel', 'form', 'popover'];
const POINTERS = /^(aria-(labelledby|describedby|controls|owns|activedescendant|details|errormessage)|data-(rac|react-aria-.*|key|collection|focused|focus-visible|focus-within|entering))$/;

/** The HTML of an element as a picture. */
function clean(root) {
  for (const element of [root, ...root.querySelectorAll('*')]) {
    if (element.tagName === 'SCRIPT' || element.tagName === 'TEMPLATE') element.remove();
    for (const { name } of [...element.attributes]) if (DROP.includes(name) || POINTERS.test(name)) element.removeAttribute(name);
    // The value of a field stands in a property; the HTML holds only the attribute.
    if (element.tagName === 'INPUT') element.toggleAttribute('checked', element.checked);
    element.style?.removeProperty('view-transition-name');
  }
  // A heading in a picture is no heading of the page.
  for (const heading of root.querySelectorAll('h1, h2, h3, h4, h5, h6')) {
    const text = window.document.createElement('div');
    for (const { name, value } of heading.attributes) text.setAttribute(name, value);
    text.append(...heading.childNodes);
    heading.replaceWith(text);
  }
  // Where an overlay stood on the screen says nothing here.
  for (const property of ['position', 'top', 'left', 'right', 'bottom', 'z-index', 'max-height']) root.style?.removeProperty(property);
  return root;
}

const previews = {};
for (const page of pages) {
  const preview = PREVIEWS[page];
  if (!preview) continue;
  const container = window.document.body.appendChild(window.document.createElement('div'));
  const root = createRoot(container);
  await act(async () => root.render(createElement(I18nProvider, { locale: 'en-US' }, preview.render())));
  await act(async () => new Promise((done) => setTimeout(done, 20)));
  const found = preview.part ? window.document.querySelector(preview.part) : container;
  if (!found?.childElementCount) problems.push(`${SOURCE}: "${page}" renders nothing${preview.part ? ` that matches ${preview.part}` : ''}`);
  else {
    const copy = clean(found.cloneNode(true));
    previews[page] = { html: preview.part ? copy.outerHTML : copy.innerHTML, wide: Boolean(preview.wide) };
  }
  await act(async () => root.unmount());
  window.document.body.replaceChildren();
}

if (problems.length) {
  console.error(`previews:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
writeFileSync(`${ROOT}generated/previews.json`, `${JSON.stringify(previews, null, 1)}\n`);
console.log(`generated/previews.json: ${Object.keys(previews).length} component previews, ${Math.round(JSON.stringify(previews).length / 1000)} kB`);
// React Aria keeps timers that would hold the process open.
process.exit(0);
