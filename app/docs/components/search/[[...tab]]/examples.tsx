/**
 * The examples of the Search page. A search field fills its container and the example frame centers its content, so
 * every example gets a width here; the funnel icon is an element, which MDX cannot pass. Every field has its own
 * name, because all of them are on one page – and a field that starts with a term names its clear button too.
 */
'use client';

import { useState } from 'react';
import { Funnel } from 'lucide-react';
import { Avatar } from '@med-o/ui/avatar';
import { Badge } from '@med-o/ui/badge';
import { Link } from '@med-o/ui/link';
import { ListBoxSection, Option } from '@med-o/ui/list-box';
import { QuickSearch } from '@med-o/ui/quick-search';
import { QuickSearchTrigger } from '@med-o/ui/quick-search-trigger';
import { SearchField, type SearchFieldProps } from '@med-o/ui/search-field';
import { SearchResult, type SearchResultProps } from '@med-o/ui/search-result';

/** 320 px in a wide frame; in the 320 px frame of a variant row the field shrinks to the frame. */
const WIDTH = { flexBasis: 'var(--medo-size-width-xl)', minInlineSize: 'var(--medo-space-0)' } as const;

/** One Search field with the props of the library component. `filter` swaps the search icon for the funnel. */
export function SearchExample({ filter = false, ...props }: SearchFieldProps & { filter?: boolean }) {
  return (
    <div style={WIDTH}>
      <SearchField {...props} icon={filter ? <Funnel /> : undefined} />
    </div>
  );
}

/** One hit of each kind for the term “invoice”. */
const HITS = {
  page: {
    type: 'page',
    title: 'Download an invoice',
    path: 'Help center, Billing',
    snippet: 'You can download every invoice as a PDF on the billing page.',
    badge: 'Page',
    meta: 'Updated 3 days ago',
  },
  document: {
    type: 'document',
    title: 'Invoice-2041.pdf',
    path: 'Files, Finance',
    snippet: 'The total amount of this invoice is due within 14 days. Please quote its number with every payment.',
    badge: 'PDF',
    meta: '2.4 MB, edited on October 12',
  },
  person: {
    type: 'person',
    title: 'Lena Schmidt',
    path: 'People, Finance',
    snippet: 'Approves every invoice above €5,000.',
    badge: 'Person',
    meta: 'Berlin',
    leading: <Avatar name="Lena Schmidt" decorative />,
  },
} satisfies Record<string, Partial<SearchResultProps>>;

/** One result with the search term in bold. */
export function SearchHit({ kind, variant }: { kind: keyof typeof HITS; variant?: SearchResultProps['variant'] }) {
  return <SearchResult {...HITS[kind]} variant={variant} href="#" query="invoice" headingLevel={4} />;
}

/** The results of one search below each other. */
export function SearchHits({ variant }: { variant?: SearchResultProps['variant'] }) {
  return (
    <ul role="list" className="medo-search-results" style={{ flex: 'auto', minInlineSize: 'var(--medo-space-0)' }}>
      {(['page', 'document', 'person'] as const).map((kind) => (
        <li key={kind}>
          <SearchHit kind={kind} variant={variant} />
        </li>
      ))}
    </ul>
  );
}

/** Quick search with its trigger. The shortcut belongs to the search of this site, so this one opens with a press only. */
export function QuickSearchExample() {
  const [isOpen, setOpen] = useState(false);
  return (
    <div style={WIDTH}>
      <QuickSearchTrigger shortcut={false} onPress={() => setOpen(true)}>
        Search the workspace
      </QuickSearchTrigger>
      <QuickSearch isOpen={isOpen} onOpenChange={setOpen} shortcut={false} clientFilter aria-label="Search the workspace">
        <ListBoxSection title="Pages">
          <Option id="invoices">Invoices</Option>
          <Option id="settings">Invoice settings</Option>
          <Option id="projects">Projects</Option>
        </ListBoxSection>
        <ListBoxSection title="People">
          <Option id="lena">Lena Schmidt</Option>
          <Option id="paul">Paul Wagner</Option>
        </ListBoxSection>
      </QuickSearch>
    </div>
  );
}

const SPECIMEN_HITS = [
  ['Pages', ['Invoices', 'Invoice settings']],
  ['People', ['Lina Vogel']],
] as const;

/** Quick search as it looks when it is open: the component's HTML without its trigger and its scrim, the first hit marked. */
export function QuickSearchSpecimen() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-3xl)' }}>
      <div className="medo-dialog medo-quick-search">
        <div className="medo-quick-search__dialog">
          <div className="medo-quick-search__bar">
            <SearchField aria-label="Search example" size="lg" defaultValue="in" className="medo-quick-search__field" />
          </div>
          <div className="medo-quick-search__scroll">
            <div role="listbox" aria-label="Hits example" className="medo-listbox medo-quick-search__list">
              {SPECIMEN_HITS.map(([title, hits], group) => (
                <div key={title} role="group" aria-label={title} className="medo-listbox__section">
                  <span aria-hidden="true" className="medo-listbox__header">{title}</span>
                  {hits.map((hit, index) => (
                    <div key={hit} role="option" aria-selected="false" className="medo-option" data-focused={(group === 0 && index === 0) || undefined}>
                      <span className="medo-option__content">
                        <span className="medo-option__label">{hit}</span>
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="medo-quick-search__footer">
            <span className="medo-quick-search__hint">
              <Badge size="sm">Enter</Badge>
              Open
            </span>
            <span className="medo-quick-search__hint">
              <Badge size="sm">Esc</Badge>
              Close
            </span>
            <Link href="#" variant="standalone" arrow className="medo-quick-search__all-results">
              All results
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
