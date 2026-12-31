/**
 * The examples of the List View page. Rows take their leading and trailing parts as elements, and a list with
 * `items` renders its rows with a function, so the compositions live here on the client. A plain list has no surface
 * of its own: it sits on the example frame, as on a page. All lists are on one page, so each one gets its name from
 * the MDX (`label`).
 */
'use client';

import { useState, type ReactNode } from 'react';
import { Archive, AtSign, Bell, CreditCard, Eye, FileText, Globe, Lamp, Mail, NotebookText, Trash2, Users } from 'lucide-react';
import { Avatar } from '@med-o/ui/avatar';
import { Badge } from '@med-o/ui/badge';
import { Button } from '@med-o/ui/button';
import { EmptyState } from '@med-o/ui/empty-state';
import { IconButton } from '@med-o/ui/icon-button';
import { ListCard, ListRow, ListRowIcon, ListView } from '@med-o/ui/list-view';
import { NumberField } from '@med-o/ui/number-field';
import { Switch } from '@med-o/ui/switch';
import { ToastRegion, toast } from '@med-o/ui/toast';
import { LIST_WIDTH, RowMenu } from './playground';

interface ExampleProps {
  /** The accessible name of the list. Unique on the page. */
  label: string;
}

/** The area of a plain list: as wide as the list. */
const PANEL = LIST_WIDTH;

/** Cards are the mobile form of a table: as wide as a phone column. */
const CARDS_WIDTH = { ...LIST_WIDTH, maxInlineSize: 'var(--medo-size-width-2xl)' } as const;

function Panel({ children }: { children: ReactNode }) {
  return <div style={PANEL}>{children}</div>;
}

/** Every part of a row at once: avatar, title, description, meta, the unread dot and a menu. */
export function ListViewAnatomy({ label }: ExampleProps) {
  return (
    <Panel>
      <ListView aria-label={label} onAction={() => undefined}>
        <ListRow
          id="mira"
          title="Mira T."
          description="Commented on “Budget 2027”"
          meta="10:12"
          unread
          leading={<Avatar name="Mira T." decorative />}
          trailing={<RowMenu name="Mira T." />}
        />
        <ListRow
          id="noah"
          title="Noah F."
          description="Uploaded 3 files to Contracts"
          meta="Yesterday"
          leading={<Avatar name="Noah F." decorative />}
          trailing={<RowMenu name="Noah F." />}
        />
        <ListRow
          id="ines"
          title="Ines R."
          description="Invited you to the team Finance"
          meta="Oct 9"
          leading={<Avatar name="Ines R." decorative />}
          trailing={<RowMenu name="Ines R." />}
        />
      </ListView>
    </Panel>
  );
}

/** The three row heights: a title alone, with a description, and with a description of two lines. */
export function ListViewRows({ label }: ExampleProps) {
  return (
    <div style={LIST_WIDTH}>
      <ListView aria-label={label} variant="card">
        <ListRow
          id="one"
          title="Notifications"
          meta="3 new"
          leading={
            <ListRowIcon>
              <Bell />
            </ListRowIcon>
          }
        />
        <ListRow id="two" title="Lea M." description="Approved the budget for Q4" meta="09:41" leading={<Avatar name="Lea M." decorative />} />
        <ListRow
          id="three"
          lines={3}
          title="Sam K."
          description="Shared “Roadmap 2027” with you and asked for feedback on the second milestone before Friday, when the board meets."
          meta="Yesterday"
          leading={<Avatar name="Sam K." decorative />}
          trailing={
            <Badge tone="info" size="sm">
              Review
            </Badge>
          }
        />
      </ListView>
    </div>
  );
}

const ACTIVITY = [
  { id: 'lea', name: 'Lea M.', text: 'Approved the budget for Q4' },
  { id: 'sam', name: 'Sam K.', text: 'Shared “Roadmap 2027”' },
  { id: 'jonas', name: 'Jonas B.', text: 'Mentioned you in a comment' },
];

/** Titles that start with the name – or, with `wordy`, with the same words in every row (the don't). */
export function ListViewWording({ label, wordy = false }: ExampleProps & { wordy?: boolean }) {
  return (
    <div style={LIST_WIDTH}>
      <ListView aria-label={label} variant="card" items={ACTIVITY}>
        {(item) => (
          <ListRow
            id={item.id}
            title={wordy ? `New notification from ${item.name}` : item.name}
            description={item.text}
            leading={<Avatar name={item.name} decorative />}
          />
        )}
      </ListView>
    </div>
  );
}

const CONVERSATIONS = [
  { id: 'nora', name: 'Nora P.', text: 'Can you check the invoice for March?', meta: '11:05', unread: true },
  { id: 'felix', name: 'Felix H.', text: 'The contract is signed', meta: 'Yesterday', unread: false },
  { id: 'clara', name: 'Clara V.', text: 'Notes from the kickoff meeting', meta: 'Tue', unread: false },
];

const TEAM_INBOX = [
  { id: 'paul', name: 'Paul S.', text: 'Asked for access to “Budget 2027”', meta: '08:30', unread: true },
  { id: 'emma', name: 'Emma L.', text: 'Finished the review of the Q3 report', meta: 'Yesterday', unread: false },
  { id: 'omar', name: 'Omar D.', text: 'Moved 12 files to Archive', meta: 'Fri', unread: false },
];

/** The plain list of an inbox: a press opens a row, and the menu of a row holds its actions. */
export function ListViewInbox({ label }: ExampleProps) {
  return (
    <Panel>
      <ListView aria-label={label} items={TEAM_INBOX} onAction={() => undefined}>
        {(item) => (
          <ListRow
            id={item.id}
            title={item.name}
            description={item.text}
            meta={item.meta}
            unread={item.unread}
            leading={<Avatar name={item.name} decorative />}
            trailing={<RowMenu name={item.name} />}
          />
        )}
      </ListView>
    </Panel>
  );
}

const SETTINGS = [
  { id: 'members', title: 'Members', text: '12 people in 3 teams', icon: <Users /> },
  { id: 'billing', title: 'Billing', text: 'Plan, invoices and payment method', icon: <CreditCard /> },
  { id: 'language', title: 'Language and region', text: 'English, Central European Time', icon: <Globe /> },
];

/** Settings in a card: every row goes to its own page, so it ends with a chevron. */
export function ListViewSettings({ label }: ExampleProps) {
  return (
    <div style={LIST_WIDTH}>
      <ListView aria-label={label} variant="card" items={SETTINGS} onAction={() => undefined}>
        {(item) => <ListRow id={item.id} title={item.title} description={item.text} leading={<ListRowIcon>{item.icon}</ListRowIcon>} chevron />}
      </ListView>
    </div>
  );
}

const NOTIFICATIONS = [
  { id: 'email', title: 'Email summary', text: 'New activity, once a day', icon: <Mail />, on: true },
  { id: 'mentions', title: 'Mentions', text: 'When someone mentions you in a comment', icon: <AtSign />, on: true },
  { id: 'invoices', title: 'Invoice reminders', text: 'Three days before an invoice is due', icon: <CreditCard />, on: false },
];

/** A setting per row: the switch is the only control, and it is named like its row. */
export function ListViewSwitches({ label }: ExampleProps) {
  return (
    <div style={LIST_WIDTH}>
      <ListView aria-label={label} variant="card" items={NOTIFICATIONS}>
        {(item) => (
          <ListRow
            id={item.id}
            title={item.title}
            description={item.text}
            leading={<ListRowIcon>{item.icon}</ListRowIcon>}
            trailing={
              <Switch defaultSelected={item.on}>
                <span className="medo-visually-hidden">{item.title}</span>
              </Switch>
            }
          />
        )}
      </ListView>
    </div>
  );
}

const INVITATIONS = [
  { id: 'harbor', name: 'Harbor Studio', text: 'From Lea M.' },
  { id: 'northfield', name: 'Northfield Clinic', text: 'From Sam K.' },
];

/** A decision per row: two small buttons, each named with the workspace it answers. */
export function ListViewInvitations({ label }: ExampleProps) {
  return (
    <div style={LIST_WIDTH}>
      <ListView aria-label={label} variant="card" items={INVITATIONS}>
        {(item) => (
          <ListRow
            id={item.id}
            title={item.name}
            description={item.text}
            leading={<Avatar name={item.name} shape="square" decorative />}
            trailing={
              <>
                <Button variant="ghost" size="sm" aria-label={`Decline the invitation to ${item.name}`}>
                  Decline
                </Button>
                <Button variant="secondary" size="sm" aria-label={`Accept the invitation to ${item.name}`}>
                  Accept
                </Button>
              </>
            }
          />
        )}
      </ListView>
    </div>
  );
}

const FILES = [
  { id: 'report', name: 'Q3 report.pdf', text: 'Edited by Alex W., 2.4 MB', meta: 'Oct 12' },
  { id: 'budget', name: 'Budget 2027.xlsx', text: 'Edited by Lea M., 310 KB', meta: 'Oct 11' },
  { id: 'roadmap', name: 'Roadmap 2027.pdf', text: 'Edited by Sam K., 1.1 MB', meta: 'Oct 9' },
  { id: 'contract', name: 'Contract draft.docx', text: 'Locked while Jonas B. edits it', meta: 'Oct 2' },
];

/** Selection: a checkbox per row, two rows selected and one that can't be selected. */
export function ListViewFiles({ label }: ExampleProps) {
  return (
    <Panel>
      <ListView aria-label={label} selectionMode="multiple" defaultSelectedKeys={['report', 'budget']} disabledKeys={['contract']} items={FILES}>
        {(item) => (
          <ListRow
            id={item.id}
            title={item.name}
            description={item.text}
            meta={item.meta}
            leading={
              <ListRowIcon>
                <FileText />
              </ListRowIcon>
            }
          />
        )}
      </ListView>
    </Panel>
  );
}

/** Three skeleton rows while the messages load. */
export function ListViewLoading({ label }: ExampleProps) {
  return (
    <div style={LIST_WIDTH}>
      <ListView aria-label={label} variant="card" isLoading />
    </div>
  );
}

/** A list without rows: an inline Empty State with the next step. */
export function ListViewEmpty({ label }: ExampleProps) {
  return (
    <div style={LIST_WIDTH}>
      <ListView
        aria-label={label}
        variant="card"
        items={[] as typeof ACTIVITY}
        emptyState={
          <EmptyState
            size="inline"
            icon={<Mail />}
            title="No messages yet"
            description="Invite your team to start a conversation."
            action={{ label: 'Invite people' }}
          />
        }
      >
        {(item) => <ListRow id={item.id} title={item.name} />}
      </ListView>
    </div>
  );
}

const INVOICES = [
  { id: 'INV-2026-0142', customer: 'Lea Marquardt', amount: '€1,240.00', date: 'Oct 12, 2026', status: 'Paid', tone: 'success' },
  { id: 'INV-2026-0141', customer: 'Sam Kowalski', amount: '€860.50', date: 'Oct 11, 2026', status: 'Open', tone: 'info' },
  { id: 'INV-2026-0140', customer: 'Jonas Bauer', amount: '€2,315.00', date: 'Oct 9, 2026', status: 'Overdue', tone: 'danger' },
] as const;

/** Invoices as cards: number and amount, the customer, the date and the status. The whole card opens the invoice. */
export function ListViewInvoices({ label }: ExampleProps) {
  return (
    <div style={CARDS_WIDTH}>
      <ListView aria-label={label} variant="cards" items={INVOICES} onAction={() => undefined}>
        {(invoice) => (
          <ListCard
            id={invoice.id}
            title={invoice.id}
            amount={invoice.amount}
            description={
              <>
                <Avatar name={invoice.customer} decorative />
                {invoice.customer}
              </>
            }
            meta={invoice.date}
            status={
              <Badge tone={invoice.tone} size="sm" dot>
                {invoice.status}
              </Badge>
            }
          />
        )}
      </ListView>
    </div>
  );
}

/**
 * Swipe actions on touch, the same actions in the menu: archive and delete remove the row at once and a toast offers
 * “Undo”. The last row leaves an empty state behind.
 */
export function ListViewSwipe({ label }: ExampleProps) {
  const [items, setItems] = useState(CONVERSATIONS);

  const remove = (id: string, verb: 'archived' | 'deleted') => {
    const index = items.findIndex((item) => item.id === id);
    const removed = items[index];
    if (!removed) return;
    setItems((all) => all.filter((item) => item.id !== id));
    toast(`Conversation with ${removed.name} ${verb}`, {
      action: { label: 'Undo', onAction: () => setItems((all) => [...all.slice(0, index), removed, ...all.slice(index)]) },
    });
  };

  return (
    <Panel>
      <ListView
        aria-label={label}
        items={items}
        onAction={() => undefined}
        emptyState={<EmptyState size="inline" type="all-done" title="No conversations left" description="Undo brings the last one back." />}
      >
        {(item) => (
          <ListRow
            id={item.id}
            title={item.name}
            description={item.text}
            meta={item.meta}
            unread={item.unread}
            leading={<Avatar name={item.name} decorative />}
            trailing={<RowMenu name={item.name} onAction={(action) => remove(item.id, action === 'delete' ? 'deleted' : 'archived')} />}
            swipeActions={{
              start: { label: 'Archive', icon: <Archive />, onAction: () => remove(item.id, 'archived') },
              end: { label: 'Delete', icon: <Trash2 />, tone: 'danger', onAction: () => remove(item.id, 'deleted') },
            }}
          />
        )}
      </ListView>
      <ToastRegion />
    </Panel>
  );
}

/** A tile with the name of its size or tone below it. */
function Tile({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <span className="medo-stack medo-stack--align-center medo-gap-inline">
      {children}
      <span className="medo-text-caption medo-text-secondary">{caption}</span>
    </span>
  );
}

/** The two sizes of the icon tile outside a list. */
export function ListViewTileSizes() {
  return (
    <div className="medo-stack medo-stack--horizontal medo-stack--align-end medo-gap-group">
      <Tile caption="md">
        <ListRowIcon size="md">
          <Mail />
        </ListRowIcon>
      </Tile>
      <Tile caption="lg">
        <ListRowIcon size="lg">
          <Mail />
        </ListRowIcon>
      </Tile>
    </div>
  );
}

const FEATURES = [
  { title: 'Shared inbox', text: 'Every message of the team in one list.', icon: <Mail />, tone: 'brand' },
  { title: 'Read receipts', text: 'See who has opened a file.', icon: <Eye />, tone: 'neutral' },
] as const;

/** The tile above a title, as in a feature list: brand for the feature to notice, neutral for the rest. */
export function ListViewIconTiles() {
  return (
    <div className="medo-stack medo-stack--horizontal medo-stack--wrap medo-gap-group" style={LIST_WIDTH}>
      {FEATURES.map((feature) => (
        <div key={feature.title} className="medo-stack medo-stack--align-start medo-gap-inline" style={{ flex: '1 1 var(--medo-size-width-sm)' }}>
          <ListRowIcon size="lg" tone={feature.tone}>
            {feature.icon}
          </ListRowIcon>
          <p className="medo-text-label-md-strong">{feature.title}</p>
          <p className="medo-text-body-sm medo-text-secondary">{feature.text}</p>
        </div>
      ))}
    </div>
  );
}

/** Two rows with every part, as a picture for the anatomy and the measures. */
export function ListViewSpec() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-2xl)' }}>
      <ListView aria-label="Example list" variant="card">
        <ListRow
          id="mira"
          title="Mira T."
          description="Commented on “Budget 2027”"
          meta="10:12"
          unread
          leading={<Avatar name="Mira T." decorative />}
          trailing={<RowMenu name="Mira T." />}
        />
        <ListRow
          id="noah"
          title="Noah F."
          description="Uploaded 3 files"
          meta="Yesterday"
          leading={<Avatar name="Noah F." decorative />}
          trailing={<RowMenu name="Noah F." />}
        />
      </ListView>
    </div>
  );
}

/** The rows could not load: an inline Empty State says so and offers another try. */
export function ListViewError({ label }: ExampleProps) {
  return (
    <div style={LIST_WIDTH}>
      <ListView
        aria-label={label}
        variant="card"
        items={[] as typeof ACTIVITY}
        emptyState={
          <EmptyState
            size="inline"
            type="error"
            title="Couldn’t load messages"
            description="Check your connection. Your messages are safe."
            action={{ label: 'Load messages again' }}
          />
        }
      >
        {(item) => <ListRow id={item.id} title={item.name} />}
      </ListView>
    </div>
  );
}

/** One row, for the states. */
export function ListViewState({ isSelected, isDisabled }: { isSelected?: boolean; isDisabled?: boolean }) {
  return (
    <div style={{ inlineSize: '100%' }}>
      <ListView
        aria-label="State example"
        variant="card"
        onAction={isSelected ? undefined : () => undefined}
        selectionMode={isSelected ? 'multiple' : 'none'}
        defaultSelectedKeys={isSelected ? ['lea'] : []}
        disabledKeys={isDisabled ? ['lea'] : []}
        disabledBehavior="all"
      >
        <ListRow id="lea" title="Lea M." description="Finance" />
      </ListView>
    </div>
  );
}

const PRODUCTS = [
  { id: 'lamp', name: 'Desk lamp', text: 'Matte black', price: 59, icon: <Lamp /> },
  { id: 'notebook', name: 'Notebook', text: 'Dotted, A5', price: 17, icon: <NotebookText /> },
];

/** Line items: what an order holds, with the quantity to change and the amount at the end of each row. */
export function ListViewLineItems({ label }: ExampleProps) {
  const [counts, setCounts] = useState<Record<string, number>>({ lamp: 1, notebook: 2 });
  const euro = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(value);
  return (
    <div style={LIST_WIDTH}>
      <ListView aria-label={label}>
        {PRODUCTS.filter((product) => counts[product.id] > 0).map((product) => (
          <ListRow
            key={product.id}
            id={product.id}
            title={product.name}
            description={product.text}
            leading={<ListRowIcon tone="brand">{product.icon}</ListRowIcon>}
            amount={euro(product.price * counts[product.id])}
            controls={
              <>
                <NumberField showButtons size="sm" aria-label={`Quantity of ${product.name}`} minValue={1} maxValue={10} value={counts[product.id]} onChange={(value) => value >= 1 && setCounts({ ...counts, [product.id]: value })} />
                <IconButton aria-label={`Remove ${product.name}`} icon={<Trash2 />} size="sm" onPress={() => setCounts({ ...counts, [product.id]: 0 })} />
              </>
            }
          />
        ))}
      </ListView>
    </div>
  );
}
