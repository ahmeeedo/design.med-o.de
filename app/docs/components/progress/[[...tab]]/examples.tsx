/**
 * Progress on its docs page: the examples of the MDX. A progress bar and a skeleton fill their container, so every
 * example gets a width of its own, as a card or a dialog gives it in a product. The file row takes an icon as an
 * element, so these compositions live here on the client.
 */
'use client';

import type { ReactNode } from 'react';
import { FileText } from 'lucide-react';
import { ProgressBar, Skeleton, Spinner } from '@med-o/ui/progress';

/** As wide as a column of text, and narrower when the example frame is. */
const PANEL = {
  flexBasis: 'var(--medo-size-width-3xl)',
  minInlineSize: 0,
} as const;

/** The width for a progress bar the MDX passes. */
export function ProgressPanel({ children }: { children: ReactNode }) {
  return <div style={PANEL}>{children}</div>;
}

/** One file of an upload list: icon, name, a small bar and the percentage. The name is also the name of the bar. */
export function ProgressFileRow({ name, value }: { name: string; value: number }) {
  return (
    <div className="medo-stack medo-gap-inline" style={PANEL}>
      <div className="medo-stack medo-stack--horizontal medo-stack--align-center medo-gap-inline">
        <FileText aria-hidden="true" style={{ flexShrink: 0, inlineSize: 'var(--medo-size-icon-sm)', blockSize: 'var(--medo-size-icon-sm)' }} />
        <span className="medo-text-body-sm medo-text-primary" style={{ flex: 'auto', minInlineSize: 0, overflowWrap: 'anywhere' }}>
          {name}
        </span>
        <span className="medo-text-body-sm medo-text-secondary">{value}%</span>
      </div>
      <ProgressBar aria-label={`Uploading ${name}`} size="sm" value={value} showValue={false} />
    </div>
  );
}

/** A profile that loads: a circle for the avatar and three lines for the text. The region is busy until it is there. */
export function SkeletonProfile() {
  return (
    <div aria-busy="true" className="medo-stack medo-stack--horizontal medo-stack--align-start medo-gap-content" style={PANEL}>
      <Skeleton shape="circle" />
      <div style={{ flex: 'auto', minInlineSize: 0 }}>
        <Skeleton lines={3} />
      </div>
    </div>
  );
}

/** The four sizes of the Spinner in one row. */
export function SpinnerSizes() {
  return (
    <div className="medo-stack medo-stack--horizontal medo-stack--align-center medo-gap-group">
      <Spinner size="sm" tone="brand" decorative />
      <Spinner size="md" tone="brand" decorative />
      <Spinner size="lg" tone="brand" decorative />
      <Spinner size="xl" tone="brand" decorative />
    </div>
  );
}

/** A Progress bar with every part, as a picture. */
export function ProgressAnatomy() {
  return (
    <div style={{ inlineSize: 'var(--medo-size-width-xl)' }}>
      <ProgressBar label="Exporting invoices" value={42} description="210 of 500 invoices, about 20 s left" />
    </div>
  );
}
