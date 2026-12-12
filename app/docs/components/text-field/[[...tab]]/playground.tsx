/**
 * The Text Field on its docs page: the Playground stage. A field needs a label, a description and a message that fit
 * its kind, a width, and its icon and action as elements – so the stage picks them. The Playground passes the control
 * values by name (`size`, `leadingIcon`, `trailing`, `isRequired`, `isInvalid`, `isDisabled`). The field keeps its
 * own value: you type into it.
 */
'use client';

import { useState } from 'react';
import { Eye, EyeOff, Mail, Search } from 'lucide-react';
import { InputAction, TextField, type InputSize } from '@med-o/ui/text-field';

type LeadingIcon = 'none' | 'search' | 'mail';
type Trailing = 'none' | 'show password';

const ICONS = { none: undefined, search: <Search />, mail: <Mail /> } as const;

/**
 * What the field asks for. The action that shows the text belongs to a password, the magnifier to a field that looks
 * something up; everything else is the email field of a login.
 */
const CONTENT = {
  email: {
    label: 'Email',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'name@example.com',
    description: 'We only use it for the login.',
    error: 'Enter a valid email address.',
  },
  lookup: {
    label: 'Find a member',
    type: 'text',
    autoComplete: 'off',
    placeholder: 'Name or email',
    description: 'Type at least 2 characters.',
    error: 'Enter at least 2 characters.',
  },
  password: {
    label: 'Password',
    type: 'password',
    autoComplete: 'new-password',
    placeholder: undefined,
    description: 'At least 12 characters.',
    error: 'Enter at least 12 characters.',
  },
} as const;

/** One field in the chosen size and state, as wide as a form column. Its description gives way to the error message. */
export function TextFieldPlayground({
  size = 'md',
  leadingIcon = 'none',
  trailing = 'none',
  isRequired = false,
  isInvalid = false,
  isDisabled = false,
}: {
  size?: InputSize;
  leadingIcon?: LeadingIcon;
  trailing?: Trailing;
  isRequired?: boolean;
  isInvalid?: boolean;
  isDisabled?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const kind = trailing === 'show password' ? 'password' : leadingIcon === 'search' ? 'lookup' : 'email';
  const content = CONTENT[kind];
  return (
    <div style={{ flexBasis: 'var(--medo-size-width-xl)', minInlineSize: 'var(--medo-space-0)' }}>
      <TextField
        // A new kind of field starts empty: a typed email is no password.
        key={kind}
        size={size}
        label={content.label}
        type={kind === 'password' && visible ? 'text' : content.type}
        autoComplete={content.autoComplete}
        placeholder={content.placeholder}
        description={content.description}
        errorMessage={content.error}
        leadingIcon={ICONS[leadingIcon]}
        trailing={
          trailing === 'show password' ? (
            <InputAction
              aria-label={visible ? 'Hide password' : 'Show password'}
              icon={visible ? <EyeOff /> : <Eye />}
              isDisabled={isDisabled}
              onPress={() => setVisible((shown) => !shown)}
            />
          ) : undefined
        }
        isRequired={isRequired}
        // Only "on" is passed: without the prop the field validates itself, so a wrong email shows its error on blur.
        isInvalid={isInvalid || undefined}
        isDisabled={isDisabled}
      />
    </div>
  );
}
