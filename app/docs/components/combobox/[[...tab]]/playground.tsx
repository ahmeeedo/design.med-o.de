/**
 * The Combobox on its docs page: the Playground stage. A combobox needs its options, a value and a width, so the
 * stage renders the people field of the examples with them. The Playground passes the control values by name
 * (`size`, `selectionMode`, `leadingIcon`, `overlay`, `isInvalid`, `isDisabled`); the icon arrives as its name. The
 * field keeps its own value: you change it by typing and picking.
 */
'use client';

import { ComboboxPeople, type PeopleIcon } from './examples';

/**
 * One assignee, or several: label, value and error message follow the selection mode. The field starts with a value,
 * so the clear button and the tags are there from the start.
 */
export function ComboboxPlayground({
  size = 'md',
  selectionMode = 'single',
  leadingIcon = 'none',
  overlay = 'auto',
  isInvalid = false,
  isDisabled = false,
}: {
  size?: 'sm' | 'md' | 'lg';
  selectionMode?: 'single' | 'multiple';
  leadingIcon?: PeopleIcon;
  overlay?: 'auto' | 'popover' | 'sheet';
  isInvalid?: boolean;
  isDisabled?: boolean;
}) {
  const multiple = selectionMode === 'multiple';
  return (
    <ComboboxPeople
      label={multiple ? 'Assignees' : 'Assignee'}
      description="Type a name, for example “mul”."
      errorMessage={multiple ? 'Choose at least one person.' : 'Choose a person.'}
      selectionMode={selectionMode}
      defaultValue={multiple ? ['mueller', 'lorenz', 'cetin', 'mulder'] : 'mueller'}
      size={size}
      icon={leadingIcon}
      overlay={overlay}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
    />
  );
}
