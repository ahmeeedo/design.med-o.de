/**
 * The Toggle Button on its docs page: the Playground stage. The icon control names an element (`heart`, `bold`), so
 * the stage maps the name to the icon and gives the button the label that fits it. The Playground passes the control
 * values by name (`icon`, `size`, `isDisabled`). The button keeps its own on/off state: you toggle it by pressing it.
 */
'use client';

import { Bold, Heart } from 'lucide-react';
import { ToggleButton } from '@med-o/ui/toggle-button';

type Icon = 'none' | 'heart' | 'bold';
type Size = 'sm' | 'md' | 'lg';

/** One toggle button for a file: mark it as a favorite, or – with the bold icon – a formatting toggle. */
export function ToggleButtonPlayground({ icon = 'heart', size = 'md', isDisabled = false }: { icon?: Icon; size?: Size; isDisabled?: boolean }) {
  const bold = icon === 'bold';
  return (
    <ToggleButton icon={icon === 'none' ? undefined : bold ? <Bold /> : <Heart />} size={size} isDisabled={isDisabled}>
      {bold ? 'Bold' : 'Favorite'}
    </ToggleButton>
  );
}
