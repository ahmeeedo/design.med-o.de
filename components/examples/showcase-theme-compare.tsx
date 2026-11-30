/**
 * Light and Dark side by side (Figma 67:2257, mobile 79:2562): the same markup twice, once under data-theme="light"
 * and once under data-theme="dark"; the dark copy is cut at the split. The whole picture is the track of a React Aria
 * slider and the handle on the divider is its thumb: press anywhere on the picture and drag, or tap a spot; the handle
 * takes the keyboard focus and moves with the arrow keys (Shift for bigger steps), Home and End, and a screen reader
 * hears "Light on the left, 50 %". Both copies are a picture of the components, not a form: they are inert and hidden
 * from assistive technology. Below 640 px the scene is the Settings card, as in the mobile design.
 */
'use client';

import { useState } from 'react';
import { Slider, SliderThumb, SliderTrack } from 'react-aria-components';
import { Alert, Avatar, AvatarGroup, Badge, Button, Card, Checkbox, ProgressBar, Stack, Switch, TextField } from '@med-o/ui';
import { GripVertical } from 'lucide-react';
import { SettingsExample } from './home-app';
import examples from './examples.module.css';
import styles from './showcase-theme-compare.module.css';

/** The value is the share of the picture in Light, 0 to 100; read as "52 %". */
const PERCENT = { style: 'unit', unit: 'percent' } as const;

function Scene() {
  return (
    <>
      <div className={styles.scene}>
        <div className={styles.signUp}>
          <Card title="Create an account" variant="elevated">
            <Stack gap="content">
              <TextField label="Email" type="email" placeholder="name@example.com" />
              <Checkbox defaultSelected>Send me product updates</Checkbox>
              <Button className={examples.full}>Create account</Button>
            </Stack>
          </Card>
        </div>
        <Stack gap="items" className={styles.side}>
          <div className={styles.panel}>
            <Stack gap="content">
              <Switch labelPosition="start" defaultSelected>
                Dark mode
              </Switch>
              <Switch labelPosition="start">Notifications</Switch>
            </Stack>
          </div>
          <div className={styles.panel}>
            <Stack gap="content">
              <ProgressBar label="Uploading report" value={72} showValue size="sm" />
              <AvatarGroup size="sm" max={4} aria-label="Shared with">
                {['Ada Dorn', 'Lea Meyer', 'Sam Klein', 'Jonas Becker', 'Mia Wagner', 'Noah Schulz', 'Emma Fischer'].map((name) => (
                  <Avatar key={name} name={name} />
                ))}
              </AvatarGroup>
            </Stack>
          </div>
        </Stack>
        <div className={styles.alert}>
          <Alert tone="success" title="Changes saved" />
        </div>
      </div>
      <div className={styles.mobileScene}>
        <Card title="Settings" subtitle="Appearance and language." density="compact">
          <SettingsExample />
        </Card>
      </div>
    </>
  );
}

export function ShowcaseThemeCompare() {
  const [split, setSplit] = useState(50);

  return (
    <Slider aria-label="Light on the left" value={split} onChange={(value) => setSplit(value as number)} formatOptions={PERCENT} className={styles.compare}>
      <SliderTrack className={styles.track}>
        <div data-theme="light" className={styles.layer} inert aria-hidden="true">
          <Badge size="sm" className={styles.badge}>
            Light
          </Badge>
          <Scene />
        </div>
        <div data-theme="dark" className={`${styles.layer} ${styles.dark}`} style={{ clipPath: `inset(0 0 0 ${split}%)` }} inert aria-hidden="true">
          <Badge size="sm" className={`${styles.badge} ${styles.badgeEnd}`}>
            Dark
          </Badge>
          <Scene />
        </div>
        <SliderThumb className={styles.handle}>
          <GripVertical aria-hidden="true" />
        </SliderThumb>
      </SliderTrack>
    </Slider>
  );
}
