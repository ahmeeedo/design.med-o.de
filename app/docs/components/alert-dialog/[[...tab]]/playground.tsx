/**
 * The Alert Dialog on its docs page: the Playground stage. An alert dialog needs a trigger, a question and an answer
 * that fit its tone, so the tone picks one of three questions. The Playground passes the value by name (`tone`).
 */
'use client';

import type { AlertDialogTone } from '@med-o/ui/alert-dialog';
import { AlertDialogExample } from './examples';

export function AlertDialogPlayground({ tone = 'danger' }: { tone?: AlertDialogTone }) {
  // A new tone is another question: it starts closed.
  return <AlertDialogExample key={tone} tone={tone} />;
}
