/**
 * The Color Field on its docs page: the Playground stage. It brings the label, the helper text and a color to start
 * with, which are texts and stay in Storybook. The Playground passes the control values by name.
 */
'use client';

import { ColorField, type ColorFieldProps } from '@med-o/ui/color-field';

type Values = Pick<ColorFieldProps, 'size' | 'overlay' | 'allowsTransparency' | 'isDisabled' | 'isReadOnly' | 'isInvalid'>;

export function ColorFieldPlayground({ isInvalid, ...values }: Values) {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-md)', maxInlineSize: '100%' }}>
      <ColorField
        {...values}
        label="Brand color"
        description="Used for buttons and links."
        defaultValue="#7139BF"
        isInvalid={isInvalid}
        errorMessage={isInvalid ? 'Enter a color, such as #7139BF.' : undefined}
      />
    </div>
  );
}
