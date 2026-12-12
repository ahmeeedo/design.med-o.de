/**
 * The Tooltip on its docs page: the Playground stage. A Tooltip needs a trigger that takes focus, so the stage wraps
 * an Icon Button and the Tooltip in a TooltipTrigger. The button's own tooltip is off, because the Tooltip here takes
 * the side from the control. The Playground passes the control values by name (`placement`).
 */
'use client';

import { Link2 } from 'lucide-react';
import { IconButton } from '@med-o/ui/icon-button';
import { Tooltip, TooltipTrigger, type TooltipProps } from '@med-o/ui/tooltip';

/** The Copy link action of a file. The tooltip opens on hover and on keyboard focus, on the chosen side. */
export function TooltipPlayground({ placement }: { placement?: TooltipProps['placement'] }) {
  return (
    <div className="medo-stack medo-stack--align-center" style={{ gap: 'var(--medo-space-10)' }}>
      <TooltipTrigger>
        <IconButton aria-label="Copy link" tooltip={false} icon={<Link2 />} variant="secondary" />
        <Tooltip placement={placement}>Copy link</Tooltip>
      </TooltipTrigger>
      <p className="medo-text-body-sm medo-text-secondary">Hover the button or focus it with Tab.</p>
    </div>
  );
}
