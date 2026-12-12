/**
 * The Icon Button on its docs page: the Playground stage. An Icon Button takes its icon as an element and needs a
 * name, so the stage maps the `icon` control to a lucide icon and to the label that fits it. The Playground passes
 * the control values by name (`variant`, `size`, `icon`, `isDisabled`).
 */
'use client';

import type { ReactNode } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { IconButton, type IconButtonProps } from '@med-o/ui/icon-button';

type IconName = 'plus' | 'edit' | 'delete' | 'close';

/** The icon of each option and the name of its action. The name is also the tooltip. */
const ACTIONS: Record<IconName, { icon: ReactNode; label: string }> = {
  plus: { icon: <Plus />, label: 'Add file' },
  edit: { icon: <Pencil />, label: 'Rename file' },
  delete: { icon: <Trash2 />, label: 'Delete file' },
  close: { icon: <X />, label: 'Close preview' },
};

/** One action of a file view, in the chosen variant and size. */
export function IconButtonPlayground({
  variant,
  size,
  icon = 'plus',
  isDisabled,
}: {
  variant?: IconButtonProps['variant'];
  size?: IconButtonProps['size'];
  icon?: IconName;
  isDisabled?: boolean;
}) {
  const action = ACTIONS[icon];
  return <IconButton variant={variant} size={size} icon={action.icon} aria-label={action.label} isDisabled={isDisabled} />;
}
