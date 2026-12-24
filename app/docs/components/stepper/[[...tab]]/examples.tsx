/**
 * The examples of the Stepper page. A Stepper reads its steps from Step children and done steps take a handler, so
 * the compositions live here on the client. Each example keeps its own current step: a done step leads back, as in a
 * product. Every example takes its label from the MDX, because a navigation region has a name that is unique on the
 * page.
 */
'use client';

import { useState, type CSSProperties } from 'react';
import { Step, Stepper, type StepperProps } from '@med-o/ui/stepper';

/** The tasks of the examples, each with its steps and their descriptions. */
const TASKS = {
  invitation: [
    { label: 'Person', description: 'Name and email' },
    { label: 'Role', description: 'What they may do' },
    { label: 'Access', description: 'Projects and files' },
    { label: 'Check', description: 'Before you invite' },
  ],
  invoice: [
    { label: 'Customer', description: 'Who pays' },
    { label: 'Items', description: 'What you bill' },
    { label: 'Check', description: 'Before you send' },
  ],
  numbered: [
    { label: 'Step 1', description: '' },
    { label: 'Step 2', description: '' },
    { label: 'Step 3', description: '' },
  ],
  signup: [
    { label: 'Account', description: 'Email and password' },
    { label: 'Practice', description: 'Name and address' },
    { label: 'Check', description: 'Before you sign up' },
  ],
  import: [
    { label: 'Upload', description: 'CSV or Excel file' },
    { label: 'Columns', description: 'Match the fields' },
    { label: 'Check', description: 'Before you import' },
  ],
  setup: [
    { label: 'Profile', description: 'Your name and photo' },
    { label: 'Practice', description: 'Name and opening hours' },
    { label: 'Team', description: 'Invite your colleagues' },
    { label: 'Check', description: 'Before you start' },
  ],
} as const;

/** A full Stepper fills the frame, which would shrink it; the compact one gets the width of a narrow panel. */
const COLUMN: CSSProperties = { flex: 'auto', minInlineSize: 'var(--medo-space-0)' };
const NARROW: CSSProperties = { flexBasis: 'var(--medo-size-width-xl)', minInlineSize: 'var(--medo-space-0)' };

interface ExampleProps {
  /** The name of the navigation region. */
  label: string;
  task: keyof typeof TASKS;
  /** The step shown first, from 0. */
  current: number;
  layout?: StepperProps['layout'];
  /** Show the second line under each step. */
  descriptions?: boolean;
}

/** One Stepper that keeps its current step. Done steps lead back to their step. */
export function StepperExample({ label, task, current: initial, layout, descriptions }: ExampleProps) {
  const [current, setCurrent] = useState(initial);
  return (
    <div style={layout === 'compact' ? NARROW : COLUMN}>
      <Stepper aria-label={label} current={current} layout={layout}>
        {TASKS[task].map((step, i) => (
          <Step key={step.label} description={descriptions ? step.description : undefined} onPress={() => setCurrent(i)}>
            {step.label}
          </Step>
        ))}
      </Stepper>
    </div>
  );
}

/** Three steps at the full width, as a picture for the anatomy and the measures. */
export function StepperSpec({ narrow }: { narrow?: boolean }) {
  return (
    <div style={{ inlineSize: `var(--medo-size-width-${narrow ? '2xl' : '4xl'})` }}>
      <Stepper aria-label="Invoice example" current={1} layout="horizontal">
        {TASKS.invoice.map((step) => (
          <Step key={step.label} description={step.description} onPress={() => {}}>
            {step.label}
          </Step>
        ))}
      </Stepper>
    </div>
  );
}
