/**
 * Progress on its docs page: the Playground stage. A progress bar needs a label, a value, a description and a width,
 * so the composition lives here on the client. The Playground passes the control values by name (`size`, `status`,
 * `showValue`). Every status has its own text and value, so the bar always matches what it says.
 */
'use client';

import { ProgressBar } from '@med-o/ui/progress';

type Status = 'default' | 'success' | 'error';

const UPLOADS: Record<Status, { label: string; value: number; description: string }> = {
  default: { label: 'Uploading 3 files', value: 64, description: '2 of 3 files · about 12 s left' },
  success: { label: 'Upload complete', value: 100, description: '3 of 3 files' },
  error: { label: 'Upload failed', value: 64, description: 'Connection lost. Try again.' },
};

/** As wide as a column of text, and narrower when the stage is. */
const WIDTH = { flexBasis: 'var(--medo-size-width-3xl)' } as const;

/** One upload of three files: running, done or failed. */
export function ProgressPlayground({ size = 'md', status = 'default', showValue = true }: { size?: 'sm' | 'md'; status?: Status; showValue?: boolean }) {
  const upload = UPLOADS[status];
  return <ProgressBar label={upload.label} value={upload.value} description={upload.description} size={size} status={status} showValue={showValue} style={WIDTH} />;
}
