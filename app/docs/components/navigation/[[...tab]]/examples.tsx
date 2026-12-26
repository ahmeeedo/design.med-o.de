/**
 * The Navigation examples of the MDX, and the pieces the Playground stage shares with them. Headers, side navigation
 * and tab bar take a logo, icons and actions as elements, so the compositions live here on the client. Every example
 * takes the `name` of its navigation region, so each landmark and each menu button on the page has its own name.
 * A header or a side navigation sits in a preview, a small page of its own: a <section>, so the header in it is not a
 * second banner of this page, and a containing block, so sticky and fixed parts stay inside it. All examples show
 * Harbor, a project tool, with its website, its help center and its app.
 */
'use client';

import type { CSSProperties, ReactNode } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  ChartColumn,
  CreditCard,
  ExternalLink,
  FolderClosed,
  Grip,
  House,
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { Avatar } from '@med-o/ui/avatar';
import { Badge } from '@med-o/ui/badge';
import { Button } from '@med-o/ui/button';
import { IconButton } from '@med-o/ui/icon-button';
import { AppHeader } from '@med-o/ui/app-header';
import { BottomTabBar, TabBarItem, TabBarMore } from '@med-o/ui/bottom-tab-bar';
import { NavGroup, NavItem, NavList, NavSection, SiteHeader, SkipLink, type NavAction, type NavVariant, type SiteHeaderProps } from '@med-o/ui/navigation';
import { SideNav } from '@med-o/ui/side-nav';

/* ---------- Preview, logo and page content ---------- */

const previewStyle: CSSProperties = {
  flex: '1 1 auto',
  minInlineSize: 0,
  overflow: 'hidden',
  contain: 'layout',
  border: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
  borderRadius: 'var(--medo-radius-lg)',
};

const logoStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 'var(--medo-layout-gap-inline)',
  font: 'var(--medo-typography-heading-sm)',
  color: 'var(--medo-color-text-primary)',
  textDecoration: 'none',
};

const markStyle: CSSProperties = {
  display: 'inline-block',
  inlineSize: 'var(--medo-size-control-sm)',
  blockSize: 'var(--medo-size-control-sm)',
  borderRadius: 'var(--medo-radius-md)',
  background: 'var(--medo-color-action-primary)',
};

const contentStyle: CSSProperties = { display: 'grid', gap: 'var(--medo-layout-gap-content)', padding: 'var(--medo-space-6)' };

const blockStyle: CSSProperties = {
  blockSize: 'var(--medo-space-24)',
  border: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
  borderRadius: 'var(--medo-radius-lg)',
  background: 'var(--medo-color-surface-raised)',
};

const panelStyle: CSSProperties = {
  flex: '0 1 var(--medo-size-width-md)',
  minInlineSize: 0,
  boxSizing: 'border-box',
  padding: 'var(--medo-space-3)',
  border: 'var(--medo-border-width-thin) solid var(--medo-color-border-default)',
  borderRadius: 'var(--medo-radius-lg)',
};

/**
 * A small page that holds a header or an app: `width` limits it to a phone, `height` gives an app its fixed height,
 * `room` keeps space below a header for its open group, `backdrop` paints the gradient a translucent header shows.
 */
export function Preview({
  width,
  height,
  room,
  backdrop,
  children,
}: {
  width?: 'xl' | '2xl';
  height?: '3xl' | '4xl';
  room?: boolean;
  backdrop?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      style={{
        ...previewStyle,
        ...(width && { flex: `0 1 var(--medo-size-width-${width})` }),
        ...(height && { blockSize: `var(--medo-size-width-${height})` }),
        ...(room && { minBlockSize: 'var(--medo-size-width-lg)' }),
        ...(backdrop && { background: 'var(--medo-gradient-aurora), var(--medo-color-surface-default)' }),
      }}
    >
      {children}
    </section>
  );
}

/** The logo link of Harbor. The mark has no letters, so the link's name holds all visible text. */
export function Logo({ markOnly }: { markOnly?: boolean }) {
  return (
    <a href="#" aria-label="Harbor home" style={logoStyle}>
      <span style={markStyle} aria-hidden="true" />
      {!markOnly && <span aria-hidden="true">Harbor</span>}
    </a>
  );
}

/** Stands for the content of the page below a header. */
export function PageContent({ blocks = 1 }: { blocks?: number }) {
  return (
    <div style={contentStyle}>
      {Array.from({ length: blocks }, (_, index) => (
        <div key={index} style={blockStyle} />
      ))}
    </div>
  );
}

/* ---------- Website header ---------- */

export const SITE_ACTIONS: NavAction[] = [
  { label: 'Log in', href: '#', variant: 'ghost' },
  { label: 'Get started', href: '#', variant: 'primary' },
];

/**
 * The header of the Harbor website: logo, three links and the two actions. With `group`, the first entry is a group
 * of that name with four pages, and the preview keeps room for its dropdown.
 */
export function NavigationSite({
  name,
  group,
  actions = true,
  align,
  layout,
  translucent,
}: Pick<SiteHeaderProps, 'align' | 'layout' | 'translucent'> & { name: string; group?: string; actions?: boolean }) {
  return (
    <Preview width={layout === 'mobile' ? '2xl' : undefined} room={Boolean(group)} backdrop={translucent}>
      <SiteHeader
        logo={<Logo />}
        aria-label={name}
        menuLabel={`${name} menu`}
        align={align}
        layout={layout}
        translucent={translucent}
        actions={actions ? SITE_ACTIONS : []}
      >
        {group ? (
          <NavGroup label={group}>
            <NavItem href="#" icon={<ListChecks />}>
              Planning
            </NavItem>
            <NavItem href="#" icon={<Calendar />}>
              Timelines
            </NavItem>
            <NavItem href="#" icon={<MessageSquare />}>
              Team inbox
            </NavItem>
            <NavItem href="#" icon={<ChartColumn />}>
              Reports
            </NavItem>
          </NavGroup>
        ) : (
          <NavItem href="#">Product</NavItem>
        )}
        <NavItem href="#" isCurrent>
          Pricing
        </NavItem>
        <NavItem href="#">Docs</NavItem>
      </SiteHeader>
      <PageContent />
    </Preview>
  );
}

/**
 * The header of the Harbor help center: links in the middle and free actions, a search button and a link in the
 * button look. Below 768 px the search stays in the bar, and the menu holds more links and the support link.
 */
export function NavigationHelpSite({ name }: { name: string }) {
  const search = <IconButton variant="ghost" icon={<Search />} aria-label="Search help" />;
  return (
    <Preview>
      <SiteHeader
        logo={<Logo />}
        aria-label={name}
        menuLabel={`${name} menu`}
        align="center"
        actions={
          <>
            {search}
            <Button href="#" variant="secondary" startIcon={<LifeBuoy />}>
              Support
            </Button>
          </>
        }
        compactActions={search}
        menuIcon={<Grip />}
        menuContent={
          <NavList variant="sheet" aria-label="Help resources">
            <NavItem href="#" icon={<BookOpen />}>
              Handbook
            </NavItem>
            <NavItem href="#" target="_blank" icon={<Users />} endIcon={<ExternalLink />}>
              Community
            </NavItem>
          </NavList>
        }
        menuActions={
          <Button href="#" variant="secondary" size="lg" startIcon={<LifeBuoy />}>
            Support
          </Button>
        }
      >
        <NavItem href="#">Guides</NavItem>
        <NavItem href="#" isCurrent>
          Tutorials
        </NavItem>
        <NavItem href="#">Updates</NavItem>
      </SiteHeader>
      <PageContent />
    </Preview>
  );
}

/* ---------- Nav lists ---------- */

/** Links in the header form on a small panel: short nouns, or the long labels of the don't example. */
export function NavigationLabels({ name, long }: { name: string; long?: boolean }) {
  return (
    <div style={{ ...panelStyle, flex: 'none', padding: 'var(--medo-space-2)' }}>
      <NavList variant="header" aria-label={name}>
        <NavItem href="#" isCurrent>
          {long ? 'Explore products' : 'Product'}
        </NavItem>
        <NavItem href="#">{long ? 'See pricing' : 'Pricing'}</NavItem>
        {!long && <NavItem href="#">Docs</NavItem>}
      </NavList>
    </div>
  );
}

/** The account pages as a nav list in the sidebar form: icons, a count, a titled section and a link to another site. */
export function NavigationAccount({ name }: { name: string }) {
  return (
    <div style={panelStyle}>
      <NavList aria-label={name}>
        <NavItem href="#" icon={<User />} isCurrent>
          Profile
        </NavItem>
        <NavItem href="#" icon={<Bell />}>
          Notifications
        </NavItem>
        <NavItem href="#" icon={<ShieldCheck />}>
          Security
        </NavItem>
        <NavSection title="Team">
          <NavItem href="#" icon={<Users />} count={8} countLabel="8 members">
            Members
          </NavItem>
          <NavItem href="#" target="_blank" icon={<CreditCard />} endIcon={<ExternalLink />}>
            Billing portal
          </NavItem>
        </NavSection>
      </NavList>
    </div>
  );
}

/** The main pages of the app in one of the item forms. The rail panel is as wide as its 40 px items. */
export function NavigationForm({ name, variant }: { name: string; variant: NavVariant }) {
  const rail = variant === 'rail';
  return (
    <div style={rail ? { ...panelStyle, flex: 'none', boxSizing: 'content-box', inlineSize: 'var(--medo-size-control-md)' } : panelStyle}>
      <NavList variant={variant} aria-label={name}>
        <AppMainItems />
      </NavList>
    </div>
  );
}

/** The help center tree: a filter above two levels of groups, status badges on pages that are not final. */
export function NavigationTree({ name }: { name: string }) {
  return (
    <div style={panelStyle}>
      <NavList aria-label={name} filter={{ label: `Filter ${name.toLowerCase()} pages` }}>
        <NavItem href="#">Getting started</NavItem>
        <NavGroup label="Guides">
          <NavGroup label="Planning">
            <NavItem href="#" isCurrent>
              Boards
            </NavItem>
            <NavItem
              href="#"
              badge={
                <Badge tone="info" size="sm">
                  Beta
                </Badge>
              }
            >
              Timelines
            </NavItem>
          </NavGroup>
          <NavGroup label="Billing">
            <NavItem href="#">Invoices</NavItem>
            <NavItem href="#">Tax rates</NavItem>
          </NavGroup>
        </NavGroup>
        <NavGroup label="Reference">
          <NavItem href="#">Shortcuts</NavItem>
          <NavItem
            href="#"
            badge={
              <Badge tone="warning" size="sm">
                Preview
              </Badge>
            }
          >
            Templates
          </NavItem>
        </NavGroup>
      </NavList>
    </div>
  );
}

/* ---------- App ---------- */

function AppMainItems() {
  return (
    <>
      <NavItem href="#" icon={<LayoutDashboard />}>
        Dashboard
      </NavItem>
      <NavItem href="#" icon={<FolderClosed />} count={12} countLabel="12 projects" isCurrent>
        Projects
      </NavItem>
      <NavItem href="#" icon={<ListChecks />}>
        Tasks
      </NavItem>
      <NavItem href="#" icon={<MessageSquare />} count={3} countLabel="3 unread" unread>
        Inbox
      </NavItem>
    </>
  );
}

/**
 * The Harbor app: side navigation with a section and a group, next to the app header with the page title and its
 * actions. Below 640 px the side navigation is hidden and the bottom tab bar takes over, fixed to the bottom of the
 * preview.
 */
export function NavigationApp({ name }: { name: string }) {
  return (
    <Preview height="4xl">
      <div style={{ display: 'flex', blockSize: '100%', background: 'var(--medo-color-surface-subtle)' }}>
        <SideNav
          logo={<Logo />}
          logoMark={<Logo markOnly />}
          aria-label={name}
          collapseLabel={`Collapse ${name.toLowerCase()} navigation`}
          expandLabel={`Expand ${name.toLowerCase()} navigation`}
          user={{ name: 'Alex Morgan', email: 'alex.morgan@example.com' }}
        >
          <AppMainItems />
          <NavSection title="Workspace">
            <NavItem href="#" icon={<Users />}>
              Members
            </NavItem>
            <NavGroup label="Settings" icon={<Settings />}>
              <NavItem href="#">General</NavItem>
              <NavItem href="#">Billing</NavItem>
            </NavGroup>
          </NavSection>
        </SideNav>
        <div style={{ flex: 'auto', minInlineSize: 0, overflow: 'auto' }}>
          <AppHeader
            headingLevel={3}
            title="Projects"
            logo={<Logo markOnly />}
            actions={
              <>
                <IconButton variant="ghost" icon={<Search />} aria-label="Search projects" />
                <IconButton variant="ghost" icon={<Bell />} aria-label="Notifications" />
                <Avatar name="Alex Morgan" size="md" />
              </>
            }
          />
          <PageContent blocks={2} />
        </div>
      </div>
      <BottomTabBar aria-label={`${name} tabs`}>
        <TabBarItem href="#" icon={<House />}>
          Home
        </TabBarItem>
        <TabBarItem href="#" icon={<FolderClosed />} isCurrent>
          Projects
        </TabBarItem>
        <TabBarItem href="#" icon={<ListChecks />}>
          Tasks
        </TabBarItem>
        <TabBarItem href="#" icon={<MessageSquare />} dot dotLabel="3 unread">
          Inbox
        </TabBarItem>
      </BottomTabBar>
    </Preview>
  );
}

/** The bottom tab bar in a phone frame: four destinations and “More”, which opens the rest in a sheet. */
export function NavigationTabBar({ name }: { name: string }) {
  return (
    <Preview width="xl" height="3xl">
      <div style={{ blockSize: '100%', background: 'var(--medo-color-surface-subtle)' }}>
        <PageContent blocks={2} />
      </div>
      <BottomTabBar aria-label={name} display="always">
        <TabBarItem href="#" icon={<House />} isCurrent>
          Home
        </TabBarItem>
        <TabBarItem href="#" icon={<FolderClosed />}>
          Projects
        </TabBarItem>
        <TabBarItem href="#" icon={<ListChecks />}>
          Tasks
        </TabBarItem>
        <TabBarItem href="#" icon={<MessageSquare />} dot dotLabel="3 unread">
          Inbox
        </TabBarItem>
        <TabBarMore>
          <NavItem href="#" icon={<Calendar />}>
            Calendar
          </NavItem>
          <NavItem href="#" icon={<Users />}>
            Members
          </NavItem>
          <NavItem href="#" icon={<Settings />}>
            Settings
          </NavItem>
        </TabBarMore>
      </BottomTabBar>
    </Preview>
  );
}

/* ---------- Skip link ---------- */

/** A skip link in a small page: hidden until it has the keyboard focus, then it leads to the text below. */
export function NavigationSkipLink({ label }: { label: string }) {
  return (
    <Preview width="xl">
      <SkipLink href="#navigation-skip-target">{label}</SkipLink>
      <div style={contentStyle}>
        <p id="navigation-skip-target" tabIndex={-1} className="medo-text-body-sm medo-text-secondary">
          Press Tab until the focus reaches this frame: the skip link appears in its top corner.
        </p>
      </div>
    </Preview>
  );
}

/** The header of a website at its full width, as a picture for the anatomy and the measures. */
export function NavigationHeaderSpec() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-4xl)', isolation: 'isolate' }}>
      <SiteHeader logo={<Logo />} aria-label="Website example" layout="desktop" actions={SITE_ACTIONS.slice(1)}>
        <NavGroup label="Product">
          <NavItem href="#">Planning</NavItem>
        </NavGroup>
        <NavItem href="#" isCurrent>
          Pricing
        </NavItem>
        <NavItem href="#">Docs</NavItem>
      </SiteHeader>
    </div>
  );
}

/** Links in the form of the side navigation, as a picture. */
export function NavigationListSpec() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-md)' }}>
      <NavList aria-label="App example">
        <NavItem href="#" icon={<LayoutDashboard />}>
          Dashboard
        </NavItem>
        <NavItem href="#" icon={<FolderClosed />} count={12} countLabel="12 projects" isCurrent>
          Projects
        </NavItem>
        <NavGroup label="Settings" icon={<Settings />}>
          <NavItem href="#">General</NavItem>
        </NavGroup>
      </NavList>
    </div>
  );
}

/** The header of an app, as a picture. */
export function NavigationAppHeaderSpec() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-3xl)', isolation: 'isolate' }}>
      <AppHeader
        headingLevel={3}
        title="Projects"
        actions={
          <>
            <IconButton variant="ghost" icon={<Search />} aria-label="Search" />
            <IconButton variant="ghost" icon={<Bell />} aria-label="News" />
            <Avatar name="Alex Morgan" size="md" />
          </>
        }
      />
    </div>
  );
}

/** The bottom tab bar, as a picture. Its place at the bottom of the screen stays inside the frame. */
export function NavigationTabBarSpec() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-xl)', blockSize: 'var(--medo-space-16)', contain: 'layout' }}>
      <BottomTabBar aria-label="Phone example" display="always">
        <TabBarItem href="#" icon={<House />} isCurrent>
          Home
        </TabBarItem>
        <TabBarItem href="#" icon={<FolderClosed />}>
          Projects
        </TabBarItem>
        <TabBarItem href="#" icon={<ListChecks />}>
          Tasks
        </TabBarItem>
        <TabBarItem href="#" icon={<MessageSquare />} dot dotLabel="3 unread">
          Inbox
        </TabBarItem>
        <TabBarMore>
          <NavItem href="#">Settings</NavItem>
        </TabBarMore>
      </BottomTabBar>
    </div>
  );
}

/** One link of the side navigation, for the states. */
export function NavigationState({ isCurrent }: { isCurrent?: boolean }) {
  return (
    <div style={{ inlineSize: '100%' }}>
      <NavList aria-label="State example">
        <NavItem href="#" icon={<FolderClosed />} isCurrent={isCurrent}>
          Projects
        </NavItem>
      </NavList>
    </div>
  );
}
