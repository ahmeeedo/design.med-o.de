/**
 * "Before you update" (Figma 69:1061): the breaking changes of one version in a warning Alert. Each one starts with the
 * component it is about, then what changed and the "Update:" sentence that says what to do. Updates shows it above the
 * version's changes. No hooks, so it renders on the server and in client lists alike.
 */
import { Alert, Stack } from '@med-o/ui';
import type { VersionEntry } from './changelog';
import { RichText, sentence } from './rich-text';

/** The component an entry is about: the first name in its summary, "Improved: `Carousel` with …". */
const componentOf = (entry: VersionEntry) => /`([A-Z][A-Za-z]+)`/.exec(entry.summary)?.[1];

export function BeforeYouUpdate({ entries }: { entries: VersionEntry[] }) {
  const breaking = entries.filter((entry) => entry.breaking);
  if (breaking.length === 0) return null;
  return (
    <Alert tone="warning" title="Before you update">
      <Stack gap="content">
        {breaking.map((entry) => {
          const component = componentOf(entry);
          const { text, update } = entry.breaking!;
          return (
            <div key={entry.key}>
              {component && (
                <p className="medo-text-label-md-strong" translate="no">
                  {component}
                </p>
              )}
              <p>
                <RichText text={[text, update].filter((part) => part !== undefined).map(sentence).join(' ')} />
              </p>
            </div>
          );
        })}
      </Stack>
    </Alert>
  );
}
