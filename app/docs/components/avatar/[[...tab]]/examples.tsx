/**
 * The examples of the Avatar page's MDX. The example frame has the background of the icon fallback and of “+N”, and
 * the ring of a status dot and of a group has the color of the default surface, so every example sits on a default
 * surface, as a card or a list row gives it in a product. The group clones its children, so it is put together here
 * on the client.
 */
'use client';

import type { ReactNode } from 'react';
import { Avatar, AvatarGroup, type AvatarProps, type AvatarSize } from '@med-o/ui/avatar';
import { Stack } from '@med-o/ui/layout';

const SIZES: AvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];

/** The team of the examples, with the user id that picks the color of the initials. The first one has a photo. */
const TEAM = [
  { name: 'Lea Meyer', colorKey: 'u-1040', src: '/examples/landscape-day.jpg' },
  { name: 'Anna Dietrich', colorKey: 'u-1044' },
  { name: 'Sven Becker', colorKey: 'u-1042' },
  { name: 'Jonas Bauer', colorKey: 'u-1045' },
  { name: 'Mia Schulz', colorKey: 'u-1043' },
  { name: 'Tom Wagner', colorKey: 'u-1041' },
];

/** A default surface inside the example frame. 12 px of padding, so the six sizes fit on one line at 390 px. */
function Surface({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        padding: 'var(--medo-space-3)',
        borderRadius: 'var(--medo-radius-md)',
        background: 'var(--medo-color-surface-default)',
      }}
    >
      {children}
    </div>
  );
}

/** Avatars side by side, 8 px apart, as the MDX passes them. */
export function AvatarRow({ children }: { children: ReactNode }) {
  return (
    <Surface>
      <Stack direction="horizontal" align="center" wrap>
        {children}
      </Stack>
    </Surface>
  );
}

/**
 * An account in a list: the Avatar, then the name and a second line. The name is visible, so the Avatar is
 * decorative. Without `name` the icon shows and `title` is the visible text.
 */
export function AvatarPerson({ title, detail, ...avatar }: { title?: string; detail: string } & AvatarProps) {
  return (
    <Surface>
      <Stack direction="horizontal" align="center">
        <Avatar size="lg" decorative {...avatar} />
        <span style={{ display: 'grid' }}>
          <span className="medo-text-label-md medo-text-primary">{title ?? avatar.name}</span>
          <span className="medo-text-body-sm medo-text-secondary">{detail}</span>
        </span>
      </Stack>
    </Surface>
  );
}

/** One person in the six sizes, from xs to 2xl. */
export function AvatarSizes() {
  return (
    <AvatarRow>
      {SIZES.map((size) => (
        <Avatar key={size} name="Anna Dietrich" colorKey="u-1044" size={size} />
      ))}
    </AvatarRow>
  );
}

/** Six people on one invoice: the group shows the first four and counts the other two. `label` names the group. */
export function AvatarAssignees({ label }: { label: string }) {
  return (
    <Surface>
      <AvatarGroup aria-label={label}>
        {TEAM.map((person) => (
          <Avatar key={person.colorKey} {...person} />
        ))}
      </AvatarGroup>
    </Surface>
  );
}
