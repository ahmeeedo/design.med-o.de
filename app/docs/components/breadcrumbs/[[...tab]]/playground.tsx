/**
 * Breadcrumbs on its docs page: the Playground stage and the examples of the MDX. Breadcrumbs need a path, and every
 * navigation region on a page needs its own name, so the paths and the compositions live here on the client. The
 * Playground passes the control values by name (`items`, `size`, `homeIcon`, `layout`); `items` arrives as the name
 * of a path.
 */
'use client';

import { Breadcrumbs, type BreadcrumbItem } from '@med-o/ui/breadcrumbs';

type Size = 'sm' | 'md';
type Layout = 'auto' | 'full' | 'back';

/** A review inside a project: four levels, shown in full. */
const four: BreadcrumbItem[] = [
  { label: 'Home', href: '#' },
  { label: 'Projects', href: '#' },
  { label: 'Website relaunch', href: '#' },
  { label: 'Design review' },
];

/** The same review reached through the client: six levels, so the middle collapses into “…”. */
const six: BreadcrumbItem[] = [
  { label: 'Home', href: '#' },
  { label: 'Clients', href: '#' },
  { label: 'Harbor Clinic', href: '#' },
  { label: 'Website relaunch', href: '#' },
  { label: 'Reviews', href: '#' },
  { label: 'Design review' },
];

/** A project name over 200 px: it ends with “…” and shows in full in a tooltip. */
const long: BreadcrumbItem[] = [
  { label: 'Home', href: '#' },
  { label: 'Projects', href: '#' },
  { label: 'Annual report 2026: marketing and communication', href: '#' },
  { label: 'Design review' },
];

/** A path that starts at a section instead of the start page. */
const section: BreadcrumbItem[] = [
  { label: 'Projects', href: '#' },
  { label: 'Website relaunch', href: '#' },
  { label: 'Design review' },
];

/** A project page, three levels: short enough for the narrow frames of the do and don't pair. */
const project: BreadcrumbItem[] = [
  { label: 'Home', href: '#' },
  { label: 'Projects', href: '#' },
  { label: 'Website relaunch' },
];

/** The wrong case: the pages someone visited, not the place of the page. */
const history: BreadcrumbItem[] = [
  { label: 'Home', href: '#' },
  { label: 'Search results', href: '#' },
  { label: 'Website relaunch' },
];

/** One level and the current page, for the states. */
const two: BreadcrumbItem[] = [{ label: 'Projects', href: '#' }, { label: 'Budget' }];

const PATHS = { two, four, six, long, section, project, history };

/** The manifest's options of the `items` control. */
const PLAYGROUND_PATHS: Record<string, BreadcrumbItem[]> = {
  '4 levels': four,
  '6 levels - collapsed': six,
  'long label': long,
};

interface Values {
  items?: string;
  size?: Size;
  homeIcon?: boolean;
  layout?: Layout;
}

/** The path to a design review. `auto` shows the full path from 640 px and the back link below. */
export function BreadcrumbsPlayground({ items = '4 levels', size = 'md', homeIcon = true, layout = 'full' }: Values) {
  return <Breadcrumbs items={PLAYGROUND_PATHS[items] ?? four} size={size} homeIcon={homeIcon} layout={layout} />;
}

interface ExampleProps {
  /** Which path to show. */
  path?: keyof typeof PATHS;
  /** The name of the navigation region. Every example on a page has its own. */
  label: string;
  size?: Size;
  homeIcon?: boolean;
  layout?: Layout;
}

/** One path for the MDX. The examples set `full` or `back`, so they look the same at every width. */
export function BreadcrumbsExample({ path = 'four', label, size, homeIcon, layout = 'full' }: ExampleProps) {
  return (
    <Breadcrumbs
      items={PATHS[path]}
      size={size}
      homeIcon={homeIcon}
      layout={layout}
      aria-label={label}
      moreLabel={(count) => `${label}: show ${count} more levels`}
    />
  );
}

/** Breadcrumbs in a page header: above the page title, one content gap apart, on the same left edge. */
export function BreadcrumbsHeader({ label }: { label: string }) {
  return (
    <div className="medo-stack medo-gap-content">
      <Breadcrumbs items={four} layout="full" aria-label={label} />
      {/* The page title is an h1 in a product. Here it is a paragraph, so the outline of the docs page stays intact. */}
      <p className="medo-text-heading-lg">Design review</p>
    </div>
  );
}
