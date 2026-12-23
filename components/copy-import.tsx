/**
 * Copies the import of one part, in the Parts table of a Code tab: whoever needs only the Alert Dialog takes only that
 * line. The block above the table has the imports that go together (components/api-blocks.tsx).
 */
'use client';

import { Check, Copy } from 'lucide-react';
import { Button } from '@med-o/ui';
import { useCopy } from './token-name';
import styles from './token-name.module.css';

export function CopyImport({ name, path }: { name: string; path: string }) {
  const { isCopied, copy } = useCopy(`import { ${name} } from '${path}';`);
  return (
    <div className={styles.inRow}>
      <Button variant="text" size="sm" startIcon={isCopied ? <Check /> : <Copy />} onPress={copy}>
        {isCopied ? 'Copied' : 'Copy'}
        <span className="medo-visually-hidden"> import of {name}</span>
      </Button>
      <span role="status" className="medo-visually-hidden">
        {isCopied && `Import of ${name} copied`}
      </span>
    </div>
  );
}
