/**
 * The Playground of a component page (Figma Component · Guidelines 106:3998): the live component from @med-o/ui on a
 * stage, a bar with its settings below, and under the Playground the code for what the stage shows.
 *
 * The bar is compact. From 640 px it shows the main choice of the component (its `variant`, or else its first
 * choice) and a button "More settings" for the rest, which opens them in a Popover next to the stage, so every change
 * shows at once; the button counts the settings that differ from the default. The Popover opens below the bar, so
 * it never lies on the stage: when the window has no room below, the Playground first moves up to the top of the
 * window, and then the settings open; the sheet on a phone does the same, so the stage stands above it. Below 640 px
 * the bar is one button
 * "Settings", and the library's Popover opens as a Bottom Sheet with every setting: there a choice is a Select, as a
 * row of segments does not fit a phone, and an on/off value stays a Switch.
 * The control kind decides the field: a choice of five or more options (or one too wide for the Popover) is a Select,
 * a smaller choice a segmented Toggle button group, an on/off value a Switch. The server
 * (components/mdx/components.tsx) turns the manifest into these controls and shows the choices and switches; free
 * text, numbers and objects stay in Storybook.
 *
 * The code block is the library's CodeBlock with the JSX for the current values: the props that differ from the
 * default, in the order of the controls. It is written here, token by token, in the roles the library's highlighter
 * gives to JSX, so no highlighting code reaches the browser. A composition (a stage) shows the component with its
 * props and "…" for its content; the Code tab has the whole examples.
 *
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

import { useId, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { ArrowRight, Plus, SlidersHorizontal } from 'lucide-react';
import {
  Button,
  CodeBlock,
  FieldLabel,
  MOBILE_QUERY,
  Option,
  Popover,
  PopoverTrigger,
  Select,
  Switch,
  ToggleButton,
  ToggleButtonGroup,
  useMediaQuery,
  type CodeToken,
  type CodeTokens,
} from '@med-o/ui';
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

/** What a mapped option passes to the prop it maps to (icon: start → startIcon), and how the code names it. */
const MAPPED: Record<string, ReactNode> = {
  startIcon: <Plus />,
  endIcon: <ArrowRight />,
};
const MAPPED_NAME: Record<string, string> = { startIcon: 'Plus', endIcon: 'ArrowRight' };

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

/** About 8 px a letter and 24 px of padding per segment: how wide a segmented group gets. */
const segmentsWidth = (options: string[]) => options.reduce((width, option) => width + option.length * 8 + 24, 0);
/** What fits beside the label in the bar and inside the Popover (size lg, 400 wide, with its padding). */
const SEGMENTS_FIT = 340;

function ChoiceField({
  control,
  value,
  onChange,
  as,
  inline,
}: {
  control: Extract<PlaygroundControl, { kind: 'choice' }>;
  value: string;
  onChange: (value: string) => void;
  /** select: always a Select (the sheet on a phone). auto: by the number and width of the options. */
  as: 'auto' | 'select';
  /** In the bar: the label stands before the field, not above it. */
  inline?: boolean;
}) {
  const labelId = useId();
  if (as === 'select' || control.options.length >= 5 || segmentsWidth(control.options) > SEGMENTS_FIT) {
    return (
      <div className={inline ? styles.select : undefined}>
        <Select
          label={labelOf(control.name)}
          labelPosition={inline ? 'start' : 'top'}
          size={as === 'select' ? 'lg' : 'md'}
          selectedKey={value}
          onSelectionChange={(key) => key !== null && onChange(String(key))}
        >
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
    <div className={inline ? 'medo-stack medo-stack--horizontal medo-stack--align-center medo-gap-inline' : 'medo-stack medo-stack--align-start medo-gap-inline'}>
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

/** Room the Popover needs below the bar, in px: its title, a field per choice, a row per switch, Reset and its padding. */
const roomFor = (choices: number, switches: number) => 152 + choices * 76 + switches * 40;
/** The Playground counts as standing at the top of the window within this many px. */
const AT_TOP = 24;
/** Longer than the page takes to move the Playground to the top of the window. */
const SETTLED = 600;

/** One line up to this length; longer code puts each prop on its own line. */
const LINE = 72;

/**
 * The JSX for the current values, as text and as tokens in the roles the library's highlighter gives to JSX (tag
 * names constant, prop names function, "=" keyword, text values string, numbers and true/false constant).
 */
function codeFor(tag: string, content: string, controls: PlaygroundControl[], values: Values): { code: string; tokens: CodeTokens } {
  const props: CodeToken[][] = [];
  for (const control of controls) {
    const value = values[control.name];
    if (value === control.default) continue;
    const name = (prop: string): CodeToken => ({ content: prop, role: 'function' });
    const equals: CodeToken = { content: '=', role: 'keyword' };
    if (control.kind === 'boolean') {
      props.push(value ? [name(control.name)] : [name(control.name), equals, { content: '{' }, { content: 'false', role: 'constant' }, { content: '}' }]);
    } else if (control.mapping) {
      const prop = control.mapping[String(value)];
      if (prop) props.push([name(prop), equals, { content: '{<' }, { content: MAPPED_NAME[prop] ?? 'Icon', role: 'constant' }, { content: ' />}' }]);
    } else if (control.numeric) {
      props.push([name(control.name), equals, { content: '{' }, { content: String(value), role: 'constant' }, { content: '}' }]);
    } else {
      props.push([name(control.name), equals, { content: `"${value}"`, role: 'string' }]);
    }
  }
  const open: CodeToken[] = [{ content: '<' }, { content: tag, role: 'constant' }];
  const close: CodeToken[] = [{ content: '</' }, { content: tag, role: 'constant' }, { content: '>' }];
  const text = (line: CodeToken[]) => line.map((token) => token.content).join('');
  const oneLine = [...open, ...props.flatMap((prop) => [{ content: ' ' }, ...prop]), { content: '>' }, { content: content }, ...close];
  const tokens =
    text(oneLine).length <= LINE
      ? [oneLine]
      : [open, ...props.map((prop) => [{ content: '  ' }, ...prop]), [{ content: '>' }], [{ content: `  ${content}` }], close];
  return { code: tokens.map(text).join('\n'), tokens };
}

export function Playground({
  component: Component,
  stage: Stage,
  label,
  tag,
  controls,
}: {
  component?: ComponentType<Record<string, unknown>>;
  /** Renders the composition from the control values; see the header. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- each stage types the values it reads
  stage?: ComponentType<any>;
  label: string;
  /** The component as the code names it ("IconButton"). */
  tag: string;
  controls: PlaygroundControl[];
}) {
  const [values, setValues] = useState<Values>(() => Object.fromEntries(controls.map((c) => [c.name, c.default])));
  const set = (name: string, value: string | boolean) => setValues((current) => ({ ...current, [name]: value }));
  // The sheet on a phone holds every setting; false on the server and until hydration, when only the bar shows.
  const phone = useMediaQuery(MOBILE_QUERY);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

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

  // The main choice stands in the bar: the variant, or else the first choice. The rest opens from the button.
  const choices = shown.filter((control) => control.kind === 'choice');
  const main = choices.find((control) => control.name === 'variant') ?? choices[0];
  const more = shown.filter((control) => control !== main);
  const inSheet = phone ? shown : more;
  const changed = inSheet.filter((control) => values[control.name] !== control.default).length;
  const reset = () => setValues((current) => ({ ...current, ...Object.fromEntries(inSheet.map((c) => [c.name, c.default])) }));
  const { code, tokens } = codeFor(tag, Stage ? '…' : label, shown, values);

  /**
   * Opens the settings where the stage stays in view. From 640 px the Popover needs room below the bar; on a phone
   * the sheet covers the lower part of the window, so the stage has to stand at its top. Where it does not, the
   * Playground moves there first.
   */
  const openSettings = (next: boolean) => {
    const [box, bar] = [boxRef.current, barRef.current];
    if (!next || !box || !bar) return setOpen(next);
    const room = roomFor(more.filter((c) => c.kind === 'choice').length, more.filter((c) => c.kind === 'boolean').length);
    const top = box.getBoundingClientRect().top - parseFloat(getComputedStyle(box).scrollMarginTop);
    const inPlace = phone ? Math.abs(top) < AT_TOP : window.innerHeight - bar.getBoundingClientRect().bottom >= room;
    if (inPlace) return setOpen(true);
    boxRef.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    let opened = false;
    const settle = () => {
      if (opened) return;
      opened = true;
      window.removeEventListener('scrollend', settle);
      setOpen(true);
    };
    window.addEventListener('scrollend', settle);
    setTimeout(settle, SETTLED);
  };

  return (
    <div className="medo-stack medo-gap-content">
      <div ref={boxRef} className={styles.playground}>
        <div className={styles.stage}>{Stage ? <Stage {...props} /> : Component ? <Component {...props}>{label}</Component> : null}</div>
        {shown.length > 0 && (
          <div ref={barRef} className={styles.bar} data-block="playground-controls">
            {main && (
              <div className={styles.main}>
                <ChoiceField control={main} value={String(values[main.name])} onChange={(v) => set(main.name, v)} as="auto" inline />
              </div>
            )}
            {/* Below 640 px the main choice is in the sheet too, so the button is there even when it is the only setting. */}
            <div className={more.length > 0 ? styles.more : `${styles.more} ${styles.phoneOnly}`}>
              <PopoverTrigger isOpen={open} onOpenChange={openSettings}>
                <Button variant="secondary" size="sm" startIcon={<SlidersHorizontal />} className={styles.button}>
                  <span className={styles.wideLabel}>More settings</span>
                  <span className={styles.phoneLabel}>Settings</span>
                  {changed > 0 && ` (${changed})`}
                </Button>
                <Popover title={phone ? 'Settings' : 'More settings'} size="lg" placement="bottom end">
                  <div className={styles.panel}>
                    {inSheet
                      .filter((control) => control.kind === 'choice')
                      .map((control) => (
                        <ChoiceField key={control.name} control={control} value={String(values[control.name])} onChange={(v) => set(control.name, v)} as={phone ? 'select' : 'auto'} />
                      ))}
                    {inSheet
                      .filter((control) => control.kind === 'boolean')
                      .map((control) => (
                        <Switch key={control.name} size={phone ? 'lg' : 'md'} isSelected={values[control.name] === true} onChange={(on) => set(control.name, on)}>
                          {labelOf(control.name)}
                        </Switch>
                      ))}
                    <div className={styles.reset}>
                      <Button variant="text" size="sm" isDisabled={changed === 0} onPress={reset}>
                        Reset
                      </Button>
                    </div>
                  </div>
                </Popover>
              </PopoverTrigger>
            </div>
          </div>
        )}
      </div>
      <div translate="no">
        <CodeBlock code={code} tokens={tokens} language="tsx" copyable aria-label={`Code for this ${label}`} />
      </div>
    </div>
  );
}
