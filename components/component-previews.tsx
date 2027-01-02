/**
 * The small pictures on the component overview (/docs/components), one per component page. scripts/previews.mjs draws
 * each one before every build with the installed @med-o/ui and keeps only its HTML, so a preview always looks like the
 * component of that version and costs the page no JavaScript. The page never imports this file.
 *
 * Add a component: one entry under the folder name of its page. Keep it small, about 300 px wide before it is scaled
 * down: one component, short texts, no picture from another address. What opens in an overlay is rendered open, and
 * `part` names the element to keep, because an overlay stands outside of what renders it.
 */
import type { ReactNode } from 'react';
import {
  Accordion, AccordionItem, Alert, AlertDialog, Avatar, Badge, BottomSheet, Breadcrumbs, BulkActionBar, Button, ButtonGroup, Card, Cell, Checkbox, ChoiceCard, CodeBlock, Code, CodeField, ColorField, ColorSwatch, CopyButton,
  Column, Combobox, DatePicker, Dialog, DialogTrigger, Divider, Drawer, EmptyState, FooterLink, Form, IconButton, Link, List, ListBox, ListItem, ListRow, ListView, Menu,
  MenuItem, MenuTrigger, NavItem, NavList, Note, NumberField, OnThisPage, Option, Pagination, Person, Popover, PopoverTrigger, ProgressBar, Radio, RadioGroup, Rating, Row, SearchField,
  Select, Shortcut, SiteFooter, Slider, Stack, Stat, Step, Stepper, Switch, Tab, TabList, TabPanel, Table, TableBody, TableHeader, Tabs, Tag, TagGroup, TextField, ThemeSwitch, ToastRegion,
  ToggleButton, ToggleButtonGroup, Tooltip, TooltipTrigger, UploadField, toast,
} from '@med-o/ui';
import { parseDate } from '@internationalized/date';
import { AlignCenter, AlignLeft, AlignRight, Bell, Copy, Folder, Home, Image as Picture, Pencil, Settings, Trash2 } from 'lucide-react';

export interface Preview {
  render: () => ReactNode;
  /** The element to keep, for what opens in an overlay. */
  part?: string;
  /** Takes the whole width of the picture instead of standing in its middle. */
  wide?: true;
}

const noop = () => {};

/** A plain box for the layout components, which have no look of their own. */
const box = (key: number) => (
  <div
    key={key}
    style={{ blockSize: 'var(--medo-space-8)', borderRadius: 'var(--medo-radius-sm)', background: 'var(--medo-color-surface-brand-subtle)', border: 'var(--medo-border-width-thin) solid var(--medo-color-border-brand)' }}
  />
);

export const PREVIEWS: Record<string, Preview> = {
  container: {
    wide: true,
    render: () => (
      <div style={{ paddingInline: 'var(--medo-space-10)', borderInline: 'var(--medo-border-width-thin) dashed var(--medo-color-border-strong)' }}>
        <Stack gap="inline">{[1, 2, 3].map(box)}</Stack>
      </div>
    ),
  },
  grid: {
    wide: true,
    render: () => (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--medo-space-3)' }}>{[1, 2, 3, 4, 5, 6].map(box)}</div>
    ),
  },
  divider: {
    wide: true,
    render: () => (
      <Stack gap="content">
        {box(1)}
        <Divider />
        {box(2)}
      </Stack>
    ),
  },
  stack: { wide: true, render: () => <Stack gap="content">{[1, 2, 3].map(box)}</Stack> },
  button: { render: () => <Button>Save changes</Button> },
  'icon-button': {
    render: () => (
      <Stack direction="horizontal" gap="content">
        <IconButton icon={<Pencil />} aria-label="Edit" />
        <IconButton icon={<Copy />} aria-label="Copy" variant="secondary" />
        <IconButton icon={<Bell />} aria-label="Notifications" variant="primary" />
      </Stack>
    ),
  },
  link: { render: () => <Link href="#" variant="standalone" arrow>Read the guide</Link> },
  menu: {
    part: '.medo-menu-popover',
    render: () => (
      <MenuTrigger defaultOpen>
        <Button>Actions</Button>
        <Menu title="Actions">
          <MenuItem id="rename" icon={<Pencil />}>Rename</MenuItem>
          <MenuItem id="copy" icon={<Copy />}>Duplicate</MenuItem>
          <MenuItem id="delete" icon={<Trash2 />} variant="danger">Delete</MenuItem>
        </Menu>
      </MenuTrigger>
    ),
  },
  'toggle-button': {
    render: () => (
      <ToggleButtonGroup aria-label="Alignment" defaultSelectedKeys={['left']}>
        <ToggleButton id="left" icon={<AlignLeft />} aria-label="Left" />
        <ToggleButton id="center" icon={<AlignCenter />} aria-label="Center" />
        <ToggleButton id="right" icon={<AlignRight />} aria-label="Right" />
      </ToggleButtonGroup>
    ),
  },
  checkbox: {
    render: () => (
      <Stack gap="content">
        <Checkbox defaultSelected>Product news</Checkbox>
        <Checkbox>Tips by email</Checkbox>
      </Stack>
    ),
  },
  combobox: {
    wide: true,
    render: () => (
      <Combobox label="Owner" defaultInputValue="Anna Müller">
        <Option id="anna">Anna Müller</Option>
      </Combobox>
    ),
  },
  'date-and-time': { wide: true, render: () => <DatePicker label="Due date" defaultValue={parseDate('2027-03-12')} /> },
  form: {
    wide: true,
    render: () => (
      <Form className="medo-stack medo-gap-fields">
        <TextField label="Name" defaultValue="Lena Schmidt" />
        <ButtonGroup context="content">
          <Button>Save</Button>
        </ButtonGroup>
      </Form>
    ),
  },
  listbox: {
    wide: true,
    render: () => (
      <ListBox aria-label="Language" selectionMode="single" defaultSelectedKeys={['en']}>
        <Option id="en">English</Option>
        <Option id="de">German</Option>
        <Option id="fr">French</Option>
      </ListBox>
    ),
  },
  'number-field': { wide: true, render: () => <NumberField label="Budget" defaultValue={2400} formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }} /> },
  radio: {
    render: () => (
      <RadioGroup label="Delivery" defaultValue="standard">
        <Radio value="standard">Standard</Radio>
        <Radio value="express">Express</Radio>
      </RadioGroup>
    ),
  },
  search: { wide: true, render: () => <SearchField aria-label="Search" defaultValue="Invoice 2041" /> },
  select: {
    wide: true,
    render: () => (
      <Select label="Country" defaultValue="de">
        <Option id="de">Germany</Option>
        <Option id="at">Austria</Option>
      </Select>
    ),
  },
  slider: { wide: true, render: () => <Slider label="Volume" defaultValue={60} /> },
  switch: {
    render: () => (
      <Stack gap="content">
        <Switch defaultSelected>Notifications</Switch>
        <Switch>Weekly summary</Switch>
      </Stack>
    ),
  },
  'text-field': { wide: true, render: () => <TextField label="Email" defaultValue="lena@example.com" /> },
  upload: { wide: true, render: () => <UploadField label="Attachments" files={[]} typesLabel="PDF or images" onAdd={noop} onRemove={noop} /> },
  'bottom-sheet': {
    wide: true,
    part: '.medo-sheet',
    render: () => (
      <DialogTrigger defaultOpen>
        <Button>Sort</Button>
        <BottomSheet title="Sort by">
          <ListBox aria-label="Sort by" selectionMode="single" defaultSelectedKeys={['new']}>
            <Option id="new">Newest first</Option>
            <Option id="name">Name</Option>
          </ListBox>
        </BottomSheet>
      </DialogTrigger>
    ),
  },
  'alert-dialog': {
    wide: true,
    part: '.medo-dialog',
    render: () => (
      <DialogTrigger defaultOpen>
        <Button>Delete</Button>
        <AlertDialog title="Delete file?" actionLabel="Delete">
          This cannot be undone.
        </AlertDialog>
      </DialogTrigger>
    ),
  },
  dialog: {
    wide: true,
    part: '.medo-dialog',
    render: () => (
      <DialogTrigger defaultOpen>
        <Button>Leave</Button>
        <Dialog title="Leave team" primaryAction={{ label: 'Leave', onAction: noop }}>
          You lose access to 3 projects.
        </Dialog>
      </DialogTrigger>
    ),
  },
  drawer: {
    wide: true,
    part: '.medo-drawer',
    render: () => (
      <DialogTrigger defaultOpen>
        <Button>Order</Button>
        <Drawer title="Order 2041">Shipped on October 12. It arrives on Friday.</Drawer>
      </DialogTrigger>
    ),
  },
  popover: {
    part: '.medo-popover',
    render: () => (
      <PopoverTrigger defaultOpen>
        <Button>Storage</Button>
        <Popover title="Storage">You use 9.2 of 10 GB.</Popover>
      </PopoverTrigger>
    ),
  },
  tooltip: {
    part: '.medo-tooltip',
    render: () => (
      <TooltipTrigger defaultOpen>
        <Button>Publish</Button>
        <Tooltip>Copy link</Tooltip>
      </TooltipTrigger>
    ),
  },
  alert: { wide: true, render: () => <Alert tone="info" title="Maintenance on Sunday">Not available from 2 to 4 a.m.</Alert> },
  badge: {
    render: () => (
      <Stack direction="horizontal" gap="inline">
        <Badge tone="success">Paid</Badge>
        <Badge tone="warning">Due</Badge>
        <Badge tone="danger">Overdue</Badge>
      </Stack>
    ),
  },
  'empty-state': { wide: true, render: () => <EmptyState type="first-use" title="No projects yet" /> },
  progress: { wide: true, render: () => <ProgressBar label="Uploading" value={64} /> },
  toast: {
    wide: true,
    part: '.medo-toast',
    render: () => {
      toast('Link copied', { persistent: true });
      return <ToastRegion />;
    },
  },
  breadcrumbs: { render: () => <Breadcrumbs items={[{ label: 'Projects', href: '#' }, { label: 'Website', href: '#' }, { label: 'Files' }]} /> },
  navigation: {
    wide: true,
    render: () => (
      <NavList variant="sidebar" aria-label="Main">
        <NavItem href="#" icon={<Home />} isCurrent>Home</NavItem>
        <NavItem href="#" icon={<Folder />}>Projects</NavItem>
        <NavItem href="#" icon={<Settings />}>Settings</NavItem>
      </NavList>
    ),
  },
  'on-this-page': {
    render: () => <OnThisPage items={[{ id: 'a', label: 'Overview' }, { id: 'b', label: 'Install' }, { id: 'c', label: 'Next steps' }]} />,
  },
  pagination: { render: () => <Pagination aria-label="Pages" page={2} onChange={noop} totalPages={4} /> },
  stepper: {
    wide: true,
    render: () => (
      <Stepper aria-label="Checkout" current={1}>
        <Step>Cart</Step>
        <Step>Pay</Step>
        <Step>Done</Step>
      </Stepper>
    ),
  },
  tabs: {
    wide: true,
    render: () => (
      <Tabs>
        <TabList aria-label="Project">
          <Tab id="files">Files</Tab>
          <Tab id="members">Members</Tab>
        </TabList>
        <TabPanel id="files">12 files</TabPanel>
        <TabPanel id="members">4 members</TabPanel>
      </Tabs>
    ),
  },
  accordion: {
    wide: true,
    render: () => (
      <Accordion defaultExpandedKeys={['a']}>
        <AccordionItem id="a" title="Can I cancel?">Yes, at any time.</AccordionItem>
        <AccordionItem id="b" title="How do I pay?">By invoice.</AccordionItem>
      </Accordion>
    ),
  },
  avatar: {
    render: () => (
      <Stack direction="horizontal" gap="content" align="center">
        <Avatar name="Lena Schmidt" size="sm" />
        <Avatar name="Paul Wagner" size="md" />
        <Avatar name="Anna Müller" size="lg" />
      </Stack>
    ),
  },
  'bulk-action-bar': {
    part: '.medo-bulk-bar',
    render: () => <BulkActionBar count={3} onClear={noop} actions={[{ label: 'Delete', icon: <Trash2 />, onAction: noop }]} />,
  },
  card: { wide: true, render: () => <Card title="Team plan" subtitle="12 of 20 seats used">Renews on March 1.</Card> },
  carousel: {
    wide: true,
    render: () => (
      <div style={{ display: 'flex', gap: 'var(--medo-space-3)' }}>
        {['Get started', 'Invite', 'Export'].map((title) => (
          <Card key={title} title={title} style={{ flex: '0 0 var(--medo-size-width-xs)' }} />
        ))}
      </div>
    ),
  },
  'code-block': { wide: true, render: () => <CodeBlock code={'npm install @med-o/ui\nnpm run dev'} language="bash" title="Terminal" /> },
  'image-and-media': {
    render: () => (
      <span style={{ display: 'grid', placeItems: 'center', blockSize: 'var(--medo-space-24)', aspectRatio: '16 / 9', borderRadius: 'var(--medo-radius-md)', background: 'var(--medo-gradient-aurora)', color: 'var(--medo-color-text-secondary)' }}>
        <Picture />
      </span>
    ),
  },
  'inline-code': { render: () => <p className="medo-text-body-md">Set <Code>size</Code> to <Code>sm</Code>.</p> },
  list: {
    render: () => (
      <List type="check">
        <ListItem>Unlimited projects</ListItem>
        <ListItem>20 members</ListItem>
        <ListItem>Priority support</ListItem>
      </List>
    ),
  },
  'list-view': {
    wide: true,
    render: () => (
      <ListView aria-label="Inbox">
        <ListRow id="lena" title="Lena Schmidt" description="The new logo is ready" leading={<Avatar name="Lena Schmidt" decorative />} unread />
        <ListRow id="paul" title="Paul Wagner" description="Can we move it?" leading={<Avatar name="Paul Wagner" decorative />} />
      </ListView>
    ),
  },
  table: {
    wide: true,
    render: () => (
      <Table aria-label="Invoices">
        <TableHeader>
          <Column isRowHeader>Invoice</Column>
          <Column align="end">Amount</Column>
        </TableHeader>
        <TableBody>
          <Row id="1"><Cell>2041</Cell><Cell align="end">€120.00</Cell></Row>
          <Row id="2"><Cell>2042</Cell><Cell align="end">€89.50</Cell></Row>
        </TableBody>
      </Table>
    ),
  },
  key: {
    render: () => <Shortcut keys="Mod+K" />,
  },
  person: {
    render: () => <Person name="Lea Meyer" description="Product designer" />,
  },
  rating: {
    render: () => (
      <Rating value={4.5} showValue>
        128 ratings
      </Rating>
    ),
  },
  'choice-card': {
    render: () => (
      <RadioGroup aria-label="Delivery" defaultValue="express">
        <ChoiceCard value="standard" trailing="Free">
          Standard
        </ChoiceCard>
        <ChoiceCard value="express" trailing="€4.90">
          Express
        </ChoiceCard>
      </RadioGroup>
    ),
    wide: true,
  },
  'code-field': {
    render: () => <CodeField label="Code" defaultValue="48" autoSubmit={false} />,
  },
  'color-field': {
    render: () => <ColorField label="Brand color" defaultValue="#7139BF" />,
  },
  'color-swatch': {
    render: () => <ColorSwatch color="var(--medo-color-action-primary)" label="Brand" value="#005F54" />,
  },
  statistics: {
    render: () => <Stat label="Revenue" value="€12,480" change="+8.2%" trend="up" comparison="from last week" />,
  },
  'site-footer': {
    render: () => (
      <SiteFooter
        copyright="© 2026 Harbor"
        legal={
          <>
            <FooterLink href="#imprint">Imprint</FooterLink>
            <FooterLink href="#privacy">Privacy</FooterLink>
          </>
        }
      />
    ),
    wide: true,
  },
  'theme-switch': {
    render: () => <ThemeSwitch content="words" value="light" onChange={noop} />,
  },
  'copy-button': {
    render: () => <CopyButton value="example.com/invite">Copy link</CopyButton>,
  },
  note: {
    render: () => <Note kind="tip">Export the table as CSV.</Note>,
    wide: true,
  },
  tag: {
    render: () => (
      <TagGroup aria-label="Labels" onRemove={noop}>
        <Tag id="design">Design</Tag>
        <Tag id="print">Print</Tag>
      </TagGroup>
    ),
  },
};
