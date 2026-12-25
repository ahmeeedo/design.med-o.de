/**
 * The examples of the Avatar page's MDX. The ring of a status dot and of a group has the color of the default
 * surface, which the example frame is, as a card or a list row in a product. The group clones its children, so it is
 * put together here on the client.
 */
'use client';

import type { ReactNode } from 'react';
import { Avatar, AvatarGroup, type AvatarProps, type AvatarSize } from '@med-o/ui/avatar';
import { Stack } from '@med-o/ui/layout';

const SIZES: AvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];

/** The team of the examples, with the user id that picks the color of the initials. The first one has a photo. */
const TEAM = [
  { name: 'Lea Meyer', colorKey: 'u-1040', src: '/example-pictures/portrait.svg' },
  { name: 'Anna Dietrich', colorKey: 'u-1044' },
  { name: 'Sven Becker', colorKey: 'u-1042' },
  { name: 'Jonas Bauer', colorKey: 'u-1045' },
  { name: 'Mia Schulz', colorKey: 'u-1043' },
  { name: 'Tom Wagner', colorKey: 'u-1041' },
];

/** Avatars side by side, 8 px apart, as the MDX passes them. */
export function AvatarRow({ children }: { children: ReactNode }) {
  return (
    <Stack direction="horizontal" align="center" wrap>
      {children}
    </Stack>
  );
}

/**
 * An account in a list: the Avatar, then the name and a second line. The name is visible, so the Avatar is
 * decorative. Without `name` the icon shows and `title` is the visible text.
 */
export function AvatarPerson({ title, detail, ...avatar }: { title?: string; detail: string } & AvatarProps) {
  return (
    <Stack direction="horizontal" align="center">
      <Avatar size="lg" decorative {...avatar} />
      <span style={{ display: 'grid' }}>
        <span className="medo-text-label-md medo-text-primary">{title ?? avatar.name}</span>
        <span className="medo-text-body-sm medo-text-secondary">{detail}</span>
      </span>
    </Stack>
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
    <AvatarGroup aria-label={label}>
      {TEAM.map((person) => (
        <Avatar key={person.colorKey} {...person} />
      ))}
    </AvatarGroup>
  );
}

/** A photo with a status, initials and an icon, as a picture for the anatomy. */
export function AvatarAnatomy() {
  return (
    <Stack direction="horizontal" gap="group">
      <Avatar {...TEAM[0]} status="online" size="xl" />
      <Avatar {...TEAM[1]} size="xl" />
      <Avatar unknownLabel="Guest" size="xl" />
    </Stack>
  );
}
