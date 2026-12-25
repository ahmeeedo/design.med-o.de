/**
 * The Avatar on its docs page: the Playground stage. An Avatar has no children – it needs a name, and the manifest's
 * `src` control names a picture (“photo”) instead of holding a URL, so the stage maps the name to a file from
 * public/examples/. The Playground passes the control values by name (`size`, `shape`, `status`, `src`).
 */
'use client';

import { Avatar, type AvatarProps, type AvatarStatus } from '@med-o/ui/avatar';

const PHOTO = '/example-pictures/portrait.svg';

/** One account: a person as a circle, an organization as a square. Without the photo the initials show. */
export function AvatarPlayground({
  size,
  shape = 'circle',
  status = 'none',
  src = 'photo',
}: {
  size?: AvatarProps['size'];
  shape?: AvatarProps['shape'];
  status?: AvatarStatus | 'none';
  src?: 'none' | 'photo';
}) {
  const account = shape === 'square' ? { name: 'Harbor Clinic', colorKey: 'org-203' } : { name: 'Lea Meyer', colorKey: 'u-1040' };
  return (
    <Avatar
      {...account}
      size={size}
      shape={shape}
      status={status === 'none' ? undefined : status}
      src={src === 'photo' ? PHOTO : undefined}
    />
  );
}
