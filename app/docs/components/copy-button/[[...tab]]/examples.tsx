/**
 * The examples of the Copy Button page's MDX that need more than one element: the button beside its value, the
 * three sizes, the anatomy with both parts and a field that people only read.
 */
'use client';

import { CopyButton, CopyValue } from '@med-o/ui/copy-button';
import { Stack } from '@med-o/ui/layout';
import { TextField } from '@med-o/ui/text-field';

const LINK = 'https://example.com/invite/7f3k';

/** The icon button right after the value it copies. */
export function CopyBeside() {
  return (
    <Stack direction="horizontal" gap="inline" align="center">
      <code className="medo-text-code-sm medo-text-primary">example.com/invite/7f3k</code>
      <CopyButton value={LINK} aria-label="Copy link" />
    </Stack>
  );
}

/** The three sizes of the icon button below each other, so each height has its own line in a Measure. */
export function CopySizes() {
  return (
    <Stack gap="content" align="start">
      <CopyButton value={LINK} size="sm" aria-label="Copy link, small" />
      <CopyButton value={LINK} aria-label="Copy link, medium" />
      <CopyButton value={LINK} size="lg" aria-label="Copy link, large" />
    </Stack>
  );
}

/** Both parts for the anatomy: the button with a label, and a value that copies itself. */
export function CopyAnatomy() {
  return (
    <Stack gap="content" align="start">
      <CopyButton value={LINK}>Copy link</CopyButton>
      <CopyValue value="4821-7730-0092" />
    </Stack>
  );
}

/** A field that people only read, with the button at its end. */
export function CopyInField() {
  return (
    <Stack direction="horizontal" gap="inline" align="end">
      <TextField label="Invitation link" value={LINK} isReadOnly />
      <CopyButton value={LINK} variant="secondary" aria-label="Copy invitation link" />
    </Stack>
  );
}
