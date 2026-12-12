/**
 * The Drawer on its docs page: the Playground stage. A drawer needs a trigger, a title and content, so the stage
 * renders a button that opens one. The Playground passes the control values by name (`side`, `size`, `footer`,
 * `isDirty`). Without a footer the drawer holds the account links; with “Reset and Apply” it holds the filters, as
 * in Storybook.
 */
'use client';

import { Button } from '@med-o/ui/button';
import { DialogTrigger } from '@med-o/ui/dialog';
import { AccountDrawer, FilterDrawer } from './examples';

interface Values {
  side?: 'right' | 'left';
  size?: 'sm' | 'md' | 'lg';
  footer?: 'none' | 'Reset and Apply';
  isDirty?: boolean;
}

/** The account of an invoicing app, or the filters of its invoice list when the footer is on. */
export function DrawerPlayground({ side = 'right', size = 'sm', footer = 'none', isDirty = false }: Values) {
  const filters = footer !== 'none';
  return (
    <DialogTrigger>
      <Button variant="secondary">{filters ? 'Open filter' : 'Open account'}</Button>
      {filters ? (
        <FilterDrawer side={side} size={size} isDirty={isDirty} />
      ) : (
        <AccountDrawer side={side} size={size} isDirty={isDirty} />
      )}
    </DialogTrigger>
  );
}
