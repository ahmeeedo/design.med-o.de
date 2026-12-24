/**
 * The Drawer examples of the MDX, and the two drawers the Playground stage shares with them. A drawer opens from a
 * trigger, its footer and children take render functions and its links take icons as elements, so the compositions
 * live here on the client. Every example takes the `label` of its trigger, so each button on the page has its own
 * name. All of them show one invoicing app.
 */
'use client';

import { useId, useState, type CSSProperties } from 'react';
import {
  Bell,
  ChartColumn,
  CircleHelp,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  SlidersHorizontal,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { Avatar } from '@med-o/ui/avatar';
import { Badge } from '@med-o/ui/badge';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { Checkbox, CheckboxGroup } from '@med-o/ui/checkbox';
import { DialogTrigger } from '@med-o/ui/dialog';
import { Drawer, type DrawerProps } from '@med-o/ui/drawer';
import { IconButton } from '@med-o/ui/icon-button';
import { DescriptionItem, DescriptionList } from '@med-o/ui/list';
import { NavItem, NavList, type NavItemProps } from '@med-o/ui/navigation';
import { Switch } from '@med-o/ui/switch';
import { TextField } from '@med-o/ui/text-field';

/** What the Playground sets on the drawers it shares with the examples. */
type Shared = Pick<DrawerProps, 'side' | 'size' | 'isDirty'>;

/** Room above and below the content. At the sides the body has the padding of the header. */
const inset: CSSProperties = { paddingBlock: 'var(--medo-space-2)' };
const fields: CSSProperties = { ...inset, display: 'grid', gap: 'var(--medo-layout-gap-fields)' };
const profile: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--medo-space-3)',
  padding: 'var(--medo-space-2) 0 var(--medo-space-3)',
};
const divider: CSSProperties = {
  border: 'none',
  borderBlockStart: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
  marginBlock: 'var(--medo-space-2)',
};

/**
 * A link of the example app. It has no page to go to on this site, so the press only closes the drawer, as a
 * navigation in an app would.
 */
function AppLink({ onNavigate, ...props }: NavItemProps & { onNavigate: () => void }) {
  return <NavItem href="#" onClick={(event) => event.preventDefault()} onPress={onNavigate} {...props} />;
}

/** The account: who is signed in, links, one setting and Log out. Everything acts right away, so no footer. */
export function AccountDrawer(props: Shared) {
  return (
    <Drawer title="Account" {...props}>
      {(close) => (
        <>
          <div style={profile}>
            <Avatar name="Alex Weber" size="lg" decorative />
            <span style={{ display: 'grid' }}>
              <span className="medo-text-label-md">Alex Weber</span>
              <span className="medo-text-caption medo-text-secondary">alex.weber@example.com</span>
            </span>
          </div>
          <hr style={divider} />
          <NavList variant="sheet" aria-label="Account">
            <AppLink icon={<User />} onNavigate={close}>
              Profile
            </AppLink>
            <AppLink icon={<Settings />} onNavigate={close}>
              Account settings
            </AppLink>
            <AppLink icon={<Bell />} onNavigate={close}>
              Notifications
            </AppLink>
            <AppLink icon={<CreditCard />} onNavigate={close}>
              Billing
            </AppLink>
            <AppLink icon={<CircleHelp />} onNavigate={close}>
              Help
            </AppLink>
          </NavList>
          <hr style={divider} />
          <div style={{ paddingBlock: 'var(--medo-space-2)' }}>
            <Switch size="lg" labelPosition="start" defaultSelected>
              Payment reminders
            </Switch>
          </div>
          <hr style={divider} />
          <NavList variant="sheet" aria-label="Session">
            <AppLink icon={<LogOut />} onNavigate={close}>
              Log out
            </AppLink>
          </NavList>
        </>
      )}
    </Drawer>
  );
}

const STATUS = ['open', 'overdue'];

/** The filters of the invoice list. “Apply” closes the drawer; “Reset” clears the choices and leaves it open. */
export function FilterDrawer(props: Shared) {
  const [status, setStatus] = useState(STATUS);
  const [type, setType] = useState<string[]>([]);
  return (
    <Drawer
      title="Filter"
      size="md"
      {...props}
      footer={(close) => (
        <ButtonGroup>
          <Button
            variant="secondary"
            onPress={() => {
              setStatus([]);
              setType([]);
            }}
          >
            Reset
          </Button>
          <Button onPress={close}>Apply</Button>
        </ButtonGroup>
      )}
    >
      <div style={fields}>
        <CheckboxGroup label="Status" value={status} onChange={setStatus}>
          <Checkbox value="draft">Draft</Checkbox>
          <Checkbox value="open">Open</Checkbox>
          <Checkbox value="overdue">Overdue</Checkbox>
          <Checkbox value="paid">Paid</Checkbox>
        </CheckboxGroup>
        <CheckboxGroup label="Type" value={type} onChange={setType}>
          <Checkbox value="invoice">Invoice</Checkbox>
          <Checkbox value="credit">Credit note</Checkbox>
        </CheckboxGroup>
      </div>
    </Drawer>
  );
}

/** The account drawer behind a button: size sm from the right, without a footer. */
export function DrawerAccount({ label }: { label: string }) {
  return (
    <DialogTrigger>
      <Button variant="secondary" startIcon={<User />}>
        {label}
      </Button>
      <AccountDrawer />
    </DialogTrigger>
  );
}

/** The filter drawer behind a button: size md with a footer. */
export function DrawerFilter({ label }: { label: string }) {
  return (
    <DialogTrigger>
      <Button variant="secondary" startIcon={<SlidersHorizontal />}>
        {label}
      </Button>
      <FilterDrawer />
    </DialogTrigger>
  );
}

/** One invoice of a list: size lg, facts only, so no footer. */
export function DrawerDetails({ label }: { label: string }) {
  return (
    <DialogTrigger>
      <Button variant="secondary">{label}</Button>
      <Drawer title="Invoice #1042" size="lg">
        <div style={inset}>
          <DescriptionList>
            <DescriptionItem term="Customer">Harbor Studio</DescriptionItem>
            <DescriptionItem term="Amount">$1,280.00</DescriptionItem>
            <DescriptionItem term="Issued">November 3, 2026</DescriptionItem>
            <DescriptionItem term="Due">December 3, 2026</DescriptionItem>
            <DescriptionItem term="Status">
              <Badge tone="warning">Open</Badge>
            </DescriptionItem>
          </DescriptionList>
        </div>
      </Drawer>
    </DialogTrigger>
  );
}

/** The navigation of the app on a tablet: from the left, without a header, so the tree starts at the top. */
export function DrawerNavigation({ label }: { label: string }) {
  return (
    <DialogTrigger>
      <Button variant="secondary" startIcon={<Menu />}>
        {label}
      </Button>
      <Drawer title="Navigation" side="left" hideHeader>
        {(close) => (
          <NavList variant="sidebar" aria-label="Invoicing app">
            <AppLink icon={<LayoutDashboard />} onNavigate={close} isCurrent>
              Dashboard
            </AppLink>
            <AppLink icon={<FileText />} onNavigate={close}>
              Invoices
            </AppLink>
            <AppLink icon={<Users />} onNavigate={close}>
              Customers
            </AppLink>
            <AppLink icon={<Wallet />} onNavigate={close}>
              Payments
            </AppLink>
            <AppLink icon={<ChartColumn />} onNavigate={close}>
              Reports
            </AppLink>
            <AppLink icon={<Settings />} onNavigate={close}>
              Settings
            </AppLink>
          </NavList>
        )}
      </Drawer>
    </DialogTrigger>
  );
}

/**
 * A form with unsaved input. Typing sets `isDirty`: the scrim no longer closes the drawer, and the close button, Esc
 * and “Cancel” ask first. “Save” submits the form, which closes without asking.
 */
export function DrawerUnsaved({ label }: { label: string }) {
  const form = useId();
  const [dirty, setDirty] = useState(false);
  return (
    <DialogTrigger onOpenChange={(open) => !open && setDirty(false)}>
      <Button variant="secondary">{label}</Button>
      <Drawer
        title="Customer"
        size="lg"
        isDirty={dirty}
        footer={(_close, cancel) => (
          <ButtonGroup>
            <Button variant="secondary" onPress={cancel}>
              Cancel
            </Button>
            <Button type="submit" form={form}>
              Save
            </Button>
          </ButtonGroup>
        )}
      >
        {(close) => (
          <form
            id={form}
            style={fields}
            onSubmit={(event) => {
              event.preventDefault();
              close();
            }}
          >
            <TextField label="Name" defaultValue="Harbor Studio" onChange={() => setDirty(true)} />
            <TextField label="Billing email" type="email" defaultValue="billing@harbor-studio.example" onChange={() => setDirty(true)} />
          </form>
        )}
      </Drawer>
    </DialogTrigger>
  );
}

/** An open drawer without its trigger and its scrim: the component's HTML with live controls, as a picture. */
export function DrawerSpecimen({ title }: { title: string }) {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-xl)', maxInlineSize: '100%' }} inert>
      <div className="medo-drawer" style={{ maxInlineSize: '100%' }}>
        <div className="medo-drawer__dialog">
          <div className="medo-drawer__header">
            <p className="medo-drawer__title">{title}</p>
            <IconButton variant="ghost" icon={<X />} aria-label="Close" tooltip={false} />
          </div>
          <div className="medo-drawer__body">
            <CheckboxGroup label="Status" defaultValue={['open']}>
              <Checkbox value="open">Open</Checkbox>
              <Checkbox value="overdue">Overdue</Checkbox>
              <Checkbox value="paid">Paid</Checkbox>
            </CheckboxGroup>
          </div>
          <div className="medo-drawer__footer">
            <ButtonGroup>
              <Button variant="secondary">Reset</Button>
              <Button>Apply</Button>
            </ButtonGroup>
          </div>
        </div>
      </div>
    </div>
  );
}
