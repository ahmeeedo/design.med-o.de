/**
 * The Checkbox on its docs page: the Playground stage. A checkbox needs a label that fits its state and, when it is
 * invalid, a message – so the stage picks both. The Playground passes the control values by name (`size`,
 * `isDisabled`, `isInvalid`, `isIndeterminate`). The checkbox keeps its own checked state: you toggle it by pressing it.
 */
'use client';

import { Checkbox, type ChoiceSize } from '@med-o/ui/checkbox';

/** A consent on its own, and the checkbox above a list of members – the only place for the indeterminate state. */
const CONTENT = {
  single: {
    label: 'I accept the terms of service',
    description: 'Required to create your workspace.',
    error: 'Accept the terms to continue.',
  },
  selectAll: {
    label: 'Select all members',
    description: '3 of 8 members are selected.',
    error: 'Select at least one member.',
  },
} as const;

/** One checkbox in the chosen size and state. Its description gives way to the error message when it is invalid. */
export function CheckboxPlayground({
  size = 'md',
  isDisabled = false,
  isInvalid = false,
  isIndeterminate = false,
}: {
  size?: ChoiceSize;
  isDisabled?: boolean;
  isInvalid?: boolean;
  isIndeterminate?: boolean;
}) {
  const content = isIndeterminate ? CONTENT.selectAll : CONTENT.single;
  return (
    <Checkbox
      size={size}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      isIndeterminate={isIndeterminate}
      description={content.description}
      errorMessage={content.error}
    >
      {content.label}
    </Checkbox>
  );
}
