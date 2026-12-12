/**
 * The Switch on its docs page: the Playground stage. A switch needs a label that names a setting, and with the label
 * at the start it fills its container – so the stage gives it both, a realistic setting and a width. The Playground
 * passes the control values by name (`size`, `labelPosition`, `isDisabled`, `isLoading`). The switch keeps its own
 * state: you toggle it by pressing it.
 */
'use client';

import { Switch, type SwitchProps } from '@med-o/ui/switch';

/** One setting with its description, in a column as wide as a narrow settings panel. */
export function SwitchPlayground({
  size = 'md',
  labelPosition = 'end',
  isDisabled = false,
  isLoading = false,
}: Pick<SwitchProps, 'size' | 'labelPosition' | 'isDisabled' | 'isLoading'>) {
  return (
    <div style={{ flexBasis: 'var(--medo-size-width-xl)' }}>
      <Switch
        size={size}
        labelPosition={labelPosition}
        isDisabled={isDisabled}
        isLoading={isLoading}
        defaultSelected
        description="Get an email when someone comments on your files."
      >
        Email notifications
      </Switch>
    </div>
  );
}
