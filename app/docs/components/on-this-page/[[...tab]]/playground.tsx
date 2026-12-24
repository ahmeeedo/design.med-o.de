/**
 * “On this page” on its docs page: the Playground stage and the examples of the MDX. The Playground passes the
 * control values by name (`variant`).
 * The docs page has its own “On this page”, so every example names its region differently. The items point at
 * sections that are not on this page: the rail does not follow the page you are reading and keeps its first section
 * marked, and a click on a link stays here instead of changing the address. The component takes no scroll
 * container, so an example cannot follow a scroll of its own.
 */
'use client';

import type { CSSProperties, MouseEvent, ReactNode } from 'react';
import { OnThisPage, type OnThisPageItem } from '@med-o/ui/on-this-page';

/** Items from section titles, with ids that no element on the docs page has. */
const sections = (page: string, labels: string[]): OnThisPageItem[] =>
  labels.map((label) => ({ id: `example-${page}-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, label }));

/** Keeps a click on an example link on the docs page. */
const stayOnPage = (event: MouseEvent<HTMLElement>) => {
  if ((event.target as Element).closest('a[href^="#"]')) event.preventDefault();
};

/** The frame an example sits in: a fixed width from a token, or the full width of the frame. */
function Preview({ style, children }: { style: CSSProperties; children: ReactNode }) {
  return (
    <div style={{ minInlineSize: 0, ...style }} onClickCapture={stayOnPage}>
      {children}
    </div>
  );
}

const railWidth: CSSProperties = { flexBasis: 'var(--medo-size-width-sm)' };

/** A data protection policy of a practice, as a rail or as a disclosure. */
export function OnThisPagePlayground({ variant }: { variant?: 'rail' | 'disclosure' }) {
  return (
    <Preview style={{ flexBasis: 'var(--medo-size-width-md)' }}>
      <OnThisPage
        variant={variant}
        label="In this policy"
        items={sections('policy', ['Purpose', 'Data we store', 'Who has access', 'Retention', 'Your rights'])}
      />
    </Preview>
  );
}

/** The typical case: a rail with its title, the line, the links and the current section. */
export function OnThisPageAnatomy() {
  return (
    <Preview style={{ inlineSize: 'var(--medo-size-width-sm)' }}>
      <OnThisPage
        label="In this guide"
        items={sections('guide', ['Before you start', 'Export the file', 'Upload', 'Check the results'])}
      />
    </Preview>
  );
}

/** Do: the words of the headings. */
export function OnThisPageShortLabels() {
  return (
    <Preview style={railWidth}>
      <OnThisPage
        label="In the practice handbook"
        items={sections('handbook', ['Opening hours', 'Appointments', 'Hygiene', 'Emergencies'])}
      />
    </Preview>
  );
}

/** Don't: sentences that wrap and do not match the headings. */
export function OnThisPageLongLabels() {
  return (
    <Preview style={railWidth}>
      <OnThisPage
        label="In the team handbook"
        items={sections('team-handbook', [
          'When the practice is open',
          'How patients book and cancel appointments',
          'What to clean after each patient',
          'What to do in an emergency',
        ])}
      />
    </Preview>
  );
}

/** The rail of a help article. */
export function OnThisPageRail() {
  return (
    <Preview style={railWidth}>
      <OnThisPage label="In this article" items={sections('article', ['Overview', 'Plans', 'Billing', 'Cancel your plan'])} />
    </Preview>
  );
}

/** The disclosure below the header of a small page. */
export function OnThisPageDisclosure() {
  return (
    <Preview
      style={{
        flex: 'auto',
        display: 'grid',
        gap: 'var(--medo-layout-gap-content)',
      }}
    >
      <p className="medo-text-heading-sm">Release notes 4.2</p>
      <OnThisPage
        variant="disclosure"
        label="In this release"
        items={sections('release', ['New', 'Improved', 'Fixed', 'Known issues'])}
      />
    </Preview>
  );
}

/** Two links, for the states. */
export function OnThisPageState() {
  return (
    <Preview style={{ inlineSize: '100%' }}>
      <OnThisPage label="On this page" items={sections('state', ['Plans', 'Billing'])} />
    </Preview>
  );
}
