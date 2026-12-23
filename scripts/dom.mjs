/**
 * A document for scripts that draw components without a browser: jsdom with the few things React Aria asks for, React's
 * act() and a cleaner that turns rendered HTML into a picture. Used by previews.mjs (the component overview) and
 * overlay-pictures.mjs (what an example opens). Import it before React and the library: they look for a window when
 * they load, so a script imports them with `await import()` after this file.
 */
import { JSDOM } from 'jsdom';
import ts from 'typescript';

/* The browser that the components expect. No media query matches: desktop, Light, motion allowed. */
export const { window } = new JSDOM('<!doctype html><html lang="en"><body></body></html>', { pretendToBeVisual: true });
window.matchMedia = (media) => ({ matches: false, media, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
window.Element.prototype.getAnimations = () => [];
window.Element.prototype.scrollIntoView = () => {};
window.Element.prototype.scrollTo = () => {};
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

/** TSX as a module that Node can load. Write it below the repo, so its imports find node_modules. */
export const compile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

const DROP = ['role', 'id', 'for', 'name', 'href', 'tabindex', 'target', 'rel', 'form', 'popover'];
const POINTERS = /^(aria-(labelledby|describedby|controls|owns|activedescendant|details|errormessage)|data-(rac|react-aria-.*|key|collection|focused|focus-visible|focus-within|entering))$/;

/** The HTML of an element as a picture. */
export function clean(root) {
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

