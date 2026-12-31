/**
 * The Person on its docs page: the Playground stage. It brings the name and the second line, which are texts and
 * stay in Storybook. The Playground passes the control values by name (`size`, `shape`, `status`); “none” of the
 * status is no status.
 */
'use client';

import { Person, type PersonProps } from '@med-o/ui/person';

export function PersonPlayground({ size, shape, status }: Pick<PersonProps, 'size' | 'shape'> & { status?: PersonProps['status'] | 'none' }) {
  const isTeam = shape === 'square';
  return (
    <Person
      name={isTeam ? 'Harbor Logistics' : 'Lea Meyer'}
      description={isTeam ? '12 members' : 'Product designer'}
      size={size}
      shape={shape}
      status={status === 'none' ? undefined : status}
    />
  );
}
