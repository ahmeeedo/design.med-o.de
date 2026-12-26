/**
 * The live example of the pattern Search: a search page of a help center. Enter runs the search, the heading says how
 * much was found, every match is bold, and an empty result offers a way on.
 */
'use client';

import { useState } from 'react';
import { EmptyState } from '@med-o/ui/empty-state';
import { Stack } from '@med-o/ui/layout';
import { SearchField } from '@med-o/ui/search-field';
import { SearchResult } from '@med-o/ui/search-result';

const PAGES = [
  { title: 'Download an invoice', path: 'Help › Billing', text: 'Every invoice is ready as a PDF on the first day of the month.' },
  { title: 'Change the billing address', path: 'Help › Billing', text: 'The new address appears on the next invoice.' },
  { title: 'Pay by bank transfer', path: 'Help › Payments', text: 'Use the number of the invoice as the reference.' },
  { title: 'Invite someone to your team', path: 'Help › Teams', text: 'People you invite get an email with a link.' },
];

const find = (term: string) => PAGES.filter((page) => `${page.title} ${page.text}`.toLowerCase().includes(term.toLowerCase()));

export function HelpSearch() {
  const [text, setText] = useState('invoice');
  const [term, setTerm] = useState('invoice');
  const hits = find(term);

  const search = (value: string) => {
    setText(value);
    setTerm(value.trim());
  };

  return (
    <Stack gap="group" style={{ inlineSize: '100%', maxInlineSize: 'var(--medo-size-width-5xl)' }}>
      <search>
        <SearchField label="Search the help center" size="lg" value={text} onChange={setText} onSubmit={search} onClear={() => search('')} />
      </search>
      <Stack gap="content">
        {/* Around the heading, not on it: as a status it would be no heading any more. */}
        <div role="status">
          <h3 className="medo-text-heading-sm">{term ? `${hits.length} ${hits.length === 1 ? 'result' : 'results'} for “${term}”` : 'All pages'}</h3>
        </div>
        {hits.length ? (
          <ul role="list" className="medo-search-results">
            {hits.map((page) => (
              <li key={page.title}>
                <SearchResult title={page.title} href="#" path={page.path} snippet={page.text} query={term} headingLevel={4} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            type="no-results"
            size="section"
            headingLevel={4}
            title={`Nothing found for “${term}”`}
            description="Check the spelling, or try a more general word such as “invoice”."
            action={{ label: 'Show all pages', onPress: () => search('') }}
          />
        )}
      </Stack>
    </Stack>
  );
}
