/**
 * The settings of the Playground behind “More settings”: a Popover, on a phone a Bottom Sheet. In a file of its own,
 * loaded with the first press (components/playground.tsx), so a page does not load them before somebody opens them.
 */
'use client';

import { Button, Popover, Switch } from '@med-o/ui';
import { ChoiceField, type PlaygroundControl } from './playground';
import { ChoiceSelect } from './playground-select';
import styles from './playground.module.css';

export function PlaygroundSettings({
  controls,
  values,
  onChange,
  onReset,
  isPhone,
}: {
  /** The ones to show here, in order. */
  controls: PlaygroundControl[];
  values: Record<string, string | boolean>;
  onChange: (name: string, value: string | boolean) => void;
  /** Missing while every setting has its default. */
  onReset?: () => void;
  isPhone: boolean;
}) {
  return (
    <Popover title={isPhone ? 'Settings' : 'More settings'} size="lg" placement="bottom end">
      <div className={styles.panel}>
        {controls
          .filter((control) => control.kind === 'choice')
          .map((control) => (
            <ChoiceField key={control.name} control={control} value={String(values[control.name])} onChange={(value) => onChange(control.name, value)} as={isPhone ? 'select' : 'auto'} select={ChoiceSelect} />
          ))}
        {controls
          .filter((control) => control.kind === 'boolean')
          .map((control) => (
            <Switch key={control.name} size={isPhone ? 'lg' : 'md'} isSelected={values[control.name] === true} onChange={(on) => onChange(control.name, on)}>
              {control.label}
            </Switch>
          ))}
        <div className={styles.reset}>
          <Button variant="text" size="sm" isDisabled={!onReset} onPress={onReset}>
            Reset
          </Button>
        </div>
      </div>
    </Popover>
  );
}
