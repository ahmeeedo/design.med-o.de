/**
 * The Code Field on its docs page: the Playground stage. It brings the label and the helper text, which are texts
 * and stay in Storybook, and starts the field anew when the number of places or the kind of characters changes. The
 * Playground passes the control values by name.
 */
'use client';

import { CodeField, type CodeFieldProps } from '@med-o/ui/code-field';

type Values = Pick<CodeFieldProps, 'variant' | 'size' | 'characters' | 'grouped' | 'isMasked' | 'isDisabled' | 'isInvalid'> & { length?: number | string };

export function CodeFieldPlayground({ length = 4, characters, isInvalid, ...values }: Values) {
  return (
    <CodeField
      key={`${length}${characters}`}
      {...values}
      label="Code"
      description="We sent it to anna@example.com."
      length={Number(length)}
      characters={characters}
      isInvalid={isInvalid}
      errorMessage={isInvalid ? 'This code is not right. Check it or get a new one.' : undefined}
      autoSubmit={false}
    />
  );
}
