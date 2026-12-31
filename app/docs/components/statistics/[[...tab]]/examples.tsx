/**
 * The examples of the Statistics page's MDX that need more than props: tiles in a Grid, a group, compact rows, an
 * icon (an element), the two Sparklines, a Tracker with thirty days and a Stat that failed to load.
 */
'use client';

import type { ReactNode } from 'react';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@med-o/ui/button';
import { Grid, Stack } from '@med-o/ui/layout';
import { Sparkline } from '@med-o/ui/sparkline';
import { Stat, StatGroup } from '@med-o/ui/stat';
import { Tracker, type TrackerItem } from '@med-o/ui/tracker';

const EURO = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const;

/** The width of a card column: a bar or a list alone would be as narrow as its content. */
export function StatWide({ children }: { children: ReactNode }) {
  return <div style={{ inlineSize: 'var(--medo-size-width-2xl)', maxInlineSize: '100%' }}>{children}</div>;
}

/** One outlined tile with every part, for the anatomy. */
export function StatTile() {
  return <Stat variant="outlined" icon={<ShoppingCart />} label="Revenue" value={12480} formatOptions={EURO} change="+8.2%" trend="up" comparison="from last week" />;
}

/** Three tiles in a Grid. */
export function StatTiles() {
  return (
    <div style={{ inlineSize: '100%' }}>
      <Grid minItemSize="var(--medo-size-width-md)">
        <Stat variant="outlined" label="Revenue" value={12480} formatOptions={EURO} change="+8.2%" trend="up" comparison="from last week" />
        <Stat variant="outlined" label="Open orders" value={312} change="+12" trend="up" comparison="from yesterday" />
        <Stat variant="filled" label="Returns" value={18} change="-4" trend="down" tone="positive" comparison="from last week" />
      </Grid>
    </div>
  );
}

/** Plain Stats in one row with lines between them. */
export function StatGroupExample() {
  return (
    <div style={{ inlineSize: '100%' }}>
      <StatGroup aria-label="This week">
        <Stat label="Revenue" value={12480} formatOptions={EURO} />
        <Stat label="Orders" value={312} />
        <Stat label="Average order" value={40} formatOptions={{ style: 'currency', currency: 'EUR' }} />
      </StatGroup>
    </div>
  );
}

/** Label and number on one line. */
export function StatRows() {
  return (
    <StatWide>
      <Stack gap="inline">
        <Stat layout="inline" label="Orders" value={312} />
        <Stat layout="inline" label="Returns" value={18} />
        <Stat layout="inline" label="Average order" value={40} formatOptions={{ style: 'currency', currency: 'EUR' }} />
      </Stack>
    </StatWide>
  );
}

/** A line and bars. */
export function StatSparklines() {
  return (
    <Stack direction="horizontal" gap="group" align="center">
      <Sparkline aria-label="Revenue of the last 7 days, rising" values={[1180, 1320, 1250, 1490, 1610, 1540, 1880]} />
      <Sparkline type="bars" aria-label="Orders per day this week, most of them today" values={[38, 42, 40, 47, 51, 44, 50]} />
    </Stack>
  );
}

/** Thirty days of a service: two with a problem, one without data. */
const DAYS: TrackerItem[] = Array.from({ length: 30 }, (_, i) => {
  const label = `Day ${i + 1}`;
  if (i === 8) return { label, status: 'Slow for 40 minutes', tone: 'warning' };
  if (i === 19) return { label, status: 'Down for 12 minutes', tone: 'danger' };
  if (i === 3) return { label, status: 'No data', tone: 'neutral' };
  return { label, status: 'Operational', tone: 'success' };
});

export function StatTracker() {
  return (
    <div style={{ inlineSize: '100%' }}>
      <Tracker aria-label="Uptime, last 30 days" items={DAYS} startLabel="30 days ago" endLabel="Today" />
    </div>
  );
}

/** A number that could not be loaded, with a way out. */
export function StatError() {
  return (
    <Stat
      label="Open orders"
      value={null}
      errorMessage="Could not load"
      errorAction={
        <Button variant="text" size="sm">
          Try again
        </Button>
      }
    />
  );
}
