/**
 * The examples of the Tabs page. A tab takes its icon as an element, so the compositions live here on the client.
 * All tab lists are on one page, next to the tabs of the page itself, so each has its own name.
 */
'use client';

import type { CSSProperties, ReactNode } from 'react';
import { Activity, FileText, LayoutGrid, MessageSquare, Paperclip, Settings, Users } from 'lucide-react';
import { Tab, TabList, TabPanel, Tabs, type TabsProps } from '@med-o/ui/tabs';

interface View {
  id: string;
  label: string;
  icon?: ReactNode;
  count?: number;
  countLabel?: string;
  /** The line the panel shows. */
  panel: string;
}

/** Tabs fill their container: the area of an example, at most 560 px wide. */
const area: CSSProperties = {
  flex: 'auto',
  minInlineSize: 0,
  maxInlineSize: 'var(--medo-size-width-4xl)',
};

/** One tab list with a line of text per panel. `label` names the list, `width` caps the area. */
function TabSet({ label, views, width, ...props }: { label: string; views: View[]; width?: string } & Omit<TabsProps, 'children'>) {
  return (
    <div style={width ? { ...area, maxInlineSize: width } : area}>
      <Tabs {...props}>
        <TabList aria-label={label}>
          {views.map((view) => (
            <Tab key={view.id} id={view.id} icon={view.icon} count={view.count} countLabel={view.countLabel}>
              {view.label}
            </Tab>
          ))}
        </TabList>
        {views.map((view) => (
          <TabPanel key={view.id} id={view.id}>
            <p className="medo-text-body-sm medo-text-secondary">{view.panel}</p>
          </TabPanel>
        ))}
      </Tabs>
    </div>
  );
}

/** Anatomy: every part at once – track, tabs, thumb, icons, a count and the panel. */
export function TabsAnatomy() {
  return (
    <TabSet
      label="Task"
      views={[
        { id: 'details', label: 'Details', icon: <FileText />, panel: 'Update the pricing page, due Friday, assigned to Anna Keller.' },
        { id: 'comments', label: 'Comments', icon: <MessageSquare />, count: 4, countLabel: '4 new', panel: '4 new comments since your last visit.' },
        { id: 'files', label: 'Files', icon: <Paperclip />, panel: 'Pricing-table.fig and 2 more files.' },
      ]}
    />
  );
}

/** Do: one noun per tab. */
export function TabsNouns() {
  return (
    <TabSet
      label="Workspace"
      views={[
        { id: 'projects', label: 'Projects', panel: '8 active projects, 3 archived.' },
        { id: 'people', label: 'People', panel: '27 people in 4 teams.' },
        { id: 'billing', label: 'Billing', panel: 'Team plan, next invoice on January 1.' },
      ]}
    />
  );
}

/** Don't: labels that read like actions. They are long, so the track scrolls where the nouns fit. */
export function TabsSentences() {
  return (
    <TabSet
      label="Workspace, with labels that are too long"
      views={[
        { id: 'projects', label: 'See all projects', panel: '8 active projects, 3 archived.' },
        { id: 'people', label: 'Manage people', panel: '27 people in 4 teams.' },
        { id: 'billing', label: 'Change billing', panel: 'Team plan, next invoice on January 1.' },
      ]}
    />
  );
}

/** Labels only: the default. */
export function TabsLabels() {
  return (
    <TabSet
      label="Team"
      views={[
        { id: 'roster', label: 'Roster', panel: '9 people in Design, 2 of them part-time.' },
        { id: 'roles', label: 'Roles', panel: '3 roles: admin, editor and viewer.' },
        { id: 'invites', label: 'Invites', panel: '2 invites are waiting for an answer.' },
      ]}
    />
  );
}

/** An icon on every tab, for tabs that are scanned often. */
export function TabsIcons() {
  return (
    <TabSet
      label="Project, with icons"
      defaultSelectedKey="activity"
      views={[
        { id: 'overview', label: 'Overview', icon: <LayoutGrid />, panel: '24 open tasks, 7 due this week.' },
        { id: 'activity', label: 'Activity', icon: <Activity />, panel: 'Anna Keller closed 3 tasks today.' },
        { id: 'members', label: 'Members', icon: <Users />, panel: '12 members, 2 pending invites.' },
        { id: 'settings', label: 'Settings', icon: <Settings />, panel: 'Name, members and access.' },
      ]}
    />
  );
}

/** Counts: what waits in a tab. The third tab has nothing waiting, so it shows no count. */
export function TabsCounts() {
  return (
    <TabSet
      label="Inbox"
      views={[
        { id: 'assigned', label: 'Assigned', count: 5, countLabel: '5 open', panel: '5 tasks are assigned to you.' },
        { id: 'mentions', label: 'Mentions', count: 2, countLabel: '2 new', panel: '2 new mentions in Website relaunch.' },
        { id: 'reviews', label: 'Reviews', count: 0, panel: 'No reviews are waiting for you.' },
      ]}
    />
  );
}

/** Full width: the tabs share the width of a narrow container, here the size of a card. */
export function TabsFullWidth() {
  return (
    <TabSet
      label="Report"
      fullWidth
      width="var(--medo-size-width-2xl)"
      views={[
        { id: 'summary', label: 'Summary', panel: '86% of the sprint is done.' },
        { id: 'tasks', label: 'Tasks', panel: '31 of 36 tasks closed.' },
        { id: 'time', label: 'Time', panel: '212 of 240 planned hours used.' },
      ]}
    />
  );
}

/** A disabled tab stays visible, but it cannot be selected and the arrow keys skip it. */
export function TabsDisabled() {
  return (
    <TabSet
      label="Release plan"
      disabledKeys={['budget']}
      views={[
        { id: 'milestones', label: 'Milestones', panel: '2 of 5 milestones reached.' },
        { id: 'risks', label: 'Risks', panel: '1 open risk: the copy for the pricing page is late.' },
        { id: 'budget', label: 'Budget', panel: 'Only admins see the budget.' },
      ]}
    />
  );
}

/** Six tabs in a container of 320 px: the track scrolls sideways and fades at the edge that still has tabs. */
export function TabsOverflow() {
  return (
    <TabSet
      label="Project, with six tabs"
      width="var(--medo-size-width-xl)"
      views={[
        { id: 'summary', label: 'Summary', panel: 'On track for the launch on March 3.' },
        { id: 'board', label: 'Board', panel: '9 tasks in progress, 4 in review.' },
        { id: 'timeline', label: 'Timeline', panel: '3 milestones until the launch.' },
        { id: 'documents', label: 'Documents', panel: '14 documents, 2 changed this week.' },
        { id: 'budget', label: 'Budget', panel: '62% of the budget is spent.' },
        { id: 'access', label: 'Access', panel: '12 members and 3 guests.' },
      ]}
    />
  );
}

/** Two tabs, for the states. */
export function TabsState({ isDisabled }: { isDisabled?: boolean }) {
  return (
    <TabSet
      label="State example"
      disabledKeys={isDisabled ? ['files'] : []}
      views={[
        { id: 'tasks', label: 'Tasks', panel: '' },
        { id: 'files', label: 'Files', panel: '' },
      ]}
    />
  );
}

/** Tabs at a fixed width, as a picture for the anatomy and the measures. */
export function TabsSpec() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-2xl)', display: 'flex' }}>
      <TabsAnatomy />
    </div>
  );
}
