/**
 * A choice of the Playground as a Select. In a file of its own, because the Select weighs 20 kB: only a page whose main
 * choice needs one has it from the start (`playground.select` of its route), every other page loads it with the
 * settings (components/playground-settings.tsx).
 */
'use client';

import { Option, Select } from '@med-o/ui';
import type { ChoiceControl } from './playground';

export interface ChoiceSelectProps {
  control: ChoiceControl;
  value: string;
  onChange: (value: string) => void;
  size: 'md' | 'lg';
  /** In the bar: the label stands before the field, not above it. */
  inline?: boolean;
}

export function ChoiceSelect({ control, value, onChange, size, inline }: ChoiceSelectProps) {
  return (
    <Select
      label={control.label}
      labelPosition={inline ? 'start' : 'top'}
      size={size}
      selectedKey={value}
      onSelectionChange={(key) => key !== null && onChange(String(key))}
    >
      {control.options.map((option, index) => (
        <Option key={option} id={option}>
          {control.optionLabels[index]}
        </Option>
      ))}
    </Select>
  );
}
