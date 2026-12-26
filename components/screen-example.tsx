/**
 * A whole screen on a pattern page: the running page in a frame, wide or as on a phone, with its code below. A frame,
 * because a screen has a width of its own: in it the library shows the layout for a phone or for a desktop, as it does
 * in a product. On a phone the frame is as wide as the page, so there is nothing to choose.
 *
 *   <ScreenExample name="orders" component="OrdersScreen" />
 *
 * `codeId` comes from the build, like the one of an example (example-frames.ts). The code is that of `component`.
 */
'use client';

import { useState } from 'react';
import { Link, Stack, ToggleButton, ToggleButtonGroup } from '@med-o/ui';
import styles from './screen-example.module.css';
import type { ScreenName } from './screens/names';
import { ShowCode } from './show-code';

export function ScreenExample({ name, codeId }: { name: ScreenName; component: string; codeId?: string }) {
  const [width, setWidth] = useState('desktop');
  const title = name.replace('-', ' ');
  return (
    <Stack gap="inline" data-pagefind-ignore="all">
      <Stack direction="horizontal" align="center" justify="between" wrap data-print="no">
        <ToggleButtonGroup
          aria-label="Width of the screen"
          disallowEmptySelection
          selectedKeys={[width]}
          onSelectionChange={(keys) => setWidth(String([...keys][0]))}
          className={styles.widths}
        >
          <ToggleButton id="desktop">Desktop</ToggleButton>
          <ToggleButton id="phone">Phone</ToggleButton>
        </ToggleButtonGroup>
        <Link href={`/screens/${name}`} variant="standalone" size="sm" external target="_blank">
          Open the screen
        </Link>
      </Stack>
      <div className={styles.stage} data-width={width}>
        <iframe key={name} title={`The screen ${title}`} src={`/screens/${name}`} loading="lazy" className={styles.frame} />
      </div>
      {codeId && <ShowCode codeId={codeId} name={`the screen ${title}`} />}
    </Stack>
  );
}
