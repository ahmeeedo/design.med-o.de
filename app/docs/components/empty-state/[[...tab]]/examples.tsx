/**
 * The Empty State on its docs page: the examples of the MDX. An empty state fills its container and its neutral icon
 * tile has the color of the example frame, so every example gets a panel on the default surface here. The table takes
 * its empty state from a render function – client code. Every title and every action has its own name, so no two
 * sections or controls on the page are called the same.
 */
'use client';

import { Card } from '@med-o/ui/card';
import { EmptyState, type EmptyStateProps } from '@med-o/ui/empty-state';
import { Column, Table, TableBody, TableHeader } from '@med-o/ui/table';

/** A white panel that fills the example frame, as a card or a page area would hold the empty state. */
const PANEL = {
  flex: 'auto',
  paddingInline: 'var(--medo-space-4)',
  borderRadius: 'var(--medo-radius-lg)',
  background: 'var(--medo-color-surface-default)',
} as const;

/** As wide as a card in a dashboard, and narrower when the example frame is. */
const CARD = { flexBasis: 'var(--medo-size-width-2xl)' } as const;
/** A table fills its frame, as it fills the page. */
const FILL = { flex: 'auto' } as const;

/** One empty state from plain text: the labels of the main action and of a link as the second action. */
export function EmptyStateExample({
  type,
  size,
  title,
  description,
  action,
  link,
  headingLevel,
}: Pick<EmptyStateProps, 'type' | 'size' | 'headingLevel'> & {
  title: string;
  description?: string;
  action?: string;
  link?: string;
}) {
  return (
    <div style={PANEL}>
      <EmptyState
        type={type}
        size={size}
        headingLevel={headingLevel}
        title={title}
        description={description}
        action={action ? { label: action } : undefined}
        secondaryAction={link ? { label: link, href: '#' } : undefined}
      />
    </div>
  );
}

/** Every part at once: icon, title, description, the main action and a link as the second action. */
export function EmptyStateAnatomy() {
  return (
    <EmptyStateExample
      headingLevel={4}
      title="No team members yet"
      description="Invite the people you work with. They get access to every project in this workspace."
      action="Invite people"
      link="Learn about roles"
    />
  );
}

/** Size section in the body of a card. The card title is an h4 here, so the empty state takes h5. */
export function EmptyStateInCard() {
  return (
    <Card title="Recent activity" headingLevel={4} style={CARD}>
      <EmptyState
        type="all-done"
        size="section"
        headingLevel={5}
        title="No activity yet"
        description="Changes to your projects will show up here."
      />
    </Card>
  );
}

/** Size inline in place of the rows of a filtered table. The header stays. */
export function EmptyStateInTable() {
  return (
    <div style={FILL}>
      <Table aria-label="Invoices from March">
        <TableHeader>
          <Column isRowHeader>Invoice</Column>
          <Column>Customer</Column>
          <Column align="end">Amount</Column>
        </TableHeader>
        <TableBody
          renderEmptyState={() => (
            <EmptyState
              type="no-results"
              size="inline"
              title="No invoices match “overdue”"
              description="Remove the filter to see all 24 invoices from March."
              action={{ label: 'Show all invoices' }}
            />
          )}
        >
          {[]}
        </TableBody>
      </Table>
    </div>
  );
}
