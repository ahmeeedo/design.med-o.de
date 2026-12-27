/**
 * The Number Field on its docs page: the Playground stage. A field fills its container, so the stage gives it the
 * width of a form column. The Playground passes the control values by name (`size`, `showButtons`, `isRequired`,
 * `isInvalid`, `isReadOnly`, `isDisabled`). The field keeps its own value: people type into it.
 */
'use client';

import { NumberField, type NumberFieldProps } from '@med-o/ui/number-field';

export function NumberFieldPlayground({
  size = 'md',
  showButtons = false,
  isRequired = false,
  isInvalid = false,
  isReadOnly = false,
  isDisabled = false,
}: Pick<NumberFieldProps, 'size' | 'showButtons' | 'isRequired' | 'isInvalid' | 'isReadOnly' | 'isDisabled'>) {
  return (
    <div style={{ flexBasis: 'var(--medo-size-width-xl)', minInlineSize: 'var(--medo-space-0)' }}>
      <NumberField
        size={size}
        showButtons={showButtons}
        label="Quantity"
        description="1 to 99"
        errorMessage="Order at most 99."
        defaultValue={2}
        minValue={1}
        maxValue={99}
        isRequired={isRequired}
        // Only "on" is passed: without the prop the field checks itself.
        isInvalid={isInvalid || undefined}
        isReadOnly={isReadOnly}
        isDisabled={isDisabled}
      />
    </div>
  );
}
