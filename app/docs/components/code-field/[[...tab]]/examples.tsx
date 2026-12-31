/**
 * The examples of the Code Field page's MDX that need more than props: the two sizes below each other, and a field
 * that checks its code in the background.
 */
'use client';

import { CodeField } from '@med-o/ui/code-field';
import { Stack } from '@med-o/ui/layout';

/** Both sizes, each with its own height line in a Measure. */
export function CodeSizes() {
  return (
    <Stack gap="group" align="start">
      <CodeField aria-label="Code, medium" defaultValue="48" autoSubmit={false} />
      <CodeField aria-label="Code, large" size="lg" defaultValue="48" autoSubmit={false} />
    </Stack>
  );
}

/** Stands for a server: 4829 is the right code. */
const check = (code: string) =>
  new Promise<void>((resolve, reject) => setTimeout(() => (code === '4829' ? resolve() : reject(new Error('This code is not right. Check it or get a new one.'))), 900));

/** A code that is checked as soon as it is complete. */
export function CodeChecked() {
  return <CodeField label="Code" description="Enter 4829." onComplete={check} />;
}
