/**
 * Opens the site search from a page, and keeps what people type while it opens. The dialog belongs to the header
 * (components/site-header.tsx), which listens for this event; a page such as the 404 page only asks for it.
 */
export const OPEN_SEARCH = 'site:open-search';

export const openSiteSearch = () => window.dispatchEvent(new Event(OPEN_SEARCH));

const isField = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

let stop: (() => void) | undefined;

/**
 * Keeps the keys that are typed between the press and the moment the field has the focus, and then writes them into
 * it. The search is a script of its own, so the first time this takes long enough to lose the first letters. The
 * text arrives as an input event, so the search hears of it as if it had been typed there. Returns what ends it, for
 * a search that does not come.
 */
export function keepTypedKeys({ onCancel }: { onCancel: () => void }) {
  stop?.();
  let typed = '';
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing || isField(event.target)) return;
    if (event.key === 'Escape') {
      stop?.();
      onCancel();
    } else if (event.key === 'Backspace') typed = typed.slice(0, -1);
    else if (event.key.length === 1) typed += event.key;
    // Tab and the arrow keys keep their meaning. Enter would press the button again that opened the search.
    else if (event.key !== 'Enter') return;
    event.preventDefault();
    event.stopPropagation();
  };
  const onFocus = ({ target }: FocusEvent) => {
    if (!(target instanceof HTMLInputElement) || !target.closest('[role="dialog"]')) return;
    stop?.();
    if (!typed) return;
    // After this focus event, when the field is ready to be typed in.
    setTimeout(() => {
      // React keeps the value of a field itself and only listens to a change that goes past it.
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(target, typed + target.value);
      target.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
    });
  };
  window.addEventListener('keydown', onKeyDown, true);
  document.addEventListener('focusin', onFocus);
  stop = () => {
    window.removeEventListener('keydown', onKeyDown, true);
    document.removeEventListener('focusin', onFocus);
    stop = undefined;
  };
  return stop;
}
