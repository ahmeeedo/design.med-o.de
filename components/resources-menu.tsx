/** The 9-dot button of the header. Its popover with the resources (components/resources.tsx) loads with the first press. */
'use client';

import { useState } from 'react';
import { DialogTrigger } from 'react-aria-components';
import { IconButton } from '@med-o/ui';
import { Grip } from 'lucide-react';
import { useOnDemand } from './on-demand';

const loadPopover = () => import('./resources').then((module) => module.ResourcesPopover);

export function ResourcesMenu({ className }: { className?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const { part: Popover, prepare, load } = useOnDemand(loadPopover);
  return (
    <DialogTrigger
      isOpen={isOpen && Popover !== null}
      onOpenChange={(open) => {
        setIsOpen(open);
        void load();
      }}
    >
      <IconButton
        variant="ghost"
        size="md"
        icon={<Grip />}
        aria-label="Resources"
        className={className}
        onHoverStart={prepare}
        onFocus={prepare}
      />
      {Popover && <Popover />}
    </DialogTrigger>
  );
}
