/**
 * The code under the Playground of every component page: what the stage shows, with real content, as somebody would
 * write it in an app. scripts/playground-code.mjs reads this file before every build, and its source text is the code
 * people copy, so nothing here runs on the site. It is type-checked with the rest of the site, and
 * `npm run check:samples` type-checks it again with every setting, one by one and in pairs, with its imports.
 *
 * Add a component: one entry under the folder name of its page.
 *   code      The component with the settings of the Playground at their defaults. Only components of the library and
 *             of other packages, no constants of this file: each piece has to work alone.
 *   tag       The component that takes the settings, when it is not the one the page is named after.
 *   settings  What an option of a setting writes, when it is not simply `name="option"` or `name`: an element for an
 *             icon, a text that fits a state, another value for several choices. `undefined` takes a prop away, and
 *             `children` replaces the content. The keys are the setting and its option, “true” and “false” for a switch.
 */
import type { ReactNode } from 'react';
import { parseDate, parseDateTime } from '@internationalized/date';
import { Accordion, AccordionItem } from '@med-o/ui/accordion';
import {
  Alert, AlertDialog, Avatar, Badge, BottomSheet, Breadcrumbs, BulkActionBar, Button, ButtonGroup, Card, Carousel, Cell, Checkbox, CheckboxGroup, ChoiceCard, Code, CodeBlock, CodeField,
  ColorField, ColorSwatch, Column, Combobox, Container, CopyButton, DatePicker, DescriptionItem, DescriptionList, Dialog, DialogTrigger, Divider, Drawer, EmptyState, FooterGroup, FooterLink, Form, Grid,
  GridItem, IconButton, Image, InputAction, Link, List, ListBox, ListItem, ListRow, ListView, Menu, MenuButton, MenuItem, MenuSection, MenuTrigger, NavItem, Note, NumberField, OnThisPage, Option,
  Pagination, Person, Popover, PopoverTrigger, ProgressBar, Radio, RadioGroup, Rating, Row, SearchField, Select, Shortcut, SiteFooter, SiteHeader, Slider, Stack, Stat, Step, Stepper, Switch, Tab,
  TabList, TabPanel, Table, TableBody, TableHeader, Tabs, Tag, TagGroup, TextField, ThemeSwitch, ToggleButton, Tooltip, TooltipTrigger, UploadField,
} from '@med-o/ui';
import { Archive, ArrowRight, Bell, Bold, CircleCheck, Clock, Copy, Download, Eye, Filter, FolderInput, Globe, Heart, Inbox, Info, Link2, Mail, MapPin, Pencil, Plus, Search, ShoppingCart, Tag as TagIcon, Trash2, User, Users, X } from 'lucide-react';

export interface PlaygroundSample {
  code: () => ReactNode;
  tag?: string;
  settings?: Record<string, Record<string, Record<string, unknown>>>;
}

export const SAMPLES: Record<string, PlaygroundSample> = {
  container: {
    code: () => (
      <Container>
        <h1 className="medo-text-heading-xl">Projects</h1>
      </Container>
    ),
  },
  grid: {
    code: () => (
      <Grid as="ul">
        <li>
          <Card title="Roadmap 2027" subtitle="Updated today" />
        </li>
        <li>
          <Card title="Design review" subtitle="Updated yesterday" />
        </li>
        <li>
          <Card title="Q4 budget" subtitle="Updated 3 days ago" />
        </li>
      </Grid>
    ),
    settings: {
      columns: {
        2: { columns: 2 },
        3: { columns: 3 },
        4: { columns: 4 },
        layout: {
          columns: 'layout',
          children: (
            <>
              <GridItem as="li" span={4}>
                <Card title="Roadmap 2027" subtitle="Updated today" />
              </GridItem>
              <GridItem as="li" span={4}>
                <Card title="Design review" subtitle="Updated yesterday" />
              </GridItem>
              <GridItem as="li" span={4}>
                <Card title="Q4 budget" subtitle="Updated 3 days ago" />
              </GridItem>
            </>
          ),
        },
      },
    },
  },
  divider: {
    code: () => (
      <Stack>
        <p>Your plan renews on March 1.</p>
        <Divider />
        <p>You can cancel at any time.</p>
      </Stack>
    ),
  },
  stack: {
    code: () => (
      <Stack>
        <Button>Upload</Button>
        <Button variant="secondary">New folder</Button>
        <p>12 files, 3 shared</p>
      </Stack>
    ),
    settings: {
      children: {
        six: {
          children: (
            <>
              <Button>Upload</Button>
              <Button variant="secondary">New folder</Button>
              <p>12 files, 3 shared</p>
              <Button variant="secondary">Rename</Button>
              <Button variant="ghost">Move</Button>
              <Badge tone="success">Synced</Badge>
            </>
          ),
        },
      },
    },
  },
  button: {
    code: () => <Button>Button</Button>,
    settings: { icon: { start: { startIcon: <Plus /> }, end: { endIcon: <ArrowRight /> } } },
  },
  'icon-button': {
    code: () => <IconButton icon={<Plus />} aria-label="Add file" />,
    settings: {
      icon: {
        edit: { icon: <Pencil />, 'aria-label': 'Rename file' },
        delete: { icon: <Trash2 />, 'aria-label': 'Delete file' },
        close: { icon: <X />, 'aria-label': 'Close preview' },
      },
    },
  },
  link: {
    code: () => (
      <Link href="/projects" variant="standalone" arrow>
        View all projects
      </Link>
    ),
    settings: { variant: { inline: { variant: undefined, arrow: undefined, children: 'plans and prices' } } },
  },
  menu: {
    code: () => (
      <MenuTrigger>
        <MenuButton aria-label="More actions for Q3-Report.pdf" />
        <Menu title="Q3-Report.pdf" onAction={(key) => console.log(key)}>
          <MenuSection aria-label="Edit">
            <MenuItem id="rename" icon={<Pencil />} shortcut="F2">
              Rename
            </MenuItem>
            <MenuItem id="duplicate" icon={<Copy />} shortcut="Mod+D">
              Duplicate
            </MenuItem>
          </MenuSection>
          <MenuSection aria-label="Danger">
            <MenuItem id="delete" icon={<Trash2 />} variant="danger">
              Delete
            </MenuItem>
          </MenuSection>
        </Menu>
      </MenuTrigger>
    ),
  },
  'toggle-button': {
    code: () => <ToggleButton icon={<Heart />}>Favorite</ToggleButton>,
    settings: { icon: { none: { icon: undefined }, bold: { icon: <Bold />, children: 'Bold' } } },
  },
  checkbox: {
    code: () => <Checkbox description="Required to create your workspace.">I accept the terms of service</Checkbox>,
    settings: {
      isInvalid: { true: { isInvalid: true, errorMessage: 'Accept the terms to continue.' } },
      isIndeterminate: { true: { isIndeterminate: true, description: '3 of 8 members are selected.', children: 'Select all members' } },
    },
  },
  combobox: {
    code: () => (
      <Combobox label="Assignee" description="Type a name, for example “mul”." defaultValue="mueller">
        <Option id="mueller">Anna Müller</Option>
        <Option id="lorenz">Ben Lorenz</Option>
        <Option id="cetin">Can Çetin</Option>
        <Option id="mulder">Daan Mulder</Option>
      </Combobox>
    ),
    settings: {
      selectionMode: { multiple: { label: 'Assignees', selectionMode: 'multiple', defaultValue: ['mueller', 'lorenz'] } },
      leadingIcon: { search: { leadingIcon: <Search /> }, user: { leadingIcon: <User /> } },
      isInvalid: { true: { isInvalid: true, errorMessage: 'Choose at least one person.' } },
    },
  },
  'date-and-time': {
    code: () => <DatePicker label="Appointment date" defaultValue={parseDate('2026-10-12')} />,
    settings: { granularity: { minute: { granularity: 'minute', defaultValue: parseDateTime('2026-10-12T09:30') } } },
  },
  form: {
    code: () => (
      <Form
        className="medo-stack medo-gap-fields"
        onSave={async (data) => {
          const response = await fetch('/api/sign-up', { method: 'POST', body: data });
          if (!response.ok) throw new Error('The account could not be created.');
        }}
      >
        <TextField label="Name" name="name" isRequired autoComplete="name" errorMessage="Enter your name." />
        <TextField label="Email" name="email" type="email" isRequired autoComplete="email" errorMessage="Enter a valid email address." />
        <div>
          <Button type="submit">Create account</Button>
        </div>
      </Form>
    ),
  },
  listbox: {
    code: () => (
      <ListBox aria-label="Assignee" selectionMode="single" defaultSelectedKeys={['anna']}>
        <Option id="anna" icon={<User />}>
          Anna Weber
        </Option>
        <Option id="ben" icon={<User />}>
          Ben Lorenz
        </Option>
        <Option id="team" icon={<Users />} description="Everyone in the design team">
          Design team
        </Option>
      </ListBox>
    ),
  },
  'number-field': {
    code: () => <NumberField label="Quantity" description="1 to 99" defaultValue={2} minValue={1} maxValue={99} />,
    settings: { isInvalid: { true: { isInvalid: true, errorMessage: 'Order at most 99.' } } },
  },
  radio: {
    code: () => (
      <RadioGroup label="Delivery" description="Choose one option." defaultValue="standard">
        <Radio value="standard" description="3–5 working days">
          Standard
        </Radio>
        <Radio value="express" description="Next working day">
          Express
        </Radio>
        <Radio value="pickup">Pick-up</Radio>
      </RadioGroup>
    ),
    settings: { isInvalid: { true: { isInvalid: true, defaultValue: undefined, errorMessage: 'Choose a delivery option.' } } },
  },
  search: { code: () => <SearchField label="Search invoices" placeholder="Number or customer" /> },
  select: {
    code: () => (
      <Select label="Country" description="Used for shipping and taxes.">
        <Option id="de">Germany</Option>
        <Option id="at">Austria</Option>
        <Option id="ch">Switzerland</Option>
      </Select>
    ),
    settings: {
      selectionMode: { multiple: { label: 'Shipping countries', description: 'Customers in these countries can order.', selectionMode: 'multiple', defaultValue: ['de', 'at'] } },
      leadingIcon: { globe: { leadingIcon: <Globe /> }, pin: { leadingIcon: <MapPin /> } },
      isInvalid: { true: { isInvalid: true, errorMessage: 'Choose a country.' } },
    },
  },
  slider: {
    code: () => <Slider label="Volume" defaultValue={40} />,
    settings: { showTicks: { true: { showTicks: true, step: 20 } } },
  },
  switch: {
    code: () => (
      <Switch defaultSelected description="Get an email when someone comments on your files.">
        Email notifications
      </Switch>
    ),
  },
  'text-field': {
    code: () => <TextField label="Email" type="email" autoComplete="email" placeholder="name@example.com" description="We only use it for the login." />,
    settings: {
      leadingIcon: {
        search: { label: 'Find a member', type: 'text', autoComplete: 'off', placeholder: 'Name or email', description: undefined, leadingIcon: <Search /> },
        mail: { leadingIcon: <Mail /> },
      },
      trailing: {
        'show password': {
          label: 'Password',
          type: 'password',
          autoComplete: 'new-password',
          placeholder: undefined,
          description: 'At least 12 characters.',
          trailing: <InputAction aria-label="Show password" icon={<Eye />} onPress={() => {}} />,
        },
      },
      isInvalid: { true: { isInvalid: true, errorMessage: 'Check what you entered.' } },
    },
  },
  upload: {
    code: () => <UploadField label="Documents and photos" typesLabel="PDF, JPG or PNG" files={[]} onAdd={(files) => console.log(files)} onRemove={(id) => console.log(id)} />,
  },
  'bottom-sheet': {
    code: () => (
      <DialogTrigger>
        <Button>Share project</Button>
        <BottomSheet
          title="Share project"
          footer={(close) => (
            <Button size="lg" onPress={close}>
              Copy link
            </Button>
          )}
        >
          <p>Everyone with the link can view the project.</p>
        </BottomSheet>
      </DialogTrigger>
    ),
  },
  'alert-dialog': {
    code: () => (
      <DialogTrigger>
        <Button variant="secondary">Open</Button>
        <AlertDialog title="Delete Q3-Report.pdf?" actionLabel="Delete">
          The file will be deleted for everyone in this workspace. This cannot be undone.
        </AlertDialog>
      </DialogTrigger>
    ),
    settings: {
      tone: {
        warning: { tone: 'warning', title: 'Discard changes?', actionLabel: 'Discard', cancelLabel: 'Keep editing', children: 'Your changes to “Invite member” will be lost.' },
        info: { tone: 'info', title: 'Stay signed in?', actionLabel: 'Stay signed in', cancelLabel: 'Sign out', children: 'You will be signed out in 2 minutes because you have been inactive.' },
      },
    },
  },
  dialog: {
    code: () => (
      <DialogTrigger>
        <Button>Open</Button>
        <Dialog title="Invite member" description="New members get access to all projects in this workspace." primaryAction={{ label: 'Send invite', form: 'invite' }}>
          {(close) => (
            <form
              id="invite"
              onSubmit={(event) => {
                event.preventDefault();
                close();
              }}
            >
              <TextField label="Email" type="email" isRequired placeholder="name@company.com" />
            </form>
          )}
        </Dialog>
      </DialogTrigger>
    ),
    settings: {
      primaryAction: {
        none: {
          title: 'Project details',
          description: 'Website relaunch',
          primaryAction: undefined,
          children: (
            <DescriptionList>
              <DescriptionItem term="Owner">Anna Schmidt</DescriptionItem>
              <DescriptionItem term="Members">6</DescriptionItem>
            </DescriptionList>
          ),
        },
        'Delete project': {
          title: 'Delete project',
          description: 'The project is removed for everyone in this workspace. This cannot be undone.',
          primaryAction: { label: 'Delete project', variant: 'danger' },
          children: (
            <List>
              <ListItem>48 files</ListItem>
              <ListItem>6 members lose access</ListItem>
            </List>
          ),
        },
      },
    },
  },
  drawer: {
    code: () => (
      <DialogTrigger>
        <Button variant="secondary">Open</Button>
        <Drawer title="Account">
          <Switch labelPosition="start" defaultSelected>
            Payment reminders
          </Switch>
        </Drawer>
      </DialogTrigger>
    ),
    settings: {
      footer: {
        'Reset and Apply': {
          title: 'Filter',
          footer: (close: () => void) => (
            <ButtonGroup>
              <Button variant="secondary">Reset</Button>
              <Button onPress={close}>Apply</Button>
            </ButtonGroup>
          ),
          children: (
            <CheckboxGroup label="Status" defaultValue={['open']}>
              <Checkbox value="draft">Draft</Checkbox>
              <Checkbox value="open">Open</Checkbox>
              <Checkbox value="paid">Paid</Checkbox>
            </CheckboxGroup>
          ),
        },
      },
    },
  },
  popover: {
    code: () => (
      <PopoverTrigger>
        <Button variant="secondary" startIcon={<Filter />}>
          Filter
        </Button>
        <Popover title="Filter">
          <CheckboxGroup label="Status" defaultValue={['open', 'overdue']}>
            <Checkbox value="open">Open</Checkbox>
            <Checkbox value="overdue">Overdue</Checkbox>
            <Checkbox value="paid">Paid</Checkbox>
          </CheckboxGroup>
        </Popover>
      </PopoverTrigger>
    ),
    settings: { primaryAction: { Apply: { primaryAction: { label: 'Apply' } } } },
  },
  tooltip: {
    code: () => (
      <TooltipTrigger>
        <IconButton aria-label="Copy link" tooltip={false} icon={<Link2 />} variant="secondary" />
        <Tooltip>Copy link</Tooltip>
      </TooltipTrigger>
    ),
  },
  alert: {
    code: () => <Alert title="New export format">You can now export reports as CSV.</Alert>,
    settings: {
      tone: {
        success: { tone: 'success', title: 'Import finished', children: '248 contacts were added to your workspace.' },
        warning: { tone: 'warning', title: 'Your trial ends in 3 days', children: 'Choose a plan to keep your projects.' },
        danger: { tone: 'danger', title: 'Payment failed', children: 'Check your card details and try again.' },
      },
      actions: {
        one: {
          actions: (
            <Button variant="text" size="sm">
              Show details
            </Button>
          ),
        },
        two: {
          actions: (
            <>
              <Button variant="text" size="sm">
                Show details
              </Button>
              <Button variant="text" size="sm">
                Remind me later
              </Button>
            </>
          ),
        },
      },
      onDismiss: { 'close button': { onDismiss: () => {} } },
    },
  },
  badge: {
    code: () => (
      <Badge tone="success" dot>
        Paid
      </Badge>
    ),
    settings: {
      tone: {
        neutral: { tone: undefined, children: 'Draft' },
        brand: { tone: 'brand', children: 'New' },
        warning: { tone: 'warning', children: 'Due soon' },
        danger: { tone: 'danger', children: 'Overdue' },
        info: { tone: 'info', children: 'In review' },
      },
      icon: { check: { icon: <CircleCheck /> }, clock: { icon: <Clock /> }, info: { icon: <Info /> } },
    },
  },
  'empty-state': {
    code: () => (
      <EmptyState
        title="No projects yet"
        description="Projects keep files, tasks and people together."
        action={{ label: 'Create project' }}
        secondaryAction={{ label: 'Learn more', href: '/help' }}
      />
    ),
    settings: {
      type: {
        'no-results': { type: 'no-results', title: 'No results for “invoice 2025”', description: 'Check the spelling or remove some filters.', action: { label: 'Clear filters' }, secondaryAction: undefined },
        error: { type: 'error', title: 'Couldn’t load projects', description: 'Your data is safe. Try again in a moment.', action: { label: 'Try again' }, secondaryAction: undefined },
        'no-access': { type: 'no-access', title: 'You don’t have access', description: 'Ask a workspace admin to add you to this project.', action: { label: 'Request access' }, secondaryAction: undefined },
        'all-done': { type: 'all-done', title: 'You’re all caught up', description: 'New notifications will show up here.', action: undefined, secondaryAction: { label: 'View archive', href: '/archive' } },
      },
      icon: { inbox: { icon: <Inbox /> } },
      illustration: { placeholder: { illustration: <Image src="/empty-projects.svg" alt="" width={240} height={160} /> } },
    },
  },
  progress: {
    code: () => <ProgressBar label="Uploading 3 files" value={64} description="2 of 3 files, about 12 s left" />,
    settings: {
      status: {
        success: { status: 'success', label: 'Upload complete', value: 100, description: '3 of 3 files' },
        error: { status: 'error', label: 'Upload failed', description: 'Connection lost. Try again.' },
      },
    },
  },
  breadcrumbs: {
    code: () => (
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Projects', href: '/projects' },
          { label: 'Website relaunch', href: '/projects/website' },
          { label: 'Design review' },
        ]}
      />
    ),
    settings: {
      items: {
        '6 levels - collapsed': {
          items: [
            { label: 'Home', href: '/' },
            { label: 'Clients', href: '/clients' },
            { label: 'Harbor Clinic', href: '/clients/harbor' },
            { label: 'Website relaunch', href: '/clients/harbor/website' },
            { label: 'Reviews', href: '/clients/harbor/website/reviews' },
            { label: 'Design review' },
          ],
        },
        'long label': {
          items: [
            { label: 'Home', href: '/' },
            { label: 'Projects', href: '/projects' },
            { label: 'Annual report 2026: marketing and communication', href: '/projects/report' },
            { label: 'Design review' },
          ],
        },
      },
    },
  },
  navigation: {
    code: () => (
      <SiteHeader
        logo={<Link href="/">Harbor</Link>}
        actions={[
          { label: 'Log in', href: '/login', variant: 'ghost' },
          { label: 'Get started', href: '/sign-up', variant: 'primary' },
        ]}
      >
        <NavItem href="/product">Product</NavItem>
        <NavItem href="/pricing" isCurrent>
          Pricing
        </NavItem>
        <NavItem href="/docs">Docs</NavItem>
      </SiteHeader>
    ),
  },
  'on-this-page': {
    code: () => (
      <OnThisPage
        label="In this policy"
        items={[
          { id: 'purpose', label: 'Purpose' },
          { id: 'data', label: 'Data we store' },
          { id: 'access', label: 'Who has access' },
        ]}
      />
    ),
  },
  pagination: {
    code: () => <Pagination totalItems={380} defaultPage={5} />,
    settings: { onPageSizeChange: { shown: { onPageSizeChange: (size: number) => console.log(size) } } },
  },
  stepper: {
    code: () => (
      <Stepper aria-label="New invoice" current={1}>
        <Step>Customer</Step>
        <Step>Items</Step>
        <Step>Payment</Step>
      </Stepper>
    ),
    settings: {
      descriptions: {
        true: {
          children: (
            <>
              <Step description="Who pays">Customer</Step>
              <Step description="What you bill">Items</Step>
              <Step description="Due date and method">Payment</Step>
            </>
          ),
        },
      },
    },
  },
  tabs: {
    code: () => (
      <Tabs>
        <TabList aria-label="Project">
          <Tab id="overview">Overview</Tab>
          <Tab id="activity" count={3} countLabel="3 new">
            Activity
          </Tab>
          <Tab id="members">Members</Tab>
        </TabList>
        <TabPanel id="overview">24 open tasks, 7 due this week.</TabPanel>
        <TabPanel id="activity">3 new comments since your last visit.</TabPanel>
        <TabPanel id="members">12 members, 2 pending invites.</TabPanel>
      </Tabs>
    ),
  },
  accordion: {
    code: () => (
      <Accordion defaultExpandedKeys={['notifications']}>
        <AccordionItem id="profile" icon={<User />} title="Profile" description="Name, photo and language">
          Your name and photo are visible to your team.
        </AccordionItem>
        <AccordionItem id="notifications" icon={<Bell />} title="Notifications" description="Email and push">
          <Switch labelPosition="start" defaultSelected>
            Email notifications
          </Switch>
        </AccordionItem>
      </Accordion>
    ),
  },
  avatar: {
    code: () => <Avatar name="Lea Meyer" size="lg" src="/people/lea-meyer.jpg" />,
    settings: { shape: { square: { name: 'Harbor Clinic', shape: 'square' } } },
  },
  'bulk-action-bar': {
    code: () => (
      <BulkActionBar
        count={3}
        onClear={() => {}}
        actions={[
          { label: 'Export', icon: <Download />, onAction: () => {} },
          { label: 'Archive', icon: <Archive />, onAction: () => {} },
          { label: 'Delete', icon: <Trash2 />, variant: 'danger', onAction: () => {} },
        ]}
      />
    ),
    settings: {
      actions: {
        'five - overflow': {
          actions: [
            { label: 'Export', icon: <Download />, onAction: () => {} },
            { label: 'Archive', icon: <Archive />, onAction: () => {} },
            { label: 'Move', icon: <FolderInput />, onAction: () => {} },
            { label: 'Add label', icon: <TagIcon />, onAction: () => {} },
            { label: 'Delete', icon: <Trash2 />, variant: 'danger', onAction: () => {} },
          ],
        },
      },
    },
  },
  card: {
    code: () => (
      <Card title="Hillside site survey" subtitle="Updated 2 hours ago">
        Photos, measurements and notes from the visit on March 12.
      </Card>
    ),
    settings: {
      media: { image: { media: <Image src="/survey.jpg" alt="" ratio="16:9" radius="none" /> } },
      footer: {
        buttons: {
          footer: (
            <ButtonGroup context="footer">
              <Button variant="secondary" size="sm">
                Share
              </Button>
              <Button size="sm">Add photos</Button>
            </ButtonGroup>
          ),
        },
      },
      href: { link: { href: '/surveys/hillside' } },
    },
  },
  carousel: {
    code: () => (
      <Carousel title="New releases" viewAll={{ href: '/releases', label: 'View all new releases' }}>
        <Image src="/covers/night-drive.jpg" alt="Night Drive by Kora" ratio="1:1" />
        <Image src="/covers/low-tide.jpg" alt="Low Tide by Mara Lind" ratio="1:1" />
        <Image src="/covers/paper-sun.jpg" alt="Paper Sun by The Fields" ratio="1:1" />
      </Carousel>
    ),
    settings: { layout: { single: { title: 'Album of the day', layout: 'single', viewAll: undefined } } },
  },
  'code-block': {
    code: () => <CodeBlock code="const total = price * quantity;" language="tsx" title="total.ts" lineNumbers copyable />,
    settings: {
      language: {
        css: { code: '.total { color: var(--medo-color-text-primary); }', language: 'css', title: 'total.css' },
        bash: { code: 'npm install @med-o/ui', language: 'bash', title: 'Terminal' },
        json: { code: '{ "name": "my-app" }', language: 'json', title: 'package.json' },
        text: { code: 'Your invoice is ready.', language: 'text', title: 'message.txt' },
      },
    },
  },
  'image-and-media': {
    code: () => <Image src="/trail.jpg" alt="Sun above green hills on a clear morning" width={800} height={534} ratio="16:9" />,
    settings: {
      overlay: {
        bottom: { overlay: { title: 'Ridge trail at sunrise', meta: 'Tour, 4 h 30 min', position: 'bottom' } },
        top: { overlay: { title: 'Ridge trail at sunrise', meta: 'Tour, 4 h 30 min', position: 'top' } },
      },
      badge: { featured: { badge: <Badge size="sm">Featured</Badge> } },
      play: { md: { play: 'md' }, lg: { play: 'lg' } },
    },
  },
  'inline-code': {
    code: () => (
      <p>
        Your export is saved as <Code>invoices-2026-12.csv</Code> in the Downloads folder.
      </p>
    ),
  },
  list: {
    code: () => (
      <List>
        <ListItem>All invoices of the selected year</ListItem>
        <ListItem>Payment status and due date</ListItem>
        <ListItem>Customer name and billing address</ListItem>
      </List>
    ),
  },
  'list-view': {
    code: () => (
      <ListView aria-label="Inbox">
        <ListRow id="lea" title="Lea M." description="Approved the budget for Q4" meta="09:41" leading={<Avatar name="Lea M." decorative />} unread />
        <ListRow id="sam" title="Sam K." description="Shared “Roadmap 2027” with you" meta="Yesterday" leading={<Avatar name="Sam K." decorative />} />
      </ListView>
    ),
  },
  table: {
    code: () => (
      <Table aria-label="Invoices from September">
        <TableHeader>
          <Column id="id" isRowHeader>
            Invoice
          </Column>
          <Column id="customer">Customer</Column>
          <Column id="amount" align="end">
            Amount
          </Column>
        </TableHeader>
        <TableBody>
          <Row id="2041">
            <Cell>INV-2041</Cell>
            <Cell>Paul Wagner</Cell>
            <Cell align="end">€420.50</Cell>
          </Row>
          <Row id="2040">
            <Cell>INV-2040</Cell>
            <Cell>Jonas Bauer</Cell>
            <Cell align="end">€2,310.00</Cell>
          </Row>
        </TableBody>
      </Table>
    ),
  },
  key: { tag: 'Shortcut', code: () => <Shortcut keys="Mod+K" /> },
  person: {
    code: () => <Person name="Lea Meyer" description="Product designer" />,
    settings: { shape: { square: { name: 'Harbor Logistics', description: '12 members', shape: 'square' } } },
  },
  rating: {
    code: () => <Rating value={4.5} />,
    settings: { showValue: { true: { showValue: true, children: '128 ratings' } } },
  },
  'choice-card': {
    code: () => (
      <RadioGroup label="Delivery" defaultValue="standard">
        <ChoiceCard value="standard" description="Arrives in 3 to 5 working days." trailing="Free">
          Standard
        </ChoiceCard>
        <ChoiceCard value="express" description="Arrives tomorrow before noon." trailing="€4.90">
          Express
        </ChoiceCard>
      </RadioGroup>
    ),
  },
  'code-field': {
    code: () => <CodeField label="Code" description="We sent it to anna@example.com." length={4} autoSubmit={false} />,
    settings: { isInvalid: { true: { isInvalid: true, errorMessage: 'This code is not right. Check it or get a new one.' } } },
  },
  'color-field': {
    code: () => <ColorField label="Brand color" defaultValue="#7139BF" />,
    settings: { isInvalid: { true: { isInvalid: true, errorMessage: 'Choose a darker color.' } } },
  },
  'color-swatch': { code: () => <ColorSwatch color="var(--medo-color-action-primary)" label="Brand" value="#005F54" /> },
  statistics: {
    code: () => (
      <Stat
        label="Revenue"
        value={12480}
        formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
        change="+8.2%"
        comparison="from last week"
        trend="up"
      />
    ),
    settings: {
      trend: {
        none: { change: undefined, comparison: undefined, trend: undefined },
        down: { change: '-8.2%', trend: 'down' },
        flat: { change: '0%', trend: 'flat' },
      },
      icon: { users: { icon: <Users /> }, cart: { icon: <ShoppingCart /> } },
    },
  },
  'site-footer': {
    code: () => (
      <SiteFooter
        description="Shipping for small shops, from the label to the door."
        copyright="© 2026 Harbor"
        legal={
          <>
            <FooterLink href="/imprint">Imprint</FooterLink>
            <FooterLink href="/privacy">Privacy</FooterLink>
          </>
        }
      >
        <FooterGroup title="Product">
          <FooterLink href="/features">Features</FooterLink>
          <FooterLink href="/pricing">Pricing</FooterLink>
        </FooterGroup>
        <FooterGroup title="Company">
          <FooterLink href="/about">About</FooterLink>
          <FooterLink href="/jobs">Jobs</FooterLink>
        </FooterGroup>
      </SiteFooter>
    ),
  },
  'theme-switch': { code: () => <ThemeSwitch /> },
  'copy-button': {
    code: () => <CopyButton value="https://example.com/invite/7f3k">Copy link</CopyButton>,
  },
  note: {
    code: () => <Note>Dates follow the language of the page.</Note>,
    settings: {
      kind: {
        tip: { kind: 'tip', children: 'Export the table as CSV to open it in a spreadsheet.' },
        warning: { kind: 'warning', children: 'A link in an invitation works for seven days.' },
        caution: { kind: 'caution', children: 'Deleting a workspace removes its files for every member.' },
      },
    },
  },
  tag: {
    code: () => (
      <TagGroup label="Labels of Q3-Report.pdf" onRemove={(keys) => console.log(keys)}>
        <Tag id="finance">Finance</Tag>
        <Tag id="q3">Q3 2026</Tag>
        <Tag id="report">Report</Tag>
      </TagGroup>
    ),
    settings: {
      selectionMode: {
        single: { label: 'Filter files by type', onRemove: undefined, selectionMode: 'single', defaultSelectedKeys: ['finance'] },
        multiple: { label: 'Filter files by type', onRemove: undefined, selectionMode: 'multiple', defaultSelectedKeys: ['finance'] },
      },
    },
  },
};
