/**
 * The usage block of component pages, from the package manifest (`usage` in the stories): when to use and when not,
 * side by side under Overview (Figma Component · Guidelines 106:3625). The do and don't rules of the manifest are
 * part of DoDont (do-dont.tsx). Nothing here is written in MDX, so Storybook and the site show the same rules. A
 * missing list renders nothing; a block with no list at all renders nothing either.
 */
import { Grid, List, ListItem } from '@med-o/ui';
import type { ManifestComponent } from './manifest';
import { Heading } from './heading';
import { LinkedText } from './related-component';

/** The marks are hidden from screen readers, so each list is named by its heading. */
function Items({ items, type, labelledBy, self }: { items: string[]; type: 'check' | 'cross'; labelledBy: string; self: string }) {
  return (
    <List type={type} size="md" aria-labelledby={labelledBy}>
      {items.map((item) => (
        <ListItem key={item}>
          <LinkedText text={item} self={self} />
        </ListItem>
      ))}
    </List>
  );
}

/** "When to use" (checks) and "When not to use" (crosses) next to it, each list under its heading. */
export function UsageWhen({ entry }: { entry: ManifestComponent }) {
  const { when = [], whenNot = [] } = entry.usage;
  if (!when.length && !whenNot.length) return null;
  return (
    <Grid minItemSize="var(--medo-size-width-lg)">
      {when.length > 0 && (
        <div className="medo-stack medo-gap-inline">
          <Heading level={3} id="when-to-use" className="medo-text-heading-sm">
            When to use
          </Heading>
          <Items items={when} type="check" labelledBy="when-to-use" self={entry.name} />
        </div>
      )}
      {whenNot.length > 0 && (
        <div className="medo-stack medo-gap-inline">
          <Heading level={3} id="when-not-to-use" className="medo-text-heading-sm">
            When not to use
          </Heading>
          <Items items={whenNot} type="cross" labelledBy="when-not-to-use" self={entry.name} />
        </div>
      )}
    </Grid>
  );
}
