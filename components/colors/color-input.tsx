/**
 * A field for a color on /colors, where two of them stand side by side: its button names the field as well, so a list
 * of the buttons does not read “Choose a color” twice. Only a whole color counts, not one that is half typed.
 */
'use client';

import { useMemo } from 'react';
import { ColorField, MessagesProvider, useMessages } from '@med-o/ui';
import { isHex } from './check';

export function ColorInput({ label, description, value, onChange }: { label: string; description?: string; value: string; onChange: (hex: string) => void }) {
  const messages = useMessages();
  const named = useMemo(() => ({ ...messages, colorField: { ...messages.colorField, open: `${label}: ${messages.colorField.open.toLowerCase()}` } }), [label, messages]);
  return (
    <MessagesProvider messages={named}>
      <ColorField label={label} description={description} value={value} onChange={(hex) => isHex(hex) && hex !== value && onChange(hex)} />
    </MessagesProvider>
  );
}
