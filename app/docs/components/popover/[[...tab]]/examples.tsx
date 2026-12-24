/**
 * The examples of the Popover page's MDX. A popover opens from a trigger, so every example is a trigger with a
 * visible label that the reader presses: a filter, a form with a footer, details, a list of links and a Toggletip.
 * They hold state, a submit handler or icons, so they live here on the client. Every example takes its own labels,
 * because a name is unique on the page. Only the wording examples show a toggletip open, as a picture.
 */
'use client';

import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { Checkbox, CheckboxGroup } from '@med-o/ui/checkbox';
import { IconButton } from '@med-o/ui/icon-button';
import { Link } from '@med-o/ui/link';
import { Popover, PopoverTrigger, Toggletip, type PopoverProps, type ToggletipProps } from '@med-o/ui/popover';
import { TextField, type TextFieldProps } from '@med-o/ui/text-field';

/**
 * A filter that applies live: checkboxes without a footer. Without `title` the popover has no header and takes its
 * name from the trigger. The selection lives here, because the content of a popover is new on every opening.
 */
export function PopoverFilter({
  label,
  options,
  title,
  overlay,
}: {
  label: string;
  options: string[];
  title?: string;
  overlay?: PopoverProps['overlay'];
}) {
  const [selected, setSelected] = useState(options.slice(0, 1));
  return (
    <PopoverTrigger>
      <Button variant="secondary" endIcon={<ChevronDown />}>
        {label}
      </Button>
      <Popover title={title} aria-label={title ? undefined : `${label} filter`} overlay={overlay}>
        <CheckboxGroup aria-label={label} value={selected} onChange={setSelected}>
          {options.map((option) => (
            <Checkbox key={option} value={option}>
              {option}
            </Checkbox>
          ))}
        </CheckboxGroup>
      </Popover>
    </PopoverTrigger>
  );
}

/**
 * A form with one field that must be confirmed: header, body and footer. The main action submits the form by its id,
 * so Enter in the field and the button do the same. Nothing is sent here: submitting only closes the popover.
 */
export function PopoverForm({
  label,
  field,
  action,
  type,
  defaultValue,
}: {
  label: string;
  field: string;
  action: string;
  type?: TextFieldProps['type'];
  defaultValue?: string;
}) {
  const formId = useId();
  return (
    <PopoverTrigger>
      <Button variant="secondary">{label}</Button>
      <Popover title={label} primaryAction={{ label: action, form: formId }}>
        {(close) => (
          <form
            id={formId}
            onSubmit={(event) => {
              event.preventDefault();
              close();
            }}
          >
            <TextField label={field} type={type} defaultValue={defaultValue} isRequired />
          </form>
        )}
      </Popover>
    </PopoverTrigger>
  );
}

/** Details with a title: text only, in the given size. The close button in the header is the first stop of the focus. */
export function PopoverDetails({ label, size, children }: { label: string; size?: PopoverProps['size']; children: ReactNode }) {
  return (
    <PopoverTrigger>
      <Button variant="secondary">{label}</Button>
      <Popover title={label} size={size}>
        <p className="medo-text-secondary" style={{ margin: 0 }}>
          {children}
        </p>
      </Popover>
    </PopoverTrigger>
  );
}

/** Size fit: a short list of links. The popover is as wide as the longest link plus its padding. */
export function PopoverLinks({ label, links }: { label: string; links: string[] }) {
  return (
    <PopoverTrigger>
      <Button variant="secondary" endIcon={<ChevronDown />}>
        {label}
      </Button>
      <Popover title={label} size="fit">
        <div className="medo-stack medo-stack--align-start medo-gap-inline">
          {links.map((link) => (
            <Link key={link} variant="standalone" href="#">
              {link}
            </Link>
          ))}
        </div>
      </Popover>
    </PopoverTrigger>
  );
}

/** A Toggletip after the label it explains. The info button is named after the label: “About billing email”. */
export function PopoverToggletip({ field, link, children }: { field: string; link?: ToggletipProps['link']; children: ReactNode }) {
  return (
    <span className="medo-text-label-md" style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--medo-space-1)' }}>
      {field}
      <Toggletip aria-label={`About ${field.toLowerCase()}`} link={link}>
        {children}
      </Toggletip>
    </span>
  );
}

/**
 * A toggletip as it looks when it is open, without its info button: the HTML form of the component with the
 * library's classes. For the wording examples, where the text is the point. It is a picture of the text, so it has no
 * dialog role, and it keeps the popover layer inside its own stacking context.
 */
export function ToggletipSpecimen({ children }: { children: ReactNode }) {
  return (
    <div style={{ isolation: 'isolate', flex: '0 1 var(--medo-size-width-md)', minInlineSize: 0 }}>
      <div className="medo-popover medo-toggletip" style={{ inlineSize: '100%' }}>
        <div className="medo-popover__dialog medo-toggletip__dialog">
          <div className="medo-toggletip__text">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** A trigger and its open popover with every part, as a picture: the component's HTML with live controls. */
export function PopoverAnatomy() {
  return (
    <div className="medo-stack" style={{ gap: 'var(--medo-space-2)', justifyItems: 'start', alignItems: 'flex-start', isolation: 'isolate' }}>
      <Button variant="secondary">Share invoice</Button>
      <div className="medo-popover medo-popover--md">
        <div className="medo-popover__dialog">
          <div className="medo-popover__header">
            <p className="medo-popover__title">Share invoice</p>
            <IconButton variant="ghost" size="sm" icon={<X />} aria-label="Close" tooltip={false} />
          </div>
          <div className="medo-popover__body">
            <TextField label="Email" defaultValue="anna@example.com" />
          </div>
          <div className="medo-popover__footer">
            <ButtonGroup>
              <Button variant="secondary" size="sm">
                Cancel
              </Button>
              <Button size="sm">Send</Button>
            </ButtonGroup>
          </div>
        </div>
      </div>
    </div>
  );
}
