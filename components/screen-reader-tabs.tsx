/**
 * The three ways through the screen reader tutorial, one tab each. The page is built with NVDA; on an iPhone the tab
 * of VoiceOver opens and on Android the one of TalkBack, because whoever tests there reads the page on that device.
 */
'use client';

import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { Tab, TabList, TabPanel, Tabs } from '@med-o/ui';
import type { ScreenReader } from './screen-readers';

const never = () => () => {};
const ofThisDevice = (): ScreenReader['id'] =>
  /iPhone|iPad/.test(navigator.userAgent) ? 'voiceover' : /Android/.test(navigator.userAgent) ? 'talkback' : 'nvda';

export function ScreenReaderTabs({ items }: { items: { id: ScreenReader['id']; label: string; content: ReactNode }[] }) {
  const device = useSyncExternalStore(never, ofThisDevice, () => 'nvda' as const);
  const [chosen, setChosen] = useState<string>();
  return (
    <Tabs selectedKey={chosen ?? device} onSelectionChange={(key) => setChosen(String(key))}>
      <TabList aria-label="Screen reader">
        {items.map((item) => (
          <Tab key={item.id} id={item.id}>
            {item.label}
          </Tab>
        ))}
      </TabList>
      {items.map((item) => (
        <TabPanel key={item.id} id={item.id}>
          {item.content}
        </TabPanel>
      ))}
    </Tabs>
  );
}
