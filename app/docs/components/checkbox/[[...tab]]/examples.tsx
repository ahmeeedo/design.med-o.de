/**
 * The examples of the Checkbox page that need more than MDX can write: the checkbox that selects all holds the
 * selection of its list, and the disabled pair needs a surface. Every checkbox and group has its own name, because
 * all of them are on one page.
 */
'use client';

import { useState } from 'react';
import { Checkbox, CheckboxGroup } from '@med-o/ui/checkbox';

const FILES = [
  { id: 'report', name: 'Q3-Report.pdf' },
  { id: 'budget', name: 'Budget 2027.xlsx' },
  { id: 'invoice', name: 'Invoice 2041.pdf' },
];

/**
 * Select all: the first checkbox shows a dash while only some files are selected, and a check when all are. Pressing
 * it selects every file, or none when all were selected. The list is indented to where the label above starts.
 */
export function CheckboxSelectAll() {
  const [selected, setSelected] = useState<string[]>(['report']);
  const all = selected.length === FILES.length;
  return (
    <div className="medo-stack medo-gap-inline">
      <Checkbox isSelected={all} isIndeterminate={selected.length > 0 && !all} onChange={(on) => setSelected(on ? FILES.map((file) => file.id) : [])}>
        All files in Reports
      </Checkbox>
      <div style={{ paddingInlineStart: 'var(--medo-space-6)' }}>
        <CheckboxGroup aria-label="Files in Reports" value={selected} onChange={setSelected}>
          {FILES.map((file) => (
            <Checkbox key={file.id} value={file.id}>
              {file.name}
            </Checkbox>
          ))}
        </CheckboxGroup>
      </div>
    </div>
  );
}

/**
 * Disabled, off and on, each with the reason in its description. The pair sits on surface/default, as in a product:
 * the example frame has the color of the disabled box and would hide it.
 */
export function CheckboxDisabled() {
  return (
    <div
      className="medo-stack medo-gap-inline"
      style={{ padding: 'var(--medo-space-4)', borderRadius: 'var(--medo-radius-md)', backgroundColor: 'var(--medo-color-surface-default)' }}
    >
      <Checkbox isDisabled description="Your plan has no mobile sync.">
        Sync over mobile data
      </Checkbox>
      <Checkbox isDisabled defaultSelected description="Set by your workspace admin.">
        Encrypt uploads
      </Checkbox>
    </div>
  );
}
