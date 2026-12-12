/**
 * The Search field on its docs page: the Playground stage. A search field fills its container, so the stage gives it
 * a width, and it sits in a `<search>` element as in a product. The Playground passes the control values by name
 * (`size`, `isDisabled`). The field keeps its own term: you type into it and clear it with Esc or the clear button.
 */
'use client';

import { SearchField, type SearchFieldProps } from '@med-o/ui/search-field';

/** The search of an invoice list, 320 px wide. The landmark is named, so it stays unique next to the site search. */
export function SearchPlayground({ size = 'md', isDisabled = false }: { size?: SearchFieldProps['size']; isDisabled?: boolean }) {
  return (
    <search aria-label="Invoices" style={{ flexBasis: 'var(--medo-size-width-xl)' }}>
      <SearchField label="Search invoices" placeholder="Number or customer" size={size} isDisabled={isDisabled} />
    </search>
  );
}
