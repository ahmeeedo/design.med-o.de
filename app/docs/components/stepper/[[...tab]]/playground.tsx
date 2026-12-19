/**
 * The Stepper on its docs page: the Playground stage. A Stepper needs its steps and a current step, so the stage
 * writes a four-step task and keeps the current step itself: Next and Back move through it, a done step leads back.
 * The Playground passes the control values by name (`layout`, `descriptions` – the descriptions of the steps).
 */
'use client';

import { useState } from 'react';
import { Button, ButtonGroup } from '@med-o/ui/button';
import { Step, Stepper, type StepperProps } from '@med-o/ui/stepper';

const STEPS = [
  { label: 'Customer', description: 'Who pays' },
  { label: 'Items', description: 'What you bill' },
  { label: 'Payment', description: 'Due date and method' },
  { label: 'Check', description: 'Before you send' },
];

/** Creating an invoice in four steps, with Next and Back below the Stepper as in a product. */
export function StepperPlayground({ layout, descriptions }: { layout?: StepperProps['layout']; descriptions?: boolean }) {
  const [current, setCurrent] = useState(1);
  const last = STEPS.length - 1;
  return (
    <div
      className="medo-stack"
      style={{ flexBasis: 'var(--medo-size-width-5xl)', minInlineSize: 'var(--medo-space-0)', gap: 'var(--medo-layout-gap-content)' }}
    >
      <Stepper aria-label="New invoice" current={current} layout={layout}>
        {STEPS.map((step, i) => (
          <Step key={step.label} description={descriptions ? step.description : undefined} onPress={() => setCurrent(i)}>
            {step.label}
          </Step>
        ))}
      </Stepper>
      <ButtonGroup context="content">
        <Button size="sm" onPress={() => setCurrent((c) => Math.min(c + 1, last))} isDisabled={current === last}>
          Next
        </Button>
        <Button size="sm" variant="secondary" onPress={() => setCurrent((c) => Math.max(c - 1, 0))} isDisabled={current === 0}>
          Back
        </Button>
      </ButtonGroup>
    </div>
  );
}
