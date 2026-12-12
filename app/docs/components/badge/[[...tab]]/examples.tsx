/**
 * The examples of the Badge page's MDX. The example frame has the background of a neutral Badge, so the examples sit
 * on a default surface, next to the object they describe. A leading icon and the icon of an Icon Button are elements
 * passed as props, so these compositions live here on the client.
 */
'use client';

import type { ReactNode } from 'react';
import { Bell, Clock } from 'lucide-react';
import { Badge, BadgeCount, BadgeDot } from '@med-o/ui/badge';
import { IconButton } from '@med-o/ui/icon-button';
import { Stack } from '@med-o/ui/layout';

/** A default surface inside the example frame, as a card or a table row gives it in a product. */
function Surface({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        padding: 'var(--medo-space-3) var(--medo-space-4)',
        borderRadius: 'var(--medo-radius-md)',
        background: 'var(--medo-color-surface-default)',
      }}
    >
      {children}
    </div>
  );
}

/** An object and its status: the name, then the Badge the MDX passes. */
export function StatusRow({ name, children }: { name: string; children: ReactNode }) {
  return (
    <Surface>
      <Stack direction="horizontal" align="center">
        <span className="medo-text-body-sm medo-text-primary">{name}</span>
        {children}
      </Stack>
    </Surface>
  );
}

/** A leading icon instead of the dot. */
export function BadgeIconExample() {
  return (
    <StatusRow name="Invoice 2046">
      <Badge tone="warning" icon={<Clock />}>
        Due soon
      </Badge>
    </StatusRow>
  );
}

/**
 * Two counts: on the corner of an Icon Button, where the button's name says the number, and after a label, where
 * the count carries its own text for screen readers. 128 is above `max`, so it shows “99+”.
 */
export function BadgeCountExample() {
  return (
    <Surface>
      <Stack direction="horizontal" align="center" gap="content">
        <span style={{ position: 'relative', display: 'inline-flex' }}>
          <IconButton aria-label="Notifications, 3 unread" tooltip="Notifications" icon={<Bell />} />
          <BadgeCount count={3} size="sm" style={{ position: 'absolute', insetBlockStart: 'var(--medo-space-0-5)', insetInlineEnd: 'var(--medo-space-0-5)' }} />
        </span>
        <Stack direction="horizontal" align="center">
          <span className="medo-text-label-md medo-text-primary">Open invoices</span>
          <BadgeCount count={128} tone="neutral" label="128 open invoices" />
        </Stack>
      </Stack>
    </Surface>
  );
}

/** Two dots: unread with a label of its own, and presence, where the text next to it says what it means. */
export function BadgeDotExample() {
  return (
    <Surface>
      <Stack gap="inline">
        <Stack direction="horizontal" align="center">
          <BadgeDot tone="brand" label="Unread" />
          <span className="medo-text-body-sm medo-text-primary">Invoice 2047</span>
        </Stack>
        <Stack direction="horizontal" align="center">
          <BadgeDot tone="success" />
          <span className="medo-text-body-sm medo-text-primary">Anna Keller is online</span>
        </Stack>
      </Stack>
    </Surface>
  );
}
