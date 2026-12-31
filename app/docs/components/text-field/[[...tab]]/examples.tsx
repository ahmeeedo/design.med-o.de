/**
 * The examples of the Text Field page that need more than MDX can write: a field takes its icon as an element, the
 * field with an action holds its text, and every field needs a width, because it fills its container
 * and an example frame has none to give. Every field has its own label, because all of them are on one page.
 */
'use client';

import { useState, type ReactNode } from 'react';
import { Copy, Link2, Mail, X } from 'lucide-react';
import { InputAction, TextField, type InputSize } from '@med-o/ui/text-field';

/** The width of a form column for one field: 320 px (size-width-xl), less in a narrow frame. */
export function FieldWidth({ children }: { children: ReactNode }) {
  return <div style={{ flexBasis: 'var(--medo-size-width-xl)', minInlineSize: 'var(--medo-space-0)' }}>{children}</div>;
}

const ICONS = { mail: <Mail />, link: <Link2 /> } as const;

/** A single-line field with a leading icon, named by what it stands for. */
export function IconTextField({
  icon,
  label,
  type,
  size,
  placeholder,
  description,
  isRequired,
}: {
  icon: keyof typeof ICONS;
  label: string;
  type?: string;
  size?: InputSize;
  placeholder?: string;
  description?: string;
  isRequired?: boolean;
}) {
  return (
    <TextField
      leadingIcon={ICONS[icon]}
      label={label}
      type={type}
      size={size}
      placeholder={placeholder}
      description={description}
      isRequired={isRequired}
    />
  );
}

/** A field with an action at its end: a button that empties it. */
export function ClearableField({ label }: { label: string }) {
  const [text, setText] = useState('Invoice 2041');
  return <TextField label={label} value={text} onChange={setText} trailing={text ? <InputAction aria-label="Clear" icon={<X />} onPress={() => setText('')} /> : undefined} />;
}

/** Every part at once: a link that can be copied, with its length below. */
export function TextFieldAnatomy() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-xl)' }}>
      <TextField
        label="Website"
        isRequired
        leadingIcon={<Link2 />}
        defaultValue="https://example.com"
        trailing={<InputAction aria-label="Copy the address" icon={<Copy />} onPress={() => {}} />}
        description="Shows on your invoices."
        characterLimit={60}
      />
    </div>
  );
}
