/**
 * The Grid on its docs page: the Playground stage. A Grid shows nothing without items, so the stage fills it with
 * the project cards of a workspace, as a list. The Playground passes the control values by name (`columns`, `gap`);
 * every option arrives as its text and an unset one as `'none'`.
 */
'use client';

import type { CSSProperties } from 'react';
import { Card } from '@med-o/ui/card';
import { Grid, GridItem, type SpacingRule } from '@med-o/ui/layout';

const projects = [
  ['Roadmap 2027', 'Updated today'],
  ['Design review', 'Updated yesterday'],
  ['Q4 budget', 'Updated 3 days ago'],
  ['Website relaunch', 'Updated last week'],
  ['Hiring plan', 'Updated last week'],
  ['Customer survey', 'Updated last month'],
] as const;

/** A list without bullets that fills the stage: the stage centers its content, `flex: auto` lets the Grid grow. */
const list: CSSProperties = { flex: 'auto', listStyle: 'none', padding: 'var(--medo-space-0)' };

/** The list item is a grid itself, so every card is as high as its row. */
const cell: CSSProperties = { display: 'grid' };

export function GridPlayground({ columns = 'none', gap = 'none' }: { columns?: 'none' | '2' | '3' | '4' | 'layout'; gap?: SpacingRule | 'none' }) {
  const layout = columns === 'layout';
  return (
    <Grid as="ul" columns={layout ? 'layout' : columns === 'none' ? undefined : Number(columns)} gap={gap === 'none' ? undefined : gap} style={list}>
      {projects.map(([title, updated]) =>
        // On the layout grid an item says how many of the 4 · 8 · 12 columns it takes: 4 is a third, a half, the full row.
        layout ? (
          <GridItem key={title} as="li" span={4} style={cell}>
            <Card title={title} subtitle={updated} />
          </GridItem>
        ) : (
          <li key={title} style={cell}>
            <Card title={title} subtitle={updated} />
          </li>
        ),
      )}
    </Grid>
  );
}
