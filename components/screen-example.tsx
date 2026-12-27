/**
 * A whole screen on a pattern page: the running page in the window of a browser or on a phone, with its code below. The
 * page stands in a frame, because a screen has a width of its own: in it the library shows the layout for a phone or
 * for a desktop, as it does in a product. On a phone it is always the phone, so there is nothing to choose.
 *
 *   <ScreenExample name="orders" component="OrdersScreen" />
 *
 * The bars of the browser and of the phone are drawings and hidden from screen readers. The address follows the page in
 * the frame (screens.tsx tells). `codeId` comes from the build, like the one of an example (example-frames.ts).
 */
'use client';

import { useEffect, useRef, useState } from 'react';
import { BatteryFull, Lock, SignalHigh, Wifi } from 'lucide-react';
import { Link, Stack, ToggleButton, ToggleButtonGroup } from '@med-o/ui';
import styles from './screen-example.module.css';
import type { ScreenName } from './screens/names';
import { ShowCode } from './show-code';

export function ScreenExample({ name, codeId }: { name: ScreenName; component: string; codeId?: string }) {
  const [width, setWidth] = useState('desktop');
  const [shown, setShown] = useState<string>(name);
  const frame = useRef<HTMLIFrameElement>(null);
  const title = name.replace('-', ' ');

  useEffect(() => {
    const element = frame.current;
    const follow = (event: Event) => setShown((event as CustomEvent<string>).detail);
    element?.addEventListener('screen', follow);
    return () => element?.removeEventListener('screen', follow);
  }, []);

  return (
    <Stack gap="content" data-pagefind-ignore="all">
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
        <div className={styles.device}>
          <div className={styles.browser} aria-hidden="true">
            <span className={styles.dots}>
              <i />
              <i />
              <i />
            </span>
            <span className={styles.address}>
              <Lock />
              {`harbor.example/${shown}`}
            </span>
          </div>
          <div className={styles.status} aria-hidden="true">
            <span>9:41</span>
            <span className={styles.signs}>
              <SignalHigh />
              <Wifi />
              <BatteryFull />
            </span>
          </div>
          <iframe ref={frame} title={`The screen ${title}`} src={`/screens/${name}`} loading="lazy" className={styles.frame} />
          <div className={styles.home} aria-hidden="true" />
        </div>
      </div>
      {codeId && <ShowCode codeId={codeId} name={`the screen ${title}`} />}
    </Stack>
  );
}
