/**
 * The principles of a foundation, at the top of its Overview tab: a grid of small cards, one principle each, with
 * its name as an h3 and one or two sentences. The same block on every foundation page.
 *
 *   <Principles>
 *     <Principle title="Styles, not values">A text style bundles family, size, weight and line height.</Principle>
 *   </Principles>
 *
 * The Colors page shows its principles with their colors: <ColorSample surface="surface/subtle" titleAs="h3"
 * chips={[…]} /> inside <Principles>, which has the look of these cards. Server component.
 */
import type { ReactNode } from 'react';
import { Card, Grid } from '@med-o/ui';

export function Principles({ children }: { children: ReactNode }) {
  return <Grid minItemSize="var(--medo-size-width-lg)">{children}</Grid>;
}

export function Principle({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <Card title={title} subtitle={subtitle} density="compact" variant="filled" headingLevel={3}>
      {children}
    </Card>
  );
}
