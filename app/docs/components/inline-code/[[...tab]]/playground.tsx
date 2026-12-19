/**
 * The Playground stage of the Inline code page. Inline code needs a sentence around it, and its only control is free
 * text, which the Playground does not show, so the stage is the sentence a product shows after an export.
 */
'use client';

import { Code } from '@med-o/ui/code';
import { InlineCodeText } from './examples';

/** The confirmation after an export, with the file name in code. */
export function InlineCodePlayground() {
  return (
    <InlineCodeText>
      Your export is saved as <Code>invoices-2026-12.csv</Code> in the Downloads folder.
    </InlineCodeText>
  );
}
