/**
 * The examples of the Search page. A search field fills its container and the example frame centers its content, so
 * every example gets a width here; the funnel icon is an element, which MDX cannot pass. Every field has its own
 * name, because all of them are on one page – and a field that starts with a term names its clear button too.
 */
'use client';

import { Funnel } from 'lucide-react';
import { SearchField, type SearchFieldProps } from '@med-o/ui/search-field';

/** 320 px in a wide frame; in the 320 px frame of a variant row the field shrinks to the frame. */
const WIDTH = { flexBasis: 'var(--medo-size-width-xl)' } as const;

/** One Search field with the props of the library component. `filter` swaps the search icon for the funnel. */
export function SearchExample({ filter = false, ...props }: SearchFieldProps & { filter?: boolean }) {
  return (
    <div style={WIDTH}>
      <SearchField {...props} icon={filter ? <Funnel /> : undefined} />
    </div>
  );
}
