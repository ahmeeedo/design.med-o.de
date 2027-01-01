/** The two tools of /colors as tabs: a theme from your own colors, and the contrast of two colors. */
'use client';

import dynamic from 'next/dynamic';
import { Tab, TabList, TabPanel, Tabs } from '@med-o/ui';
import type { Rules } from './check';
import { ThemeMaker } from './theme-maker';

/** The second tool loads when its tab opens. */
const ContrastChecker = dynamic(() => import('./contrast-checker').then((each) => each.ContrastChecker), { ssr: false });

export function Colors({ rules }: { rules: Rules }) {
  return (
    <Tabs defaultSelectedKey="theme" size="lg">
      <TabList aria-label="Tools">
        <Tab id="theme">Create a theme</Tab>
        <Tab id="contrast">Contrast checker</Tab>
      </TabList>
      <TabPanel id="theme">
        <ThemeMaker rules={rules} />
      </TabPanel>
      <TabPanel id="contrast">
        <ContrastChecker />
      </TabPanel>
    </Tabs>
  );
}
