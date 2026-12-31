/**
 * The examples of the Key page's MDX that are more than one element: a key in a sentence, the two sizes, the arrow
 * keys, the inverse look on a dark surface, the wrong way with a plus sign and a list of shortcuts.
 */
'use client';

import { Key, Shortcut } from '@med-o/ui/key';
import { Stack } from '@med-o/ui/layout';

/** One key in a sentence that says what it does. */
export function KeyInText() {
  return (
    <p className="medo-text-body-md medo-text-primary">
      Press <Key>Esc</Key> to close.
    </p>
  );
}

/** Both sizes, each in a text of its size. */
export function KeySizes() {
  return (
    <Stack direction="horizontal" align="center" gap="group">
      <Key size="sm">Esc</Key>
      <Key>Esc</Key>
    </Stack>
  );
}

/** The four arrow keys. */
export function KeyArrows() {
  return (
    <span className="medo-shortcut">
      <Key>↑</Key>
      <Key>↓</Key>
      <Key>←</Key>
      <Key>→</Key>
    </span>
  );
}

/** The inverse look, on a surface that is dark in Light and in Dark. */
export function KeyInverse() {
  return (
    <span
      className="medo-text-label-md"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--medo-space-2)',
        padding: 'var(--medo-space-1-5) var(--medo-space-2)',
        borderRadius: 'var(--medo-radius-sm)',
        background: 'var(--medo-color-surface-inverse)',
        color: 'var(--medo-color-text-inverse)',
      }}
    >
      Copy link
      <Shortcut keys="Mod+C" variant="inverse" size="sm" />
    </span>
  );
}

/** The wrong way: a plus sign between keys that are held together. */
export function KeyWithPlus() {
  return (
    <Stack direction="horizontal" align="center" gap="inline">
      <Key>Ctrl</Key>
      <span className="medo-text-label-md medo-text-secondary">+</span>
      <Key>Shift</Key>
      <span className="medo-text-label-md medo-text-secondary">+</span>
      <Key>P</Key>
    </Stack>
  );
}

const SHORTCUTS: { action: string; keys: string | string[] }[] = [
  { action: 'Open the search', keys: 'Mod+K' },
  { action: 'Save', keys: 'Mod+S' },
  { action: 'Go to the dashboard', keys: ['G', 'D'] },
];

/** A list of shortcuts, as in a help dialog. */
export function KeyList() {
  return (
    <ul style={{ display: 'grid', inlineSize: '100%', margin: 0, padding: 0, listStyle: 'none' }}>
      {SHORTCUTS.map(({ action, keys }) => (
        <li
          key={action}
          className="medo-text-body-sm medo-text-primary"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--medo-space-4)',
            paddingBlock: 'var(--medo-space-2)',
            borderBlockEnd: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
          }}
        >
          {action}
          <Shortcut keys={keys} />
        </li>
      ))}
    </ul>
  );
}
