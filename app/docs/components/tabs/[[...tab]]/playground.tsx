/**
 * The Tabs on their docs page: the Playground stage. Tabs need a tab list and one panel per tab, so the composition
 * lives here on the client. The Playground passes the control values by name (`size`, `fullWidth`, `isDisabled`);
 * the selection stays inside the component. The stage is the project page the screen reader steps lead through.
 */
'use client';

import { Tab, TabList, TabPanel, Tabs } from '@med-o/ui/tabs';
import { TextField } from '@med-o/ui/text-field';

/**
 * The views of one project. The block takes the width of the stage and stays at its top, so the track does not move
 * when a panel is taller. The Settings panel has a field: its input survives switching tabs.
 */
export function TabsPlayground({ size, fullWidth, isDisabled }: { size?: 'md' | 'lg'; fullWidth?: boolean; isDisabled?: boolean }) {
  return (
    <div style={{ flex: 'auto', alignSelf: 'flex-start', minInlineSize: 0, maxInlineSize: 'var(--medo-size-width-5xl)' }}>
      <Tabs size={size} fullWidth={fullWidth} isDisabled={isDisabled}>
        <TabList aria-label="Project">
          <Tab id="overview">Overview</Tab>
          <Tab id="activity" count={3} countLabel="3 new">
            Activity
          </Tab>
          <Tab id="members">Members</Tab>
          <Tab id="settings">Settings</Tab>
        </TabList>
        <TabPanel id="overview">
          <p className="medo-text-body-sm medo-text-secondary">24 open tasks · 7 due this week · 12 members.</p>
        </TabPanel>
        <TabPanel id="activity">
          <p className="medo-text-body-sm medo-text-secondary">3 new comments since your last visit.</p>
        </TabPanel>
        <TabPanel id="members">
          <p className="medo-text-body-sm medo-text-secondary">12 members, 2 pending invites.</p>
        </TabPanel>
        <TabPanel id="settings">
          <div style={{ maxInlineSize: 'var(--medo-size-width-xl)' }}>
            <TextField
              label="Project name"
              defaultValue="Website relaunch"
              description="Type something, switch tabs and come back – the input is kept."
            />
          </div>
        </TabPanel>
      </Tabs>
    </div>
  );
}
