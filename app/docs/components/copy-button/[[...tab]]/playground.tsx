/**
 * The Copy Button on its docs page: the Playground stage. It shows both forms side by side, the icon button and the
 * one with a label, because the look and the size apply to both. The Playground passes the control values by name
 * (`variant`, `size`, `isDisabled`).
 */
'use client';

import { CopyButton, type CopyButtonProps } from '@med-o/ui/copy-button';
import { Stack } from '@med-o/ui/layout';

const LINK = 'https://example.com/invite/7f3k';

export function CopyButtonPlayground({ variant, size, isDisabled }: Pick<CopyButtonProps, 'variant' | 'size' | 'isDisabled'>) {
  return (
    <Stack direction="horizontal" gap="content" align="center">
      <CopyButton value={LINK} variant={variant} size={size} isDisabled={isDisabled} aria-label="Copy link" />
      <CopyButton value={LINK} variant={variant} size={size} isDisabled={isDisabled}>
        Copy link
      </CopyButton>
    </Stack>
  );
}
