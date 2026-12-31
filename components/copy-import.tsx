/**
 * Copies the import of one part, in the Parts table of a Code tab: whoever needs only the Calendar takes only that
 * line. The block above the table has the imports that go together (components/api-blocks.tsx). It is the Copy
 * Button of the library, which says “Copied” by itself.
 */
import { CopyButton } from '@med-o/ui/copy-button';
import styles from './token-name.module.css';

export function CopyImport({ name, path }: { name: string; path: string }) {
  return (
    <div className={styles.inRow}>
      <CopyButton value={`import { ${name} } from '${path}';`} variant="ghost" size="sm">
        Copy
        <span className="medo-visually-hidden"> import of {name}</span>
      </CopyButton>
    </div>
  );
}
