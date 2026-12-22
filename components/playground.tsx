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
 *
 * A control that has no effect in the current state is not shown, as in Storybook (Badge: icon only while dot is off).
 * Its condition is the story's argTypes `if`, which the manifest does not carry, so the route names it
 * (`playground.when`, components/mdx/components.tsx). While a control is hidden its prop is not passed, so the
 * component or stage falls back to its own default; the value stays here and returns when the control shows again.
 * "none" counts as off for `truthy`, as its option stands for no value.
 *
 * A controlled state (`isSelected`, `isOpen`, `isExpanded`) stays live: the server adds the component's handler for
 * it (`onChange`, `onOpenChange`, `onExpandedChange`), the Playground passes the value and that handler, and the
 * control follows when you toggle the component itself. A stage receives both and forwards them. Without the
 * handler in the manifest's props the build fails, because the value alone would freeze the component.
 */
'use client';

import { useId, useState, type ComponentType, type ReactNode } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { FieldLabel, Option, Select, Switch, ToggleButton, ToggleButtonGroup } from '@med-o/ui';
import styles from './playground.module.css';

/**
 * When a control applies, in the form of Storybook's argTypes `if`, so a route copies it from the story: the value of
 * another control (`arg`) is truthy or not, equals a value or does not.
 */
export type PlaygroundCondition = { arg: string } & ({ truthy: boolean } | { eq: string | boolean } | { neq: string | boolean });

/** A control as the server prepares it from the manifest. */
export type PlaygroundControl = (
  | {
      name: string;
      kind: 'choice';
      options: string[];
      default: string;
      mapping?: Record<string, string>;
      /** Every option is a number (page size 10, 25, 50): the prop gets a number, not its text. */
      numeric?: true;
    }
  | {
      name: string;
      kind: 'boolean';
      default: boolean;
      /** A controlled state: the component's handler that reports a change (isSelected → onChange). */
      handler?: string;
    }
) & { when?: PlaygroundCondition };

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
 * numbers stay as they are in a Select too ("xl", "2xl", "12"): they are names, not words. Language names are written
 * in capitals ("tsx" → "TSX").
 */
const ACRONYMS = new Set(['css', 'html', 'json', 'jsx', 'ts', 'tsx', 'js']);

const optionLabel = (option: string) => {
  if (/^(\d+|\d?x?[sl]|\d?xl|sm|md|lg)$/.test(option)) return option;
  if (ACRONYMS.has(option)) return option.toUpperCase();
  return (option.charAt(0).toUpperCase() + option.slice(1)).replaceAll('-', ' ');
};

type Values = Record<string, string | boolean>;

/** Whether a control applies to the current values; see the header. */
function applies(control: PlaygroundControl, values: Values) {
  const condition = control.when;
  if (!condition) return true;
  const value = values[condition.arg];
  if ('truthy' in condition) return (value !== 'none' && Boolean(value)) === condition.truthy;
  if ('eq' in condition) return value === condition.eq;
  return value !== condition.neq;
}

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
  // A segmented group does not wrap or shrink. One that may be wider than a column of the control grid takes two:
  // per option about 8 px a letter and 24 px of padding, against the 200 px a column has at least.
  const wide = control.options.reduce((width, option) => width + option.length * 8 + 24, 0) > 190;
  return (
    <div className={`medo-stack medo-stack--align-start medo-gap-inline${wide ? ` ${styles.wide}` : ''}`}>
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

  const shown = controls.filter((control) => applies(control, values));
  const props: Record<string, unknown> = {};
  for (const control of shown) {
    const value = values[control.name];
    if (control.kind === 'boolean' && control.handler) {
      props[control.name] = value;
      props[control.handler] = (on: boolean) => set(control.name, on);
    } else if (control.kind === 'choice' && control.numeric) {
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

  const choices = shown.filter((control) => control.kind === 'choice');
  const switches = shown.filter((control) => control.kind === 'boolean');

  return (
    <div className={styles.playground}>
      <div className={styles.stage}>
        {Stage ? <Stage {...props} /> : Component ? <Component {...props}>{label}</Component> : null}
      </div>
      {shown.length > 0 && (
        <div className={styles.controls} data-block="playground-controls">
          {choices.length > 0 && (
            <div className={styles.fields}>
              {choices.map((control) => (
                <ChoiceField key={control.name} control={control} value={String(values[control.name])} onChange={(v) => set(control.name, v)} />
              ))}
            </div>
          )}
          {switches.length > 0 && (
            <div className={styles.switches}>
              {switches.map((control) => (
                <Switch key={control.name} isSelected={values[control.name] === true} onChange={(on) => set(control.name, on)}>
                  {labelOf(control.name)}
                </Switch>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
