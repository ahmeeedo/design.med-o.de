/**
 * The List on its docs page: the Playground stage. A List needs its items, and each type asks for its own kind of
 * content – points, steps or features – so the composition lives here. The Playground passes the control values by
 * name (`type`, `size`).
 */
'use client';

import { List, ListItem } from '@med-o/ui/list';

type Type = 'bullet' | 'number' | 'check';
type Size = 'sm' | 'md' | 'lg';

/** What an invoice export holds, how to run it, and what a plan includes – one list per type. */
export function ListPlayground({ type = 'bullet', size }: { type?: Type; size?: Size }) {
  if (type === 'number') {
    return (
      <List type="number" size={size}>
        <ListItem>Open Billing in the settings.</ListItem>
        <ListItem>Select the invoices of one year.</ListItem>
        <ListItem>Choose “Export as CSV”.</ListItem>
      </List>
    );
  }
  if (type === 'check') {
    return (
      <List type="check" size={size}>
        <ListItem>Unlimited projects</ListItem>
        <ListItem>Daily backups</ListItem>
        <ListItem excluded>Single sign-on (SSO)</ListItem>
      </List>
    );
  }
  return (
    <List size={size}>
      <ListItem>All invoices of the selected year</ListItem>
      <ListItem>Payment status and due date</ListItem>
      <ListItem>Customer name and billing address</ListItem>
    </List>
  );
}
