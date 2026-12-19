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

/**
 * Every Stepper sits on surface/default, as in a product: the bar track of the compact form (below 640 px with
 * `layout="auto"`) has the color of the example frame. A full Stepper fills the frame, which would shrink it; the
 * compact one gets the width of a narrow panel.
 */
const PANEL: CSSProperties = {
  minInlineSize: 'var(--medo-space-0)',
  padding: 'var(--medo-space-4)',
  borderRadius: 'var(--medo-radius-md)',
  backgroundColor: 'var(--medo-color-surface-default)',
};
const COLUMN: CSSProperties = { ...PANEL, flex: 'auto' };
const NARROW: CSSProperties = { ...PANEL, flexBasis: 'var(--medo-size-width-xl)' };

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
