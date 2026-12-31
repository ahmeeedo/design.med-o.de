/**
 * The Note on its docs page: the Playground stage. A Note is complete with a text, but one text for every kind would
 * make a warning say what a tip says, so each kind gets a sentence it stands for. The Playground passes the control
 * values by name (`kind`, `hideTitle`).
 */
'use client';

import { Note, type NoteProps } from '@med-o/ui/note';

type Kind = NonNullable<NoteProps['kind']>;

const TEXTS: Record<Kind, string> = {
  note: 'Dates follow the language of the page. A German page shows 31.12.2026.',
  tip: 'Export the table as CSV to open it in a spreadsheet.',
  warning: 'A link in an invitation works for seven days.',
  caution: 'Deleting a workspace removes its files for every member.',
};

export function NotePlayground({ kind = 'note', hideTitle }: { kind?: Kind; hideTitle?: boolean }) {
  return (
    <Note kind={kind} hideTitle={hideTitle}>
      {TEXTS[kind]}
    </Note>
  );
}
