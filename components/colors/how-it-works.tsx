/** “How it works” in the header of the color checker. Its window loads when someone wants it. */
'use client';

import { useState } from 'react';
import { CircleHelp } from 'lucide-react';
import { Button } from '@med-o/ui';
import { useOnDemand } from '../on-demand';

const loadDialog = () => import('./how-it-works-dialog').then((each) => each.HowItWorksDialog);

export function HowItWorks({ checks }: { checks: number }) {
  const [isOpen, setOpen] = useState(false);
  const { part: HowItWorksDialog, prepare, load } = useOnDemand(loadDialog);
  return (
    <>
      <Button variant="secondary" startIcon={<CircleHelp />} aria-haspopup="dialog" onHoverStart={prepare} onFocus={prepare} onPress={() => {
          setOpen(true);
          void load();
        }}>
        How it works
      </Button>
      {/* Mounted from the first press on, so the window can close with its motion. */}
      {HowItWorksDialog && <HowItWorksDialog checks={checks} isOpen={isOpen} onOpenChange={setOpen} />}
    </>
  );
}
