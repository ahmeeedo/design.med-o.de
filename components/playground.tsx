/**
 * The Playground of a component page (Figma Component · Guidelines 106:3998): the live component from @med-o/ui on a
 * stage, and below it the controls the package manifest lists for it, each with a visible label. The control kind
 * decides the field: a choice of five or more options is a Select, a smaller choice a segmented Toggle button group,
 * an on/off value a Switch. The server (components/mdx/components.tsx) turns the manifest into these controls and
 * shows the choices and switches; free text, numbers and objects stay in Storybook.
 * The component comes from the page's route (components/component-route.tsx) as a client reference, so this file
 * imports none and a page ships only its own component. The state lives here only; nothing goes to the URL.
 *
 * Two ways to fill the stage:
 *   - Without a stage component, the Playground renders the manifest's export with the control values as props and
 *     the component's name as its children. Right for a component that is complete with a label, such as Button.
 *   - With `stage` (the route's `playground.stage`, a client component next to the route), the Playground hands it
 *     the control values as props, by control name, and it renders the composition: a Menu with its trigger and
 *     items, a Table with rows. An option of a mapped or element control arrives as its name ("start", "none").
 */
'use client';

import { useId, useState, type ComponentType, type ReactNode } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { FieldLabel, Option, Select, Switch, ToggleButton, ToggleButtonGroup } from '@med-o/ui';
import styles from './playground.module.css';

/** A control as the server prepares it from the manifest. */
export type PlaygroundControl =
  | {
      name: string;
      kind: 'choice';
      options: string[];
      default: string;
      mapping?: Record<string, string>;
      /** Every option is a number (page size 10, 25, 50): the prop gets a number, not its text. */
      numeric?: true;
    }
  | { name: string; kind: 'boolean'; default: boolean };

/** What a mapped option passes to the prop it maps to (icon: start → startIcon). */
const MAPPED: Record<string, ReactNode> = {
  startIcon: <Plus />,
  endIcon: <ArrowRight />,
};

/** "isPending" → "Pending", "variant" → "Variant". */
const labelOf = (name: string) => {
  const words = name.replace(/^is(?=[A-Z])/, '').replace(/([A-Z])/g, ' $1').trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

/**
 * "ghost-danger" → "Ghost danger" in a Select; segmented options keep the prop value ("sm", "md"). Size codes and
 * numbers stay as they are in a Select too ("xl", "2xl", "12"): they are names, not words.
 */
const optionLabel = (option: string) =>
  /^(\d+|\d?x?[sl]|\d?xl|sm|md|lg)$/.test(option) ? option : (option.charAt(0).toUpperCase() + option.slice(1)).replaceAll('-', ' ');

type Values = Record<string, string | boolean>;

function ChoiceField({ control, value, onChange }: { control: Extract<PlaygroundControl, { kind: 'choice' }>; value: string; onChange: (value: string) => void }) {
  const labelId = useId();
  if (control.options.length >= 5) {
    return (
      <div className={styles.select}>
        <Select label={labelOf(control.name)} selectedKey={value} onSelectionChange={(key) => key !== null && onChange(String(key))}>
          {control.options.map((option) => (
            <Option key={option} id={option}>
              {optionLabel(option)}
            </Option>
          ))}
        </Select>
      </div>
    );
  }
  return (
    <div className="medo-stack medo-gap-inline">
      {/* The library field label, so a segmented group is labeled like the Select next to it. */}
      <span id={labelId}>
        <FieldLabel>{labelOf(control.name)}</FieldLabel>
      </span>
      <ToggleButtonGroup
        aria-labelledby={labelId}
        variant="segmented"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={new Set([value])}
        onSelectionChange={(keys) => {
          const [key] = [...keys];
          if (key !== undefined) onChange(String(key));
        }}
      >
        {control.options.map((option) => (
          <ToggleButton key={option} id={option}>
            {option}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </div>
  );
}

export function Playground({
  component: Component,
  stage: Stage,
  label,
  controls,
}: {
  component?: ComponentType<Record<string, unknown>>;
  /** Renders the composition from the control values; see the header. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- each stage types the values it reads
  stage?: ComponentType<any>;
  label: string;
  controls: PlaygroundControl[];
}) {
  const [values, setValues] = useState<Values>(() => Object.fromEntries(controls.map((c) => [c.name, c.default])));
  const set = (name: string, value: string | boolean) => setValues((current) => ({ ...current, [name]: value }));

  const props: Record<string, unknown> = {};
  for (const control of controls) {
    const value = values[control.name];
    if (control.kind === 'choice' && control.numeric) {
      props[control.name] = Number(value);
    } else if (Stage) {
      props[control.name] = value;
    } else if (control.kind === 'choice' && control.mapping) {
      const prop = typeof value === 'string' ? control.mapping[value] : undefined;
      if (prop) props[prop] = MAPPED[prop] ?? value;
    } else {
      props[control.name] = value;
    }
  }

  return (
    <div className={styles.playground}>
      <div className={styles.stage}>
        {Stage ? <Stage {...props} /> : Component ? <Component {...props}>{label}</Component> : null}
      </div>
      <div className={styles.controls}>
        {controls.map((control) =>
          control.kind === 'boolean' ? (
            <Switch key={control.name} isSelected={values[control.name] === true} onChange={(on) => set(control.name, on)}>
              {labelOf(control.name)}
            </Switch>
          ) : (
            <ChoiceField key={control.name} control={control} value={String(values[control.name])} onChange={(v) => set(control.name, v)} />
          ),
        )}
      </div>
    </div>
  );
}
