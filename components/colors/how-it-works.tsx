/** “How it works” in the header of the color checker. Its window loads when someone wants it. */
'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { CircleHelp } from 'lucide-react';
import { Button } from '@med-o/ui';

const HowItWorksDialog = dynamic(() => import('./how-it-works-dialog').then((each) => each.HowItWorksDialog), { ssr: false });

export function HowItWorks({ checks }: { checks: number }) {
  // undefined until the first press: the window stays mounted after it, so it can close with its motion.
  const [isOpen, setOpen] = useState<boolean>();
  return (
    <>
      <Button variant="secondary" startIcon={<CircleHelp />} aria-haspopup="dialog" onPress={() => setOpen(true)}>
        How it works
      </Button>
      {isOpen !== undefined && <HowItWorksDialog checks={checks} isOpen={isOpen} onOpenChange={setOpen} />}
    </>
  );
}
