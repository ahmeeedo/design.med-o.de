/**
 * The Grid on its docs page: the examples of the MDX. A Grid shows nothing without items, so every example fills it
 * with cards from one workspace – projects, key figures and the areas of a project page. The example frames center
 * their content; `flex: auto` lets a Grid take the full width of its frame, as it does in a page.
 */
'use client';

import type { CSSProperties } from 'react';
import { Card } from '@med-o/ui/card';
import { Grid, GridItem, Stack } from '@med-o/ui/layout';

const projects = [
  ['Roadmap 2027', 'Updated today'],
  ['Design review', 'Updated yesterday'],
  ['Q4 budget', 'Updated 3 days ago'],
  ['Website relaunch', 'Updated last week'],
  ['Hiring plan', 'Updated last week'],
  ['Customer survey', 'Updated last month'],
] as const;

const fill: CSSProperties = { flex: 'auto' };

/** A list without bullets, as wide as its frame. */
const list: CSSProperties = { ...fill, listStyle: 'none', padding: 'var(--medo-space-0)' };

/** An item that is a grid itself, so its card is as high as the row. */
const cell: CSSProperties = { display: 'grid' };

type Level = 3 | 4;

/** Project cards as a list, in as many columns as fit – the default. */
export function GridProjects({ count = 6, headingLevel = 4 }: { count?: number; headingLevel?: Level }) {
  return (
    <Grid as="ul" style={list}>
      {projects.slice(0, count).map(([title, updated]) => (
        <li key={title} style={cell}>
          <Card title={title} subtitle={updated} headingLevel={headingLevel} density="compact" />
        </li>
      ))}
    </Grid>
  );
}

/** Three key figures in three equal columns, at every width. */
export function GridFigures({ headingLevel = 4 }: { headingLevel?: Level }) {
  return (
    <Grid columns={3} style={fill}>
      <Card title="Open" headingLevel={headingLevel} density="compact">
        12 tasks
      </Card>
      <Card title="Due" headingLevel={headingLevel} density="compact">
        4 tasks
      </Card>
      <Card title="Done" headingLevel={headingLevel} density="compact">
        38 tasks
      </Card>
    </Grid>
  );
}

/** The areas of a project page on the layout grid: a header over the full row, content on 8 and a sidebar on 4 columns. */
export function GridPageAreas({ headingLevel = 4 }: { headingLevel?: Level }) {
  return (
    <Grid columns="layout" style={fill}>
      <GridItem span="full" style={cell}>
        <Card title="Website relaunch" subtitle="Header, full row" headingLevel={headingLevel} density="compact" />
      </GridItem>
      <GridItem span={8} style={cell}>
        <Card title="Tasks" subtitle="Content, span 8" headingLevel={headingLevel} density="compact">
          12 open, 4 due this week.
        </Card>
      </GridItem>
      <GridItem span={4} style={cell}>
        <Card title="Team" subtitle="Sidebar, span 4" headingLevel={headingLevel} density="compact">
          5 members.
        </Card>
      </GridItem>
    </Grid>
  );
}

const tiles = ['Roadmap', 'Budget', 'Hiring', 'Survey'];

/**
 * A section with a heading and four tiles. `headingInGrid` puts the heading into the Grid, where it takes a column
 * like a tile – the don't of the pair.
 */
export function GridSection({ headingInGrid = false }: { headingInGrid?: boolean }) {
  const heading = <h3 className="medo-text-heading-sm">Projects</h3>;
  const cards = tiles.map((title) => <Card key={title} title={title} headingLevel={4} density="compact" />);
  if (headingInGrid) {
    return (
      <Grid minItemSize="var(--medo-size-width-2xs)" style={fill}>
        {heading}
        {cards}
      </Grid>
    );
  }
  return (
    <Stack style={fill}>
      {heading}
      <Grid minItemSize="var(--medo-size-width-2xs)">{cards}</Grid>
    </Stack>
  );
}

/** Four tiles in two columns, with a fixed width, because the image is measured. */
export function GridSpec() {
  return (
    <Grid columns={2} style={{ inlineSize: 'var(--medo-size-width-2xl)' }}>
      {tiles.map((title) => (
        <Card key={title} title={title} headingLevel={4} density="compact" />
      ))}
    </Grid>
  );
}
