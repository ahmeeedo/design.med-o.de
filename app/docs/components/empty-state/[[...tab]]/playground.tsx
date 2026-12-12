/**
 * The Empty State on its docs page: the Playground stage. An empty state ships no text and takes its actions as
 * objects and its icon as an element, so the composition lives here on the client. The Playground passes the control
 * values by name (`type`, `size`, `icon`, `illustration`). Every type has its own text and its own actions, so the
 * type always matches what the empty state says.
 */
'use client';

import { Inbox } from 'lucide-react';
import { EmptyState, type EmptyStateSize, type EmptyStateType } from '@med-o/ui/empty-state';

const COPY: Record<EmptyStateType, { title: string; description: string; action?: string; link?: string }> = {
  'first-use': {
    title: 'No projects yet',
    description: 'Projects keep files, tasks and people together. Create your first one to get started.',
    action: 'Create project',
    link: 'Learn more',
  },
  'no-results': {
    title: 'No results for “invoice 2025”',
    description: 'Check the spelling or remove some filters.',
    action: 'Clear filters',
  },
  error: {
    title: 'Couldn’t load projects',
    description: 'Something went wrong on our side. Your data is safe – try again in a moment.',
    action: 'Try again',
  },
  'no-access': {
    title: 'You don’t have access',
    description: 'Ask a workspace admin to add you to this project.',
    action: 'Request access',
  },
  // “All done” needs no main action; a link is enough.
  'all-done': {
    title: 'You’re all caught up',
    description: 'New notifications will show up here.',
    link: 'View archive',
  },
};

/** Stands in for an illustration until the shared illustration style exists. Decorative. */
const PLACEHOLDER = (
  <svg viewBox="0 0 240 160" role="presentation">
    <rect width="240" height="160" fill="var(--medo-color-surface-subtle)" />
    <rect
      x="70"
      y="40"
      width="100"
      height="80"
      rx="8"
      fill="var(--medo-color-surface-default)"
      stroke="var(--medo-color-border-default)"
    />
    <rect x="86" y="60" width="68" height="8" rx="4" fill="var(--medo-color-border-default)" />
    <rect x="86" y="78" width="44" height="8" rx="4" fill="var(--medo-color-border-default)" />
  </svg>
);

/** One situation per type, with its default icon, another icon or an illustration in its place. */
export function EmptyStatePlayground({
  type = 'first-use',
  size = 'page',
  icon = 'default',
  illustration = 'none',
}: {
  type?: EmptyStateType;
  size?: EmptyStateSize;
  icon?: 'default' | 'inbox';
  illustration?: 'none' | 'placeholder';
}) {
  const copy = COPY[type];
  return (
    <EmptyState
      type={type}
      size={size}
      // The stage sits below the "Playground" heading of the page, an h2.
      headingLevel={3}
      title={copy.title}
      description={copy.description}
      action={copy.action ? { label: copy.action } : undefined}
      secondaryAction={copy.link ? { label: copy.link, href: '#' } : undefined}
      icon={icon === 'inbox' ? <Inbox /> : undefined}
      illustration={illustration === 'placeholder' ? PLACEHOLDER : undefined}
    />
  );
}
