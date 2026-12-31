/**
 * The Choice Card on its docs page: the Playground stage. A card needs its group, so the stage shows three cards in
 * a Radio Group, one of them chosen. The Playground passes the control values by name (`showControl`, `isDisabled`);
 * disabled is the state of the group here.
 */
'use client';

import { ChoiceCard } from '@med-o/ui/choice-card';
import { RadioGroup } from '@med-o/ui/radio';

export function ChoiceCardPlayground({ showControl, isDisabled }: { showControl?: boolean; isDisabled?: boolean }) {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-2xl)', maxInlineSize: '100%' }}>
      <RadioGroup label={showControl === false ? 'Choose one delivery' : 'Delivery'} defaultValue="standard" isDisabled={isDisabled}>
        <ChoiceCard value="standard" description="Arrives in 3 to 5 working days." trailing="Free" showControl={showControl}>
          Standard
        </ChoiceCard>
        <ChoiceCard value="express" description="Arrives tomorrow before noon." trailing="€4.90" showControl={showControl}>
          Express
        </ChoiceCard>
        <ChoiceCard value="pickup" description="Ready in two hours at the store." trailing="Free" showControl={showControl}>
          Pick up
        </ChoiceCard>
      </RadioGroup>
    </div>
  );
}
