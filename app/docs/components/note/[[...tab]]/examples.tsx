/**
 * The example of the Note page's MDX that holds more than a sentence: a paragraph and a list with inline code.
 */
'use client';

import { Code } from '@med-o/ui/code';
import { Note } from '@med-o/ui/note';

export function NoteWithList() {
  return (
    <Note title="Two packages">
      <p>
        The styles come from <Code>@med-o/design-tokens</Code>, the components from <Code>@med-o/ui</Code>.
      </p>
      <ul>
        <li>Update both together.</li>
        <li>Read the changelog first.</li>
      </ul>
    </Note>
  );
}
