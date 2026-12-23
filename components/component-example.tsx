/**
 * Live examples on component pages (Figma Component · Guidelines 106:3625): the real component from @med-o/ui in a
 * frame, so the example follows Light, Dark and the brand like the product does. Example is the frame with “Show code”
 * below it (`codeId` comes from the build, example-frames.ts; `noCode` leaves it out), ExampleTile adds a label below
 * (the variants at a glance). Variants in detail, with a title and text: Variants
 * (variants.tsx). Server components; the example inside decides what reaches the browser.
 * The frame is the default surface with a border, as the Playground's stage: a component looks as in a product, a
 * disabled or subtle one stays visible. surface="subtle" is for what only shows on the subtle surface.
 */
import type { ReactNode } from 'react';
import { Stack } from '@med-o/ui';
import styles from './component-example.module.css';
import { ShowCode } from './show-code';

export type ExampleSurface = 'default' | 'subtle';

/** The frame around a live example. */
export function ExampleFrame({ surface = 'default', children }: { surface?: ExampleSurface; children: ReactNode }) {
  return <div className={surface === 'subtle' ? `${styles.frame} ${styles.subtle}` : styles.frame}>{children}</div>;
}

/** What every block with a live example takes for its code. */
export interface ExampleCodeProps {
  /** Set by the build: the page and the number of the example. */
  codeId?: string;
  /** For a drawing whose code helps nobody. */
  noCode?: boolean;
}

export function Example({ surface, codeId, children }: { surface?: ExampleSurface; children: ReactNode } & ExampleCodeProps) {
  const frame = <ExampleFrame surface={surface}>{children}</ExampleFrame>;
  if (!codeId) return frame;
  return (
    <Stack gap="inline">
      {frame}
      <ShowCode codeId={codeId} name="this example" />
    </Stack>
  );
}

export function ExampleTile({ label, surface, children }: { label: string; surface?: ExampleSurface; children: ReactNode }) {
  return (
    <Stack gap="inline">
      <ExampleFrame surface={surface}>{children}</ExampleFrame>
      <p className="medo-text-label-md-strong">{label}</p>
    </Stack>
  );
}
